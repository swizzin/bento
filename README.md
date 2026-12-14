<picture>
  <source media="(prefers-color-scheme: dark)" srcset="static/wordmark/wordmark-dark.svg">
  <img alt="s5n" src="static/wordmark/wordmark-light.svg" width="236">
</picture>

# bento

The front door of one s5n box: the apps it runs, under the name each one was
given, at `/` behind the box's login. Names and addresses only. Status speaks
only when an app is wrong.

## Commands

- `pnpm dev` — serve on `http://localhost:5173` against the fixture API in
  `contract/fixtures`. Tautulli flips every 15 seconds; `?notices=0|1|4` says
  how many of box's notices the mock has open.
- `pnpm check` — type-check the app and its Svelte components.
- `pnpm lint` — `prettier --check` then `eslint`.
- `pnpm test` — the logic: grouping, filtering, the status line, preferences.
- `pnpm build` — write the static site to `build/`.
- `pnpm gen:types` — regenerate `src/lib/api.gen.ts` from
  `contract/box-api-v1.schema.json`. The file is checked in.
- `python3 brand/gen.py` — write the icons, Gus and the wordmark into `static/`.
  Needs Pillow.

Node 22 and pnpm 12.

## The contract

`contract/box-api-v1.schema.json` is s5n's: `GET /api/box/v1/apps`,
`GET /api/box/v1/me`, and `GET /api/box/v1/status` as Server-Sent Events (a
`snapshot`, then one `change` per transition). bento generates its types from
it and reads nothing else. `src/lib/dev/mock-api.ts` serves the fixtures in
development only.

## The container

```sh
docker build -t bento .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp bento
```

nginx serves `build/` on 8080 as uid 101. Unknown paths answer with
`index.html`; `/_app/immutable/` is immutable for a year and the shell and the
manifest are re-checked on every load. The container needs no writable path but
`/tmp`.
`scripts/smoke.sh <image>` runs it that way and checks it; CI does on every push.

## Releases

A release is a version tag, `v<version>`, naming `package.json`'s version.
`image.yml` builds amd64 and arm64 natively, smoke-tests each, and publishes
`ghcr.io/swizzin/bento` as `<version>`, `<major>.<minor>`, `latest` and
`sha-<12>`, every name one signed index. A version is published once: a fix is a
new version. s5n pins the image by tag and digest.

```sh
cosign verify ghcr.io/swizzin/bento:<version> \
  --certificate-identity-regexp '^https://github\.com/swizzin/bento/\.github/workflows/image\.yml@refs/tags/v' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

Dependencies arrive weekly, on Tuesdays (UTC); `renovate.json` says what merges
itself and what waits.
