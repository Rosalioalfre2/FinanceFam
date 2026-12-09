import { formatCents } from "@/src/lib/money";

type Item = { key: string | number; emoji: string; nombre: string; totalCents: number };

export default function CategoriaBarChart({ items }: { items: Item[] }) {
  const max = Math.max(1, ...items.map((i) => i.totalCents));
  const total = Math.max(
    1,
    items.reduce((sum, i) => sum + i.totalCents, 0),
  );

  return (
    <div className="ff-bar">
      <style>{`
        .ff-bar {
          --surface: var(--ff-surface, #ffffff);
          --ink: var(--ff-ink, #0f172a);
          --ink-muted: var(--ff-ink-muted, #64748b);
          --series: var(--ff-primary, #2563eb);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .ff-bar-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ff-bar-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
        }
        .ff-bar-label {
          color: var(--ink);
          font-size: 0.9rem;
          font-weight: 600;
          overflow-wrap: break-word;
        }
        .ff-bar-meta {
          display: inline-flex;
          align-items: baseline;
          gap: 8px;
          flex-shrink: 0;
        }
        .ff-bar-pct {
          color: var(--ink-muted);
          font-size: 0.78rem;
          font-variant-numeric: tabular-nums;
        }
        .ff-bar-value {
          color: var(--ink);
          font-size: 0.9rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }
        .ff-bar-track {
          height: 10px;
          background: color-mix(in srgb, var(--ink-muted) 18%, transparent);
          border-radius: 999px;
          overflow: hidden;
        }
        .ff-bar-fill {
          display: block;
          height: 100%;
          background: var(--series);
          border-radius: 999px;
          transition: width 300ms ease;
        }
        .ff-bar-empty {
          color: var(--ink-muted);
          font-size: 0.875rem;
          text-align: center;
          padding: 16px 0;
        }
      `}</style>
      {items.map((item) => {
        const pct = Math.round((item.totalCents / total) * 100);
        return (
          <div className="ff-bar-item" key={item.key}>
            <div className="ff-bar-head">
              <span className="ff-bar-label">
                {item.emoji} {item.nombre}
              </span>
              <span className="ff-bar-meta">
                <span className="ff-bar-pct">{pct}%</span>
                <span className="ff-bar-value">{formatCents(item.totalCents)}</span>
              </span>
            </div>
            <div className="ff-bar-track">
              <span className="ff-bar-fill" style={{ width: `${Math.max(2, (item.totalCents / max) * 100)}%` }} />
            </div>
          </div>
        );
      })}
      {items.length === 0 && <div className="ff-bar-empty">Sin datos en este periodo.</div>}
    </div>
  );
}
