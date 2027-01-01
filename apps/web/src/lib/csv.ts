// Таблиця виконає текст, що починається з = + - @, як формулу. Апостроф заважає
function cell(value: string | number | null): string {
  const text = String(value ?? '');
  const safe =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function toCsv(rows: (string | number | null)[][]): string {
  const lines = rows.map((row) => row.map(cell).join(','));
  // Позначка на початку підказує Excel, що це UTF-8
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
