export type CompraForSplit = {
  montoCents: number;
  compradorId: number;
  participantIds: number[];
};

export type SettlementRow = { userId: number; gastadoCents: number; debiaCents: number; balanceCents: number };

// ponytail: splits each compra evenly among its participants, leftover cents
// (integer division remainder) go to the comprador so nothing gets lost.
export function splitCompra(compra: CompraForSplit): Map<number, number> {
  const shares = new Map<number, number>();
  const n = compra.participantIds.length;
  if (n === 0) return shares;
  const base = Math.floor(compra.montoCents / n);
  const remainder = compra.montoCents - base * n;
  const sorted = [...compra.participantIds].sort((a, b) => a - b);
  const remainderTarget = sorted.includes(compra.compradorId) ? compra.compradorId : sorted[0]!;

  for (const userId of sorted) {
    shares.set(userId, base + (userId === remainderTarget ? remainder : 0));
  }
  return shares;
}

export function computeSettlement(compras: CompraForSplit[]): SettlementRow[] {
  const gastado = new Map<number, number>();
  const debia = new Map<number, number>();
  const bump = (map: Map<number, number>, id: number, amount: number) => map.set(id, (map.get(id) ?? 0) + amount);

  for (const compra of compras) {
    bump(gastado, compra.compradorId, compra.montoCents);
    for (const [userId, share] of splitCompra(compra)) bump(debia, userId, share);
  }

  const userIds = new Set([...gastado.keys(), ...debia.keys()]);
  return [...userIds]
    .map((userId) => {
      const g = gastado.get(userId) ?? 0;
      const d = debia.get(userId) ?? 0;
      return { userId, gastadoCents: g, debiaCents: d, balanceCents: g - d };
    })
    .sort((a, b) => b.balanceCents - a.balanceCents);
}

export type Transfer = { fromUserId: number; toUserId: number; amountCents: number };

// ponytail: greedy largest-debtor-to-largest-creditor matching, not
// provably minimal transaction count, upgrade to an exact min-cashflow
// algorithm if group size grows enough to matter.
export function computeTransfers(rows: SettlementRow[]): Transfer[] {
  const debtors = rows
    .filter((r) => r.balanceCents < 0)
    .map((r) => ({ id: r.userId, amount: -r.balanceCents }))
    .sort((a, b) => b.amount - a.amount);
  const creditors = rows
    .filter((r) => r.balanceCents > 0)
    .map((r) => ({ id: r.userId, amount: r.balanceCents }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i]!.amount, creditors[j]!.amount);
    if (amount > 0) transfers.push({ fromUserId: debtors[i]!.id, toUserId: creditors[j]!.id, amountCents: amount });
    debtors[i]!.amount -= amount;
    creditors[j]!.amount -= amount;
    if (debtors[i]!.amount === 0) i++;
    if (creditors[j]!.amount === 0) j++;
  }
  return transfers;
}

function demo() {
  const rows = computeSettlement([
    { montoCents: 1000, compradorId: 1, participantIds: [1, 2, 3] },
    { montoCents: 2501, compradorId: 2, participantIds: [1, 2] },
  ]);
  const totalMontos = 1000 + 2501;
  const totalDebia = rows.reduce((s, r) => s + r.debiaCents, 0);
  const totalGastado = rows.reduce((s, r) => s + r.gastadoCents, 0);
  const totalBalance = rows.reduce((s, r) => s + r.balanceCents, 0);
  console.assert(totalDebia === totalMontos, "debia debe sumar el total de compras", rows);
  console.assert(totalGastado === totalMontos, "gastado debe sumar el total de compras", rows);
  console.assert(totalBalance === 0, "los balances deben sumar cero", rows);

  const transfers = computeTransfers(rows);
  const perUserNet = new Map<number, number>();
  for (const t of transfers) {
    perUserNet.set(t.fromUserId, (perUserNet.get(t.fromUserId) ?? 0) - t.amountCents);
    perUserNet.set(t.toUserId, (perUserNet.get(t.toUserId) ?? 0) + t.amountCents);
  }
  for (const r of rows) {
    console.assert(
      (perUserNet.get(r.userId) ?? 0) === r.balanceCents,
      "las transferencias deben reproducir el balance de cada persona",
      r,
      transfers,
    );
  }
}

if (process.env.NODE_ENV !== "production" && process.argv[1]?.endsWith("settlement.ts")) {
  demo();
  console.log("settlement self-check ok");
}
