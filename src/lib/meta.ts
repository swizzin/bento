/** The box's release as the settings sheet prints it; nothing when it did not say. */
export function releaseLabel(s5n: string | undefined): string | null {
  return s5n ? `s5n ${s5n}` : null;
}
