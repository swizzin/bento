# s5n catalog app icons — sources

Each icon is its app's own, taken from the app's upstream at the pinned commit or URL. They are
the apps' marks, used only to point at those apps. Plex and Emby are proprietary brands.

Collected 2026-12-12 from each app's own upstream (GitHub repo assets or, for Plex/Emby, the
vendor's site / vendor's own resource repo). No aggregator was used.

Method: every icon was fetched with `curl` from a commit-pinned
`raw.githubusercontent.com/<org>/<repo>/<sha>/<path>` URL (SHA-verified: the file on disk is
byte-identical to that URL). SVGs were inspected by rendering at 512² with `rsvg-convert`
(inspection only — the shipped files are the originals, unmodified). "Light %" is the share
of opaque pixels (alpha > 8) with relative luminance > 0.85, measured on the PNG, or on the
512² raster for an SVG.

| id | file | source (pinned URL) | repo licence | logo/trademark terms | light-tile risk |
|---|---|---|---|---|---|
| qbittorrent | qbittorrent.svg | https://raw.githubusercontent.com/qbittorrent/qBittorrent/8446f3fd499c3289fd20c7483577886d96890159/dist/unix/menuicons/scalable/apps/qbittorrent.svg | GPL-2.0-or-later (code); binaries GPL-3.0-or-later "because it contains GPLv3+ assets (eg images)" (COPYING) | none stated beyond COPYING | no (25%) |
| transmission | transmission.svg | https://raw.githubusercontent.com/transmission/transmission/4c99ee734cd91797f003b66efc371c7e5915ece2/icons/hicolor_apps_scalable_transmission.svg | GPL-2.0, GPL-3.0 or any later (COPYING) | none stated | no (33%; light-grey icon body, but the red band and dark plug read) |
| rtorrent | — | no icon exists: `rakshasa/rtorrent` contains no image assets at all (tree at d93a86fe322bc03b39fbc6d8ab57b6459bc2d8fb) | GPL-2.0 | none | n/a — keeps its letter plate |
| deluge | deluge.png | https://raw.githubusercontent.com/deluge-torrent/deluge/10a0b29e690acaeffed461e165309a2e125f28f2/deluge/ui/data/icons/hicolor/512x512/apps/deluge.png | GPL-3.0 with OpenSSL exception (LICENSE) | none stated | no (0%) |
| sonarr | sonarr.svg | https://raw.githubusercontent.com/Sonarr/Sonarr/5c6c271fdabaf3f6dda17511672f1f2ad7596ec5/Logo/Sonarr.svg | GPL-3.0 | none stated (CLA.md is a contributor licence) | **yes (59%)** — #EEE disc fades on white; the dark star still reads |
| radarr | radarr.svg | https://raw.githubusercontent.com/Radarr/Radarr/277246931d0aafd5142db4c25652f2b2b1ddcac4/Logo/Radarr.svg | GPL-3.0 | none stated | no (0%) |
| prowlarr | prowlarr.svg | https://raw.githubusercontent.com/Prowlarr/Prowlarr/5d73e40df1cb94bb92837ecc222bd66d640060e0/Logo/Prowlarr.svg | GPL-3.0 | none stated | no (24%) |
| jackett | jackett.png | https://raw.githubusercontent.com/Jackett/Jackett/587dd40a40096f28344f1ce7ad11ee8059e03f32/src/Jackett.Common/Content/jacket_medium.png | GPL-2.0 | none stated | no (34%; black silhouette, transparent bg, 256² grayscale+alpha) |
| nzbhydra2 | nzbhydra2.svg | https://raw.githubusercontent.com/theotherp/nzbhydra2/3e9206a0a7fb2271f93858ecea6e3562431ae981/misc/images/favicons/favicon.svg | GPL-3.0 | none stated | no (19%) |
| plex | plex.svg | https://www.plex.tv/wp-content/uploads/2026/11/plex-logo-light-background.svg (from the official Plex Logo Kit, https://www.plex.tv/press/brand/) — gold chevron cropped unchanged, no recolour | proprietary | Brand guidelines https://www.plex.tv/press/brand/ ; kit README: 25% clear space, never recolour/rotate/stretch/outline, gold #F7C600 | no (0%) |
| tautulli | tautulli.svg | https://raw.githubusercontent.com/Tautulli/Tautulli/6de7cd5d53df882ea3938cc57ab150a20e078df9/data/interfaces/default/images/logo-circle.svg | GPL-3.0 | none stated | no (7%) |
| seerr | seerr.svg | https://raw.githubusercontent.com/seerr-team/seerr/a60e1da63d94d28c417141ce49eeb25faaaf4b5a/public/os_icon.svg | MIT | none stated | no (0%) |
| jellyfin | jellyfin.svg | https://raw.githubusercontent.com/jellyfin/jellyfin-ux/69a2b7b1237732a134dd501ff55b9404cf2d1601/branding/SVG/icon-transparent.svg | CC-BY-SA-4.0 (jellyfin-ux); app GPL-2.0 | Brand guide https://docs.jellyfin.org/general/contributing/branding/ : don't use the logo as your own, no rotation/nesting | no (0%) |
| emby | emby.png | https://raw.githubusercontent.com/MediaBrowser/Emby.Resources/6585bf5fde0d4ff6a884345651f92c2285655500/images/Logos/logoicon512.png | proprietary (repo has no licence file) | no published logo terms; emby.media/terms.html claims all trademarks — nominative use only | no (12%; white play triangle on green) |
| navidrome | navidrome.png | https://raw.githubusercontent.com/navidrome/navidrome/eeaa0c27e88e769406432c7f77abd6b41fbcb536/ui/public/android-chrome-512x512.png | GPL-3.0 | none stated | no (8%) |
| qui | qui.png | https://raw.githubusercontent.com/autobrr/qui/d9b2d6ab5e19cf7ad7b6c599c434de6b12160427/web/public/icon.png | GPL-2.0 | none stated | no (8%) |
| autobrr | autobrr.svg | https://raw.githubusercontent.com/autobrr/autobrr/4145e344c1b07dc01c2d312ee76991c6e337a29a/web/src/logo.svg | GPL-2.0 | none stated | **yes (69%)** — #dff0fe fill with a #4788c7 hairline stroke |
| flood | flood.svg | https://raw.githubusercontent.com/jesec/flood/c0b46c7ff413d33eaa761ebc56388063051197e3/client/src/public/icon.svg | GPL-3.0 | none stated | no (0%) |
| pbh | pbh.png | https://raw.githubusercontent.com/Ghost-chu/PeerBanHelper/d901f13b39472bfe5741b889142f90c2e000e7fa/src/main/resources/assets/icon.png | GPL-3.0 | none stated | no (21%) |
| lidarr | lidarr.svg | https://raw.githubusercontent.com/Lidarr/Lidarr/5356a9bc648fdb5164cd363fca799096e9174f48/Logo/Lidarr.svg | GPL-3.0 | none stated | no (46%; light #e5e5e5 outer ring, dark core reads) |
| bazarr | bazarr.png | https://raw.githubusercontent.com/morpheus65535/bazarr/bfe4593b04caa16eb4a09c2a233777b0bd7723b6/frontend/public/images/pwa-512x512.png | GPL-3.0 | README: logo was "inspired" by the OpenSubtitles logo | no (36%; black outline on transparent) |
| sabnzbd | sabnzbd.svg | https://raw.githubusercontent.com/sabnzbd/sabnzbd/ca973075d96d99a84f0ef81cf51ac0b5852dbe14/interfaces/Config/templates/staticcfg/ico/favicon.svg | GPL-2.0-or-later (LICENSE.txt) | none stated | no (0%) |
| nzbget | nzbget.png | https://raw.githubusercontent.com/nzbgetcom/nzbget/5b6749b7e8a1e084f66fb1412c44936a77f5670c/webui/img/favicon-256x256.png | GPL-2.0 | none stated | no (5%) |
| filebrowser | filebrowser.svg | https://raw.githubusercontent.com/gtsteffaniak/filebrowser/27e618070dea6984690833905e7b35188b5309d7/frontend/public/img/icons/favicon.svg | Apache-2.0 | none stated | no (0%) |
| netronome | netronome.png | https://raw.githubusercontent.com/autobrr/netronome/65fd82a4411af4f18693b979ab84ef37420ed367/web/src/assets/logo.png | GPL-2.0 | none stated | no (11%) |
| maintainerr | maintainerr.png (the raster inside logo_icon.svg, see notes) | https://raw.githubusercontent.com/Maintainerr/Maintainerr/f20b4f5515c85bfece12aedd6c17e7fd6a4240e1/apps/ui/public/logo_icon.svg | MIT | none stated | no (0%) |
| calibre-web | calibre-web.png | https://raw.githubusercontent.com/janeczku/calibre-web/acaffd089507963a202fbc147ee9ddaffab71b01/cps/static/icon.png | GPL-3.0 | none stated | no (1%) |
| jfa-go | jfa-go.svg | https://raw.githubusercontent.com/hrfee/jfa-go/2f5e51b53173d7189fcbdd9802c890dd8b381a30/images/jfa-go-icon.svg | MIT (LICENSE) | none stated | no (0%) |
| syncthing | syncthing.svg | https://raw.githubusercontent.com/syncthing/syncthing/7d3ae876bfa86248137a36a46eb75769a61ab91d/assets/logo-only.svg | MPL-2.0 | none stated in repo; logo assets are committed there | no (25%) |

## Which upstream each id maps to (where it is not the obvious repo)

- `filebrowser` is **FileBrowser Quantum**, `gtsteffaniak/filebrowser` — the chart runs
  ghcr.io/gtsteffaniak/filebrowser, and `filebrowser/filebrowser` is archived (2026-07-31).
  The icon is Quantum's own folder mark, not the old File Browser logo.
- `nzbget` is the maintained fork `nzbgetcom/nzbget` (chart runs 26.3.0); `nzbget/nzbget`
  is archived (last push 2024).
- `seerr` is `seerr-team/seerr` (current Seerr project, MIT) — not Overseerr or
  Jellyseerr.
- `jellyfin` icon comes from `jellyfin/jellyfin-ux`, the project's own branding repo.
- `emby` icon comes from `MediaBrowser/Emby.Resources`, the vendor org's repo of "static,
  shared resources used by multiple projects"; emby.media itself serves only a 192 px
  app icon.
- `plex` has no repo: the chevron is cropped from the official Plex Logo Kit SVG (same
  path data, same #F7C600, no scaling of the mark itself), because the kit ships only
  lockups (mark + wordmark) and the site's app-icon PNG is 192 px.

## Notes and open items

- **No icon: rtorrent.** The repo has no images and there is no official mark; it keeps a
  letter plate.
- **Plex** is proprietary: `plex.svg` is a crop of the vendor's official kit. If the
  project wants zero derivation, use `https://www.plex.tv/wp-content/themes/plex/assets/img/favicons/plex-192.png`
  instead (192 px, below the 256 floor).
- **Emby** is proprietary and publishes no logo usage terms; the 512 px icon is from the
  vendor's resource repo (no licence file). Treat as nominative use only.
- **Jackett**'s official artwork is only a 256 px grayscale+alpha PNG (the jacket
  silhouette used in its web UI/tray); there is no SVG and no other size in the repo.
- **nzbhydra2**'s favicon SVG is portrait (viewBox 0 0 100 110); a square tile will
  letterbox it.
- **maintainerr**'s `logo_icon.svg` is a Fabric.js wrapper around a 980×992 base64 PNG. An
  SVG may not carry a `data:` `href` here (`scripts/check-icons.mjs`), so the raster inside it
  is what ships, extracted byte-for-byte with no other change.
- **Sonarr** and **autobrr** are the two light-tile risks; both would want a tinted plate
  or a dark-mode variant.
- **Lidarr** (46%) is the next-lightest: the outer ring is #e5e5e5 but the hexagon core is
  dark, so it survives a white tile.
- `bazarr.png` is the transparent PWA icon; the repo's `maskable-icon-512x512.png` is the
  white-on-white variant and was rejected for that reason.
- Sizes: `calibre-web.png` 1254², `netronome.png` 1573², `qui.png` 1000² — large because
  they are the largest square the repo ships; nothing was downscaled.
