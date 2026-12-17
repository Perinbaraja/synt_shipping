/**
 * Normalizes a hostname or URL host string:
 * - trims whitespace and lowercases
 * - strips protocol/path if a full URL is provided
 * - strips port numbers (e.g. "acme.localhost:5173" -> "acme.localhost")
 * - strips trailing dots
 */
export function normalizeDomain(rawDomain: string): string {
  const trimmed = rawDomain.trim().toLowerCase();
  if (!trimmed) {
    return '';
  }

  let hostPart = trimmed;
  if (hostPart.includes('://')) {
    try {
      hostPart = new URL(hostPart).hostname.toLowerCase();
    } catch {
      hostPart = hostPart.replace(/^[a-z]+:\/\//, '');
    }
  }

  // Remove any path/query/hash and port suffix.
  const withoutPath = hostPart.split('/')[0] ?? '';
  const withoutPort = withoutPath.replace(/:\d+$/, '');
  return withoutPort.replace(/\.+$/, '');
}
