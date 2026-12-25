function escapeCell(value: string): string {
  // Spreadsheets run a cell that starts with one of these as a formula.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Builds a CSV file (RFC 4180) from rows of text. */
export function toCsv(rows: readonly (readonly string[])[]): string {
  return rows.map((row) => `${row.map(escapeCell).join(',')}\r\n`).join('')
}
