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
          --surface: #fcfcfb; --ink: #0b0b0b; --ink-muted: #898781; --hue: #2a78d6;
        }
        :root[data-theme="dark"] .ff-heatmap {
          --surface: #1a1a19; --ink: #ffffff; --ink-muted: #c3c2b7; --hue: #3987e5;
        }
        .ff-heatmap-orange { --hue: #eb6834; }
        :root[data-theme="dark"] .ff-heatmap-orange { --hue: #d95926; }
        .ff-heatmap-title { color: var(--ink); font-size: 0.875rem; margin-bottom: 6px; font-weight: 600; }
        .ff-heatmap-grid { display: flex; gap: 3px; overflow-x: auto; padding-bottom: 4px; }
        .ff-heatmap-cell { width: 11px; height: 11px; border-radius: 2px; background: color-mix(in srgb, var(--ink-muted) 16%, transparent); }
        .ff-heatmap-cell[data-level="1"] { background: color-mix(in srgb, var(--hue) 25%, var(--surface)); }
        .ff-heatmap-cell[data-level="2"] { background: color-mix(in srgb, var(--hue) 50%, var(--surface)); }
        .ff-heatmap-cell[data-level="3"] { background: color-mix(in srgb, var(--hue) 75%, var(--surface)); }
        .ff-heatmap-cell[data-level="4"] { background: var(--hue); }
        .ff-heatmap-cell[data-empty="true"] { background: transparent; }
      `}</style>
      <div className="ff-heatmap-title">{title}</div>
      <div className="ff-heatmap-grid">
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: "grid", gridTemplateRows: "repeat(7, 11px)", gap: 3 }}>
            {week.map((cell, di) =>
              cell ? (
                <div
                  key={di}
                  className="ff-heatmap-cell"
                  data-level={levelOf(cell.value, max)}
                  title={`${cell.date}: ${(cell.value / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}`}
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
