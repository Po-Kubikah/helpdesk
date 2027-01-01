// Сірі смуги тримають місце, доки завантажуються справжні дані
export function Skeleton({ rows, label }: { rows: number; label: string }) {
  return (
    <div role="status">
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}
