import type { App } from './api.gen';

/**
 * A ground that keeps a mark readable when the theme's own would hide it:
 * 'dark' for a pale mark (used in light themes), 'light' for a dark mark (used
 * in dark themes).
 */
export type Plate = 'light' | 'dark';

export interface AppIcon {
  /** The file's name under static/apps. */
  file: string;
  /** The tile ground this mark needs; none when the theme's is enough. */
  plate?: Plate;
}

/**
 * One entry per catalog id, in catalog order. The key is the catalog entry an
 * instance runs, never the instance's id.
 */
export const APP_ICONS: Record<string, AppIcon> = {
  qbittorrent: { file: 'qbittorrent.svg' },
  transmission: { file: 'transmission.svg' },
  deluge: { file: 'deluge.png' },
  sonarr: { file: 'sonarr.svg', plate: 'dark' },
  radarr: { file: 'radarr.svg', plate: 'light' },
  prowlarr: { file: 'prowlarr.svg' },
  jackett: { file: 'jackett.png', plate: 'light' },
  nzbhydra2: { file: 'nzbhydra2.svg' },
  plex: { file: 'plex.svg' },
  tautulli: { file: 'tautulli.svg', plate: 'light' },
  seerr: { file: 'seerr.svg' },
  jellyfin: { file: 'jellyfin.svg' },
  emby: { file: 'emby.png' },
  navidrome: { file: 'navidrome.png' },
  qui: { file: 'qui.png' },
  autobrr: { file: 'autobrr.svg', plate: 'dark' },
  flood: { file: 'flood.svg' },
  pbh: { file: 'pbh.png' },
  lidarr: { file: 'lidarr.svg' },
  bazarr: { file: 'bazarr.png' },
  sabnzbd: { file: 'sabnzbd.svg' },
  nzbget: { file: 'nzbget.png' },
  filebrowser: { file: 'filebrowser.svg' },
  netronome: { file: 'netronome.png' },
  maintainerr: { file: 'maintainerr.png' },
  'calibre-web': { file: 'calibre-web.png' },
  'jfa-go': { file: 'jfa-go.svg' },
  syncthing: { file: 'syncthing.svg' }
};

/** The icon of the catalog entry an app runs, or nothing: rtorrent has none. */
export function iconFor(app: Pick<App, 'app'>): AppIcon | undefined {
  return APP_ICONS[app.app];
}

export function iconSrc(icon: AppIcon): string {
  return `/apps/${icon.file}`;
}
