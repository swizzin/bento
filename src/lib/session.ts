/**
 * The edge signs people in, not bento. When the session has run out, the edge
 * answers an API call with a redirect to its login (fetched with
 * redirect: 'manual', that is an opaque redirect) or with a 401. Either way the
 * cure is a top-level reload: the page itself is behind the same edge, so the
 * reload goes through the login and comes back.
 */
export function signedOut(response: Pick<Response, 'type' | 'status'>): boolean {
  return response.type === 'opaqueredirect' || response.status === 401;
}

const KEY = 'bento:reauth';
const WINDOW_MS = 30_000;

/**
 * Whether to reload for a sign-in now. At most once per 30 s, so an edge that
 * keeps refusing the API (a misconfiguration, not an expired session) shows the
 * error page instead of reloading forever.
 */
export function mayReload(
  now: number,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null
): boolean {
  try {
    const last = storage?.getItem(KEY);
    if (last != null && now - Number(last) < WINDOW_MS) return false;
    storage?.setItem(KEY, String(now));
  } catch {
    // Without storage there is no loop guard; one reload is still right.
  }
  return true;
}
