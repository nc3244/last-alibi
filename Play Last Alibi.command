#!/bin/zsh
# Double-click in Finder. Keep the Terminal window open while playing.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  print 'Last Alibi needs Node.js 22.9 or later. Install Node, then open this launcher again.'
  read '?Press Return to close. '
  exit 1
fi
if curl -fsS http://127.0.0.1:4173/api/health 2>/dev/null | node -e 'let s="";process.stdin.on("data",c=>s+=c);process.stdin.on("end",()=>{try{const j=JSON.parse(s);process.exit(j.ok&&j.version==="0.4.0"?0:1)}catch{process.exit(1)}})'; then
  open 'http://127.0.0.1:4173'
  print 'Last Alibi is already running. Opened its browser window.'
  exit 0
fi
PORT=4173 node --env-file-if-exists=.env server/index.mjs &
game_pid=$!
trap 'kill "$game_pid" 2>/dev/null' EXIT INT TERM
for attempt in {1..40}; do
  if curl -fsS http://127.0.0.1:4173/api/health >/dev/null 2>&1; then
    open 'http://127.0.0.1:4173'
    print 'Keep this Terminal window open while playing. Press Ctrl+C to stop.'
    wait "$game_pid"
    exit $?
  fi
  if ! kill -0 "$game_pid" 2>/dev/null; then
    read '?Could not launch. Read the error above. Press Return to close. '
    exit 1
  fi
  sleep 0.1
done
print 'The server did not become ready. Try npm start from this folder.'
read '?Press Return to close. '
