// Browser QA only: a local server with a clock controlled through this process's
// stdin. No time-control HTTP endpoint is installed in the released game.
import { performance } from 'node:perf_hooks';
import { createInterface } from 'node:readline';
import { createServer } from '../server/index.mjs';
let offset = 0;
const server = createServer({ config: { enabled: false }, now: () => performance.now() + offset });
server.listen(0, '127.0.0.1', () => process.stdout.write(JSON.stringify({ port: server.address().port }) + '\n'));
const input = createInterface({ input: process.stdin });
input.on('line', line => {
  const command = JSON.parse(line);
  if (!Number.isFinite(command.advanceMs) || command.advanceMs < 0) throw new Error('Invalid QA clock advance');
  offset += command.advanceMs;
  process.stdout.write(JSON.stringify({ advanced: command.advanceMs }) + '\n');
});
input.on('close', () => { server.close(); server.closeAllConnections(); });
