import { readFileSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import type { Plugin } from 'vite';
import type { AppStatus, Apps, Me, Notice, StatusSnapshot } from '../api.gen';

const MODULE = 'bento-mock-api';

function fixture<T>(name: string): T {
  return JSON.parse(
    readFileSync(new URL(`../../../contract/fixtures/${name}`, import.meta.url), 'utf8')
  ) as T;
}

const apps = fixture<Apps>('apps.json');
const me = fixture<Me>('me.json');
const snapshot = fixture<StatusSnapshot>('status.json');

const FLIP_MS = 15_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** One notice per event word, oldest first, aged off the clock it is read at. */
function notices(now: number): Notice[] {
  const since = (ago: number) => new Date(now - ago).toISOString();
  return [
    {
      id: 'unhealthy:radarr',
      event: 'unhealthy',
      text: 'radarr is not ready (CrashLoopBackOff); box logs radarr',
      since: since(3 * DAY_MS),
      command: 'box logs radarr'
    },
    {
      id: 'stopped:update',
      event: 'stopped',
      text: 'the update to 1.4.2 stopped at the install gate: sonarr did not become ready; the box is on 1.4.1',
      since: since(30 * HOUR_MS),
      command: 'box update --resume'
    },
    {
      id: 'rolled-back:bazarr',
      event: 'rolled-back',
      text: 'bazarr rolled back from 1.5.1 to 1.4.9, because it kept exiting on its new image',
      since: since(5 * HOUR_MS),
      command: 'box logs bazarr'
    },
    {
      id: 'host-guard',
      event: 'host-guard',
      text: 'host guard is on: no host process reaches an app without the login; set guard.host to off in box.yaml and run sudo box bootstrap to turn it off',
      since: since(20 * MINUTE_MS),
      command: 'sudo box bootstrap'
    }
  ];
}

/** `?notices=0|1|4` shows the first n, so a screenshot can have none, one or four. */
function first(count: string | null, all: Notice[]): Notice[] {
  if (count === null) return all;
  const n = Number.parseInt(count, 10);
  if (Number.isNaN(n)) return all;
  return all.slice(0, Math.max(0, n));
}

/**
 * The toggle rides the page's query string, and the page's request for the
 * stream carries it in Referer; the mock has no other way to hear it.
 */
function wanted(req: IncomingMessage): string | null {
  const own = new URL(req.url ?? '/', 'http://mock').searchParams.get('notices');
  if (own !== null) return own;
  try {
    return new URL(req.headers.referer ?? '').searchParams.get('notices');
  } catch {
    return null;
  }
}

/**
 * Dev only: the three contract endpoints out of contract/fixtures, so the
 * launcher can be worked on without a box.
 */
export function mockApi(): Plugin {
  return {
    name: MODULE,
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://mock');
        const path = url.pathname;

        if (path === '/api/box/v1/apps') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(apps));
          return;
        }

        if (path === '/api/box/v1/me') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(me));
          return;
        }

        if (path === '/api/box/v1/status') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-store',
            Connection: 'keep-alive'
          });
          const open = first(wanted(req), notices(Date.now()));
          res.write(`event: snapshot\ndata: ${JSON.stringify({ ...snapshot, notices: open })}\n\n`);

          // One app misbehaves and recovers on a cycle, so the status line and
          // the row's note can be watched without restarting anything.
          let up = snapshot.apps.find((app) => app.id === 'tautulli')?.state === 'up';
          const timer = setInterval(() => {
            up = !up;
            const change: AppStatus = {
              id: 'tautulli',
              state: up ? 'up' : 'down',
              since: new Date().toISOString()
            };
            res.write(`event: change\ndata: ${JSON.stringify(change)}\n\n`);
          }, FLIP_MS);

          req.on('close', () => clearInterval(timer));
          return;
        }

        next();
      });
    }
  };
}
