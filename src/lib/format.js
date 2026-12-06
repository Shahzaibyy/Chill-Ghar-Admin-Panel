export const pkr = (amount) =>
  `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;

export const shortDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-PK', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const randDigits = (n) =>
  Math.floor(Math.random() * 10 ** n)
    .toString()
    .padStart(n, '0');

export function toCsv(rows, columns) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = columns.map((c) => esc(c.label)).join(',');
  const body = rows.map((r) => columns.map((c) => esc(r[c.key])).join(','));
  return [header, ...body].join('\n');
}
