import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import type { AppStatus, Apps, Me, StatusSnapshot } from '../api.gen';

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
        const path = (req.url ?? '').split('?')[0];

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
          res.write(`event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`);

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
