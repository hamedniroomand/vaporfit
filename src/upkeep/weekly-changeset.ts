/** A row that the weekly data check moved to a newer version. */
export interface MovedRow {
  package: string;
  version: string;
}

function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}`;
}

/**
 * The changeset of the weekly data pull request, or null when no row moved. `data/` is part of the
 * npm package, so each data change needs a changeset. A row moves only when each of its probes gave
 * its expected result with the new version, and the move does not change its status.
 */
export function weeklyChangeset(moved: readonly MovedRow[], toolVue: string): string | null {
  if (moved.length === 0) return null;
  const rows = joinList(moved.map(row => `${row.package} ${row.version}`));
  const text =
    moved.length === 1
      ? `1 library row moves to a newer version: ${rows}. The weekly data check ran each probe of this row with the new version and Vue ${toolVue}, and each probe gave its expected result. No status changes.`
      : `${moved.length} library rows move to newer versions: ${rows}. The weekly data check ran each probe of these rows with the new version and Vue ${toolVue}, and each probe gave its expected result. No status changes.`;
  return `---\n'vaporfit': patch\n---\n\n${text}\n`;
}
