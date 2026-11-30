/**
 * Format elevation integer into readable meters string (e.g. 2,050m)
 */
export function formatElevation(meters: number | null | undefined): string {
  if (meters == null) return '—';
  return `${meters.toLocaleString('en-IN')}m`;
}

/**
 * Truncate long descriptions cleanly at word boundary with ellipsis
 */
export function truncateText(text: string | null | undefined, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  const sub = text.slice(0, maxLength);
  const lastSpace = sub.lastIndexOf(' ');
  return (lastSpace > 0 ? sub.slice(0, lastSpace) : sub) + '...';
}

/**
 * Convert snake_case or slug tag into Title Case label (e.g. 'hill_station' -> 'Hill Station')
 */
export function formatTag(tag: string): string {
  if (!tag) return '';
  return tag
    .split(/[_-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
