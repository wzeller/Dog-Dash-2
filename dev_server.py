#!/usr/bin/env python3
"""Serve the game for local play (like `python3 -m http.server 8000`) and accept bug reports from the in-game 🐞 box.
Each report lands in bugs/inbox/<time>-<slug>/ as report.md plus screenshot.jpg.
Usage: python3 dev_server.py [port] [--auto]
  --auto  hand every new report to Claude Code right away (`claude -p`, one at a time, in the background): it investigates,
          fixes, rebuilds PLAY-PEBBLE-COVE.html, runs the frontier suite and moves the report to bugs/done/ with a "## Fix" note.
          The agent's transcript is kept beside the report as agent.log. Reload the game afterwards to pick up the fix."""
import base64, http.server, json, os, pathlib, re, shutil, subprocess, sys, threading, time
root = pathlib.Path(os.environ.get('DOGDASH_ROOT') or pathlib.Path(__file__).parent)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
PORT = int(ARGS[0]) if ARGS else 8000
AUTO = '--auto' in sys.argv
AGENT_PROMPT = """A playtester filed a bug report from inside Dog Dash 2 at {rel}/report.md (screenshot beside it). Investigate it in this
repo, fix the cause (not just the symptom), rebuild with `python3 build.py PLAY-PEBBLE-COVE.html` and `python3 build.py
dist/dogdash2-pebble-cove.html`, run `python3 tests/frontier_browser.py` and make sure it passes, then append a `## Fix` section to
the report saying what was wrong and what you changed, and move the report folder to bugs/done/. Do not commit or push."""
agent_lock = threading.Lock()
def run_agent(rel):
    with agent_lock:
        folder = root / rel
        if not folder.exists(): return
        print('🤖 agent working on', rel, flush=True)
        with (folder / 'agent.log').open('w') as log:
            try:
                subprocess.run(['claude', '-p', AGENT_PROMPT.format(rel=rel), '--permission-mode', 'acceptEdits',
                                '--allowedTools', 'Bash(python3 *),Bash(ls *),Bash(mv *),Bash(mkdir *),Bash(cp *),Bash(grep *),Read,Edit,Write,Glob,Grep'],
                               cwd=str(root), stdout=log, stderr=subprocess.STDOUT, timeout=3600)
            except Exception as e:
                log.write('\nagent failed: %s\n' % e)
        done = (root / 'bugs' / 'done' / folder.name)
        print('🤖 agent finished', rel, '→', 'bugs/done' if done.exists() else 'still in inbox (see agent.log)', flush=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # never let the browser cache the game file: a stale copy of a broken build looked like a dead blue screen
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()
    def __init__(self, *a, **k): super().__init__(*a, directory=str(root), **k)
    def log_message(self, fmt, *args):
        if not self.path.startswith('/api/'): return
        super().log_message(fmt, *args)
    def do_POST(self):
        if self.path == '/api/book':
            try:
                body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0)) or 0) or b'{}')
                rel = file_book(body)
            except Exception as e:
                self.send_response(500); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(json.dumps({'error': str(e)}).encode()); return
            print('📚 book shelved:', rel, flush=True)
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(json.dumps({'path': rel}).encode()); return
        if self.path != '/api/bug': self.send_error(404); return
        try:
            body = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0)) or 0) or b'{}')
            rel = file_report(body)
        except Exception as e:
            self.send_response(500); self.send_header('Content-Type', 'application/json'); self.end_headers()
            self.wfile.write(json.dumps({'error': str(e)}).encode()); return
        print('🐞 bug report filed:', rel, flush=True)
        if AUTO: threading.Thread(target=run_agent, args=(rel,), daemon=True).start()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'path': rel}).encode())

def file_book(body):
    """Save a player's book (title + page images as data URLs) under books/<time>-<slug>/ and rebuild books/index.json."""
    title = (body.get('title') or '').strip()[:40] or 'Untitled'
    slug = re.sub(r'[^a-z0-9]+', '-', title.lower())[:30].strip('-') or 'book'
    folder = root / 'books' / (time.strftime('%Y%m%d-%H%M%S') + '-' + slug)
    folder.mkdir(parents=True, exist_ok=True)
    pages = [pg for pg in (body.get('pages') or []) if isinstance(pg, str) and pg.startswith('data:image/jpeg;base64,')][:40]
    text = (body.get('text') or '').strip()[:8000]
    if not pages and not text: raise ValueError('no pages or story')
    if text: (folder / 'story.txt').write_text(text)
    for i, pg in enumerate(pages):
        (folder / ('page-%02d.jpg' % (i + 1))).write_bytes(base64.b64decode(pg.split(',', 1)[1]))
    (folder / 'title.txt').write_text(title)
    rebuild_books_index()
    return str(folder.relative_to(root))

def rebuild_books_index():
    books = []
    bdir = root / 'books'
    for folder in sorted(p for p in bdir.iterdir() if p.is_dir()):
        pages = sorted(f.name for f in folder.glob('page-*.jpg'))
        text = (folder / 'story.txt').read_text().strip() if (folder / 'story.txt').exists() else ''
        if not pages and not text: continue
        title = (folder / 'title.txt').read_text().strip() if (folder / 'title.txt').exists() else folder.name
        books.append({'title': title, 'pages': ['books/%s/%s' % (folder.name, f) for f in pages], 'text': text})
    (bdir / 'index.json').write_text(json.dumps({'books': books}, indent=1))

def file_report(body):
    text = (body.get('text') or '').strip() or 'untitled'
    slug = re.sub(r'[^a-z0-9]+', '-', text.lower())[:40].strip('-') or 'bug'
    folder = root / 'bugs' / 'inbox' / (time.strftime('%Y%m%d-%H%M%S') + '-' + slug)
    folder.mkdir(parents=True, exist_ok=True)
    st = body.get('state') or {}
    shot = body.get('screenshot')
    if shot and shot.startswith('data:image/jpeg;base64,'):
        (folder / 'screenshot.jpg').write_bytes(base64.b64decode(shot.split(',', 1)[1]))
    lines = ['# Bug report', '', text, '', '## Where', '']
    for k in ['area', 'pos', 'mode', 'vehicle', 'hearts', 'prompt', 'url', 'size']:
        if st.get(k) not in (None, ''): lines.append(f'- {k}: {st[k]}')
    lines += ['- when: ' + str(body.get('when', '')), '- browser: ' + str(body.get('agent', ''))[:120]]
    if st.get('errors'): lines += ['', '## Recent console errors', ''] + ['- ' + e for e in st['errors']]
    if shot: lines += ['', '![screenshot](screenshot.jpg)']
    (folder / 'report.md').write_text('\n'.join(lines) + '\n')
    return str(folder.relative_to(root))

if __name__ == '__main__':
    print(f'Dog Dash 2 dev server: http://127.0.0.1:{PORT}/PLAY-PEBBLE-COVE.html  (bug reports → bugs/inbox/' + (', auto-fixed by Claude Code' if AUTO else '') + ')', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
