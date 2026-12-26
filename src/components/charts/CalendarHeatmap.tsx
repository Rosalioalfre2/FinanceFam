import { formatDateOnly } from "@/src/lib/date";
import { formatCents } from "@/src/lib/money";

type Cell = { date: string; value: number } | null;

function buildWeeks(from: Date, to: Date, byDate: Map<string, number>): Cell[][] {
  const start = new Date(from);
  start.setDate(start.getDate() - start.getDay()); // back up to Sunday

  const days: Cell[] = [];
  const cursor = new Date(start);
  while (cursor <= to) {
    const key = cursor.toISOString().slice(0, 10);
    days.push(cursor >= from ? { date: key, value: byDate.get(key) ?? 0 } : null);
    cursor.setDate(cursor.getDate() + 1);
  }
  while (days.length % 7 !== 0) days.push(null);

  const weeks: Cell[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

function levelOf(value: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0 || max <= 0) return 0;
  const ratio = value / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}

export default function CalendarHeatmap({
  title,
  hue,
  from,
  to,
  data,
}: {
  title: string;
  hue: "blue" | "orange";
  from: Date;
  to: Date;
  data: { date: string; value: number }[];
}) {
  const byDate = new Map(data.map((d) => [d.date, d.value]));
  const max = Math.max(0, ...data.map((d) => d.value));
  const weeks = buildWeeks(from, to, byDate);

  return (
    <div className={`ff-heatmap ff-heatmap-${hue}`}>
      <style>{`
        .ff-heatmap {
          --surface: var(--ff-surface, #ffffff);
          --ink: var(--ff-ink, #0f172a);
          --ink-muted: var(--ff-ink-muted, #64748b);
          --hue: var(--ff-primary, #2563eb);
        }
        .ff-heatmap-orange { --hue: var(--ff-secondary, #ea580c); }
        .ff-heatmap-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .ff-heatmap-title { color: var(--ink); font-size: 0.9rem; font-weight: 700; }
        .ff-heatmap-legend {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: var(--ink-muted);
          font-size: 0.75rem;
        }
        .ff-heatmap-grid { display: flex; gap: 4px; overflow-x: auto; padding-bottom: 6px; }
        .ff-heatmap-cell {
          width: 12px;
          height: 12px;
          border-radius: 3px;
          background: color-mix(in srgb, var(--ink-muted) 16%, transparent);
        }
        .ff-heatmap-cell[data-level="1"] { background: color-mix(in srgb, var(--hue) 26%, var(--surface)); }
        .ff-heatmap-cell[data-level="2"] { background: color-mix(in srgb, var(--hue) 52%, var(--surface)); }
        .ff-heatmap-cell[data-level="3"] { background: color-mix(in srgb, var(--hue) 76%, var(--surface)); }
        .ff-heatmap-cell[data-level="4"] { background: var(--hue); }
        .ff-heatmap-cell[data-empty="true"] { background: transparent; }
      `}</style>
      <div className="ff-heatmap-header">
        <div className="ff-heatmap-title">{title}</div>
        <div className="ff-heatmap-legend" aria-hidden="true">
          <span>Menos</span>
          <span className="ff-heatmap-cell" data-level="0" />
          <span className="ff-heatmap-cell" data-level="1" />
          <span className="ff-heatmap-cell" data-level="2" />
          <span className="ff-heatmap-cell" data-level="3" />
          <span className="ff-heatmap-cell" data-level="4" />
          <span>Más</span>
        </div>
      </div>
      <div className="ff-heatmap-grid">
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: "grid", gridTemplateRows: "repeat(7, 12px)", gap: 4 }}>
            {week.map((cell, di) =>
              cell ? (
                <div
                  key={di}
                  className="ff-heatmap-cell"
                  data-level={levelOf(cell.value, max)}
                  title={`${formatDateOnly(cell.date)}: ${formatCents(cell.value)}`}
                />
              ) : (
                <div key={di} className="ff-heatmap-cell" data-empty="true" />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
