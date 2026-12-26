// Remove only the padding added by the pipe serializer. Trimming the live
// value on every keypress swallows spaces between words and moves the caret.
export function editRows(value, width) {
  if (value == null || value === '') return [];
  return String(value).split(/\r?\n/).map(line => {
    const cells = width === 1 ? [line === ' ' ? '' : line] : line.split(/ ?\| ?/);
    while (cells.length < width) cells.push('');
    return cells;
  });
}

export function writeRows(rows) {
  // Empty list and one empty cell must round-trip differently. A blank line
  // is ignored by the engine, so it cannot become a fabricated row of data.
  if (rows.length === 1 && rows[0].length === 1 && rows[0][0] === '') return ' ';
  return rows.map(row => row.map(v => String(v).replace(/[\r\n]/g, ' ')
    .replace(/\|/g, row.length === 1 ? '|' : '/')).join(' | ')).join('\n');
}
