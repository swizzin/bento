import type { App, Group } from './api.gen';

/** The contract's group order. A group with no enabled app is not rendered. */
export const GROUP_ORDER: Group[] = ['torrent', 'usenet', 'indexers', 'library', 'media', 'tools'];

export const GROUP_LABELS: Record<Group, string> = {
  torrent: 'Torrent',
  usenet: 'Usenet',
  indexers: 'Indexers',
  library: 'Library',
  media: 'Media',
  tools: 'Tools'
};

export interface Section {
  group: Group;
  label: string;
  apps: App[];
}

/** The apps under their groups, in contract order, empty groups dropped. */
export function groupApps(apps: App[]): Section[] {
  return GROUP_ORDER.map((group) => ({
    group,
    label: GROUP_LABELS[group],
    apps: apps.filter((app) => app.group === group)
  })).filter((section) => section.apps.length > 0);
}

/** The filter matches a title or an id, case-insensitively, anywhere inside it. */
export function matches(app: Pick<App, 'title' | 'id'>, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return app.title.toLowerCase().includes(needle) || app.id.toLowerCase().includes(needle);
}

export function filterApps(apps: App[], query: string): App[] {
  return apps.filter((app) => matches(app, query));
}

/** The right-hand side of a row: a path as written, or an external host and an arrow. */
export function whereText(href: string): string {
  if (!href.startsWith('https://')) return href;
  try {
    return `${new URL(href).host} ↗`;
  } catch {
    return href;
  }
}

/** The letter on an app's plate: the first letter of the title, capitalised. */
export function initial(title: string): string {
  const [first] = [...title.trim()];
  return (first ?? '?').toUpperCase();
}
