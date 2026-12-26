// Reglas de aprobacion de gastos. Sin imports: se auto-verifica con `node src/lib/aprobacion.ts`.

export type EstadoMovimiento = "por_aprobar" | "aprobado" | "rechazado";

/** Estado al registrar: solo los gastos de quien no puede aprobar quedan en espera. */
export function estadoInicial(
  tipo: "ingreso" | "gasto",
  requiereAprobacion: boolean,
  puedeAprobar: boolean,
): EstadoMovimiento {
  return requiereAprobacion && tipo === "gasto" && !puedeAprobar ? "por_aprobar" : "aprobado";
}

/** Editar reabre la revision (si no, se aprueba $1 y luego se cambia a $1000). El aprobador no cambia el estado. */
export function estadoTrasEditar(
  anterior: EstadoMovimiento,
  tipo: "ingreso" | "gasto",
  requiereAprobacion: boolean,
  puedeAprobar: boolean,
): EstadoMovimiento {
  return puedeAprobar && tipo === "gasto" ? anterior : estadoInicial(tipo, requiereAprobacion, puedeAprobar);
}

/** En el movil cada quien retira solo lo suyo, mientras nadie se lo haya aprobado. */
export function puedeRetirar(
  mov: { creadoPorId: number | null; estado: string; revisadoPorId: number | null; corteId: number | null },
  userId: number,
): boolean {
  return mov.creadoPorId === userId && !mov.corteId && !(mov.estado === "aprobado" && mov.revisadoPorId != null);
}

function demo() {
  const mio = { creadoPorId: 1, estado: "por_aprobar", revisadoPorId: null, corteId: null };
  const casos: [unknown, unknown][] = [
    [estadoInicial("gasto", true, false), "por_aprobar"],
    [estadoInicial("gasto", true, true), "aprobado"],
    [estadoInicial("gasto", false, false), "aprobado"],
    [estadoInicial("ingreso", true, false), "aprobado"],
    [estadoTrasEditar("aprobado", "gasto", true, false), "por_aprobar"],
    [estadoTrasEditar("rechazado", "gasto", true, false), "por_aprobar"],
    [estadoTrasEditar("rechazado", "gasto", true, true), "rechazado"],
    [estadoTrasEditar("por_aprobar", "ingreso", true, true), "aprobado"],
    [puedeRetirar(mio, 1), true],
    [puedeRetirar(mio, 2), false],
    [puedeRetirar({ ...mio, estado: "aprobado", revisadoPorId: 2 }, 1), false],
    [puedeRetirar({ ...mio, estado: "aprobado" }, 1), true],
    [puedeRetirar({ ...mio, corteId: 3 }, 1), false],
  ];
  casos.forEach(([real, esperado], i) => {
    if (real !== esperado) throw new Error(`aprobacion: caso ${i} dio ${real}, esperaba ${esperado}`);
  });
}

if (process.env.NODE_ENV !== "production" && process.argv[1]?.endsWith("aprobacion.ts")) {
  demo();
  console.log("aprobacion self-check ok");
}
