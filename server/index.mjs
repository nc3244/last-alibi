import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { newGame, view, step, accuse, validateAction } from './engine.mjs';
import { VERSION } from './case.mjs';
import { newUsage, providerConfig, resolveInterview } from './provider.mjs';
import { syncClock, pauseClock, resumeClock } from './session-clock.mjs';

const PUBLIC = resolve(fileURLToPath(new URL('../public/', import.meta.url)));
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
export function createServer({ config = providerConfig(), fetcher = fetch, now = () => performance.now() } = {}) {
  const sessions = new Map();
  const send = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
  const response = session => {
    syncClock(session, now());
    return { state: view(session.state), provider: config.enabled ? 'openai' : 'local-rules', usage: session.usage, lastInterview: session.lastInterview || null };
  };
  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'");
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      if (req.headers.origin && req.headers.origin !== url.origin) return send(res, 403, { error: 'Use the local game window' });
      if (url.pathname.startsWith('/api/')) {
        let body = {};
        if (req.method === 'POST') {
          if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, { error: 'JSON required' });
          let raw = '';
          for await (const chunk of req) { raw += chunk; if (Buffer.byteLength(raw) > 10000) return send(res, 413, { error: 'Request too large' }); }
          try { body = JSON.parse(raw); } catch { return send(res, 400, { error: 'Invalid JSON' }); }
        }
        if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { ok: true, version: VERSION, provider: config.enabled ? 'openai' : 'local-rules' });
        if (url.pathname === '/api/briefing' && req.method === 'GET') {
          const initial = view(newGame());
          return send(res, 200, { incident: initial.evidence[0], workers: initial.workers });
        }
        if (url.pathname === '/api/sessions' && req.method === 'POST') {
          for (const [id, session] of sessions) if (Date.now() - session.touched > 3600000 && !session.busy) sessions.delete(id);
          if (sessions.size >= 100) return send(res, 429, { error: 'Local session limit reached. Restart the server.' });
          const state = newGame(body.mode || 'adaptive');
          const session = { state, usage: newUsage(), busy: false, touched: Date.now(), clockUpdatedAt: now(), clockPaused: false };
          const id = randomUUID(); sessions.set(id, session);
          return send(res, 201, { id, ...response(session) });
        }
        const match = url.pathname.match(/^\/api\/sessions\/([a-f0-9-]+)(?:\/(action|accuse|export))?$/);
        if (!match || !sessions.has(match[1])) return send(res, 404, { error: 'Session expired. Start a new night.' });
        const session = sessions.get(match[1]);
        session.touched = Date.now();
        syncClock(session, now());
        if (req.method === 'GET' && (!match[2] || match[2] === 'export')) return send(res, 200, response(session));
        if (req.method !== 'POST' || !['action', 'accuse'].includes(match[2])) return send(res, 405, { error: 'Method not allowed' });
        if (session.busy) return send(res, 409, { error: 'An interview is still resolving' });
        if (session.state.outcome === 'timeout') return send(res, 200, response(session));
        session.busy = true;
        let interviewPaused = false;
        try {
          if (match[2] === 'accuse') session.state = accuse(session.state, body.suspect, body.evidenceIds);
          else {
            const action = validateAction(session.state, body);
            if (action.kind === 'interview') { pauseClock(session, now()); interviewPaused = true; }
            if (session.state.outcome === 'timeout') return send(res, 200, response(session));
            const result = action.kind === 'interview' ? await resolveInterview(session.state, action, session.usage, config, fetcher) : null;
            session.state = step(session.state, action, result?.proposal);
            if (result) session.lastInterview = result.metric;
          }
        } finally {
          if (interviewPaused) resumeClock(session, now());
          session.busy = false;
        }
        return send(res, 200, response(session));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' });
      const path = resolve(PUBLIC, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
      if (!path.startsWith(PUBLIC + sep) && path !== PUBLIC) return send(res, 403, { error: 'Forbidden' });
      const data = await readFile(path);
      res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (error) {
      const code = error.code === 'ENOENT' || error.code === 'EISDIR' ? 404 : 400;
      send(res, code, { error: code === 404 ? 'Not found' : error.message });
    }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const server = createServer();
  server.on('error', error => { console.error(`Could not start Last Alibi: ${error.code}. Choose another PORT in .env if needed.`); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Last Alibi is ready: http://127.0.0.1:${port}\nThe three-minute timer starts when you begin a case. Ctrl+C stops the server.`));
}
