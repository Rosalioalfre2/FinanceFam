type Item = { key: string | number; emoji: string; nombre: string; totalCents: number };

export default function CategoriaBarChart({ items }: { items: Item[] }) {
  const max = Math.max(1, ...items.map((i) => i.totalCents));

  return (
    <div className="ff-bar">
      <style>{`
        .ff-bar {
          --surface: #fcfcfb; --ink: #0b0b0b; --ink-muted: #898781; --series: #2a78d6;
        }
        :root[data-theme="dark"] .ff-bar {
          --surface: #1a1a19; --ink: #ffffff; --ink-muted: #c3c2b7; --series: #3987e5;
        }
        .ff-bar { display: flex; flex-direction: column; gap: 10px; }
        .ff-bar-row { display: grid; grid-template-columns: minmax(0, 160px) 1fr auto; align-items: center; gap: 10px; }
        .ff-bar-label { color: var(--ink); font-size: 0.875rem; overflow-wrap: break-word; }
        .ff-bar-track { height: 10px; background: color-mix(in srgb, var(--ink-muted) 25%, transparent); border-radius: 5px; overflow: hidden; }
        .ff-bar-fill { height: 100%; background: var(--series); border-radius: 5px; }
        .ff-bar-value { color: var(--ink); font-size: 0.875rem; font-variant-numeric: tabular-nums; min-width: 72px; text-align: right; }
        @media (max-width: 480px) {
          .ff-bar-row { grid-template-columns: minmax(0, 90px) 1fr auto; gap: 6px; }
          .ff-bar-value { min-width: 56px; font-size: 0.8rem; }
        }
      `}</style>
      {items.map((item) => (
        <div className="ff-bar-row" key={item.key}>
          <span className="ff-bar-label">
            {item.emoji} {item.nombre}
          </span>
          <span className="ff-bar-track">
            <span className="ff-bar-fill" style={{ width: `${(item.totalCents / max) * 100}%` }} />
          </span>
          <span className="ff-bar-value">{(item.totalCents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}</span>
        </div>
      ))}
      {items.length === 0 && <span style={{ color: "var(--ink-muted)" }}>Sin datos en este periodo.</span>}
    </div>
  );
}
