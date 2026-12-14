# bento: the plan

What bento is for, what is decided, and what comes next. Each item is
**decided**, **proposed** (written down, not yet agreed) or **open**. Keep this
file current when a decision changes; the code says how, this says why.

## Where it stands (13 Dec 2026)

- **bento** (this repo): the launcher is built. It has the masthead, the list and shelf
  layouts, the settings sheet, the filter-as-page, the wordmark fill, themes, each app's own
  icon, app versions, and the attention banner. CI is green. The image is not published yet.
- **The s5n API** (`s5n api` in the s5n repo): built, draft pull request
  [swizzin/s5n#327](https://github.com/swizzin/s5n/pull/327), green. The chart's
  `dashboard.enabled` stays `false` until bento's image is published.
- **Attention record** (box writes it, the API serves it): built on a branch stacked on #327,
  green locally, waiting for #327 to land.

## Next

1. Land the API (#327), then the attention branch, each through CI's full e2e.
2. Publish `ghcr.io/swizzin/bento` from this repo's CI: signed, amd64 + arm64, tag + digest.
   s5n pins it in `variants.yaml`, then `dashboard.enabled` defaults to `true`.
3. **Proposed:** a down app's shelf tile dims its icon (about 45% opacity, desaturated), keeping
   the coral line under its name; full strength on hover and focus. A ring would compete with the
   Enter target's mint ring, and a corner dot reads as a notification badge.
4. **Proposed:** in light themes, take the dark plates (Sonarr, autobrr) toward the theme's
   muted tone, mirroring what was done for light plates in dark themes.
5. v2 onwards, below.

## Product (decided)

- **Its own repo, integrating with the s5n chart.** Not part of s5n 0.8.
- **It lives at `/` on the box's name, behind the box's existing login.** The post-login `/` 404
  stays until bento ships; no stopgap.
- **Roadmap:** v1 front door → v2 live → v3 webshell → v4 configure.
  - **v2 live:** per-app numbers (qBittorrent speeds, Arr queues, streams), disk on the data
    path, the wiring receipt, update available. Pushed, and shared with `box status`.
  - **v3 webshell:** the toolbox in the browser (`box shell`).
  - **v4 configure:** apps on/off, settings from the schema, diff → confirm → apply, restart.
  - Revealing a credential rides with v2/v4: one at a time, on request, never held by the page.
- **A PWA for phones.** Other apps' PWAs (qui) must keep working through the login too.
- **The dashboard never touches the grant.** The grant allows apps; the user turns allowed apps
  on and off in their own values.

### v1 scope (decided: the API's speed comes first)

- Apps by catalog group, the filter, list or shelf, themes, the PWA.
- Live up/down and since when.
- Each app's deployed version (the image tag the chart deploys, not a registry check).
- The s5n release in settings. Who's signed in, and sign out.
- The attention banner.
- v1 states are up, down and stopped. `starting` is reserved in the contract.
- Later, each costing permissions or app API calls: restart, logs, disk, client stats, update
  available.

## Architecture (decided)

**The dashboard holds no power and no secrets. The page asks; box acts.**

1. **bento:** a static web app in its own image at `/`. No server logic, no RBAC, no Secret.
2. **The s5n API:** one per seedbox, in its namespace, at `/api/box/`, stdlib-only Go
   (`s5n api`).
   - **Endpoints:** `GET /api/box/v1/apps`, `GET /api/box/v1/me` and `GET /api/box/v1/status`
     (Server-Sent Events). The contract is `contract/box-api-v1.schema.json`. s5n owns it;
     bento generates its types from it.
   - **Where status comes from:** the namespace's EndpointSlices, because the kubelet already
     runs each app's readiness probe. The API's Role is get/list/watch on `endpointslices` and
     nothing else. Its only egress is the API server, and no app's policy admits it. Probing apps
     over HTTP was rejected: it made the API the one pod that reaches every app's web port,
     several of which skip their login on the pod network.
   - **Speed:** a request never touches the network, the disk or Kubernetes. `apps` is
     pre-serialised (plain and gzip, ETag, 304). There is one watch however many viewers there
     are; a new viewer's snapshot comes from memory; a slow viewer is dropped, never waited on.
     Budget: under 50 µs per handler call, a 24Mi memory request.
3. **Power (v4): one `box` dispatcher per host.**
   - It is a systemd unit holding one watch on a change-request kind (RBAC: list/watch/update
     status on that kind only). For each request it starts a sandboxed transient unit, running as
     the box's owner, that runs the same `box apply` the owner would.
   - The values file stays the one source of truth: a change from the page is a change to the
     file.
   - Stop/start sets the app's replicas to 0/1 in values; disable/enable sets
     `apps.<x>.enabled`. A stopped app reads as `stopped`, not `down`.
   - The API's one write is filing a change request. **Proposed;** it waits for the dispatcher.

- **Auth:** the edge login's `Remote-User`, not an OIDC client. Only the Gateway reaches the page
  and the API; the route strips a client-sent copy of the header.
- **Webshell (v3):** `pods/attach` to a labelled toolbox pod, never `pods/exec`. The chart's
  Kubernetes floor is 1.30, so attach needs the `v4.channel` fallback beside `v5`.

### Attention (decided: a banner and the webhook say the same things)

- **One record:** every condition box posts to its notify webhook that needs a person, box also
  records in the ConfigMap `<release>-attention`, with or without a webhook configured. It
  removes the entry when the all-clear posts.
- **The ids:** `stopped`, `host-guard`, `unhealthy:<app>`, `rolled-back:<app>`.
- **When each clears:**
  - Health is re-checked on every timer wake.
  - A passing step clears `stopped`.
  - A put-back app's entry lasts as long as the update's hold on it.
  - A host that can't filter is not a person's problem; `box status` already says "off".
- **The text:** box's sentence without the box's name in front, and without a trailing
  command; the command travels separately.
- **How the page gets it:** the API mounts the ConfigMap read-only and optional, so it gets no
  new permissions. The snapshot carries `notices`, and `event: notices` carries the full list on
  change. The banner can lag the kubelet's ConfigMap sync by about a minute.
- **The banner:** under the masthead and outside the filter. Box's sentence, "since …", and the
  command as a chip with a copy control. No dismiss: it goes when box clears it. Three rows, then
  "N more". While it shows, the masthead says "box needs a look", which outranks everything else.

## Stack and delivery (decided, built)

- SvelteKit (static, SPA), Svelte 5, TypeScript, Tailwind v4; Fira Sans and Fira Code. No
  component kit: the design is custom, and the settings sheet is a native `<dialog>`.
- Dependencies are pinned exactly, and nothing younger than 14 days is installed (pnpm
  `minimumReleaseAge`, Renovate).
- The image is nginx-unprivileged serving `build/` on 8080, non-root, read-only root.
- The chart's `dashboard:` block:
  - bento and the API, with one HTTPRoute (`/` → bento, `/api/box/` → the API).
  - NetworkPolicy: only the Gateway in; the API out to the API server only; bento out nowhere.
  - The API's ServiceAccount and Role, under the restricted Pod Security Standard.
  - It is not a catalog app, so the grant doesn't govern it; a user may switch it off.

## Security

- **PWA behind the login (decided, built):**
  - The manifest link carries `crossorigin="use-credentials"`, so no login bypass is needed.
  - The service worker caches the app shell only, never an API response. Offline says "Can't
    reach your box", with nothing stale.
  - An expired sign-in reloads through the login, at most once per 30 s.
- **Other apps' PWAs (open):** the edge redirects a cookieless manifest fetch, so a fresh browser
  gets no install prompt for qui. The fix in progress is an exact-path login bypass for the
  manifest only. A prefix bypass would open the whole app.
- **Strict CSP** with hashed scripts, no third-party origins, no CDN.
- **No re-authentication before the webshell or a reveal (decided).** It would be the same
  single factor, and the realistic threat is script injection in one of the same-origin apps,
  which re-auth doesn't stop.
- **Push notifications (open):** Web Push goes through the browser vendor's push service, an
  outbound dependency the box doesn't otherwise have.

## Design language (decided)

- **One design language from the sign-in page to bento.**
- **A launcher:** names and addresses only. No descriptions, no group taglines. Sections are the
  catalog's own groups (torrent, usenet, indexers, library, media, tools); empty groups don't
  render; settings can switch to one list.
- **The filter is the page.** "Type two letters, Enter" is the main act. `/` focuses the filter,
  and typing anywhere starts it. As you type, the Enter target is lit in mint (mint's one job),
  arrow keys move it, and Esc clears.
- **List and shelf both stay,** one centred column (720 px) for both, chosen in settings and
  remembered per device. The defaults are a list on a wide screen, and a shelf when installed
  as a phone app.
- **Status speaks only when something is wrong** ("not answering since 10:42"); a healthy app
  shows nothing. The masthead line names what's wrong, or counts apps ("6 of 12" while
  filtering; a problem outranks the count). No history, latency or "checked N s ago".
- **Masthead:** the wordmark alone (never beside the tile or Gus), the host in mono, the one
  status line; the filter and settings on the right. On a phone both move to a bottom bar.
- **The wordmark fills once** as the first snapshot arrives: the lit pieces turn on in a fixed,
  seeded, scattered order over 400 ms, like pieces of a torrent arriving. A left-to-right sweep
  read as a progress bar. It is off under `prefers-reduced-motion`, with a 3 s fallback.
- **Settings sheet** (at the side on desktop, at the bottom on a phone): layout, groups or one
  list, theme, appearance (system/light/dark), the s5n release, who's signed in, and sign out.
  It says once, at its foot, that these are remembered on this device.
- **Themes:** the box's palettes (`s5n` mint is the default, `minimal` true black and white,
  `swizzin`, catppuccin, solarized, gruvbox, nord, dracula), each a light/dark pair. The box's
  `theme:` is the default, with a way back to it.
- **Icons:** each app's own icon, taken from its upstream repo or site, with the source and
  licence in `static/apps/SOURCES.md`. A letter plate is only for an app with no icon. The plate
  rule:
  - A pale mark gets a dark plate, in light themes only.
  - A dark mark gets a light plate, taken toward the theme's muted tone, in dark themes only.
- **Gus** (the brand's crab) lives on empty states and errors, never beside the wordmark:
  asleep = empty, worried = app not answering or the box unreachable, tucked in = 404.

## Rejected

- A tray or grid of cards, a per-app piece map, latency, descriptions, group taglines.
- The dashboard doing box's work itself with cluster-wide power; an inbound host listener the
  page calls; the dashboard as an OIDC client; an agent per seedbox.
- The API probing apps over HTTP (see Architecture); a Rust API; client-go in the API (most of
  its weight).
- Page stacks: Go + htmx, Phoenix LiveView, Leptos, Astro, Solid; shadcn-svelte.
- Parked: Gus saying "Sonarr is back" when an app recovers. Charming, but more gimmick than help.

## Lineage

[swizzin_dashboard](https://github.com/swizzin/swizzin_dashboard) answered "is my stuff up, and
where is it" at one glance, kept app knowledge as data, was multi-user from the start, pushed
live numbers, and could restart an app. bento keeps those ideas.

It leaves behind:

- its own login;
- root through sudoers;
- a second catalog that drifted;
- "running" by grepping `ps`;
- CDN assets;
- host monitoring.

s5n already provides the login, discovery, liveness and supervision.
