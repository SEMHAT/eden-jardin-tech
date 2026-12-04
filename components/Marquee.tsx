export default function Marquee({ items }: { items: string[] }) {
  const all = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">{all.map((t, i) => <span key={i}>{t}</span>)}</div>
    </div>
  );
}
