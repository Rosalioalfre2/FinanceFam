/** Error cuyo mensaje es para el usuario. En produccion Next oculta los mensajes lanzados, por eso se devuelven. */
export class Aviso extends Error {}

export type Resultado = void | { error: string };

function motivo(e: unknown): string | null {
  if (e instanceof Aviso) return e.message;
  const msg = e instanceof Error ? e.message : "";
  if (msg.includes("duplicate key value")) {
    return msg.includes("username") ? "Ese nombre de usuario ya existe" : "Ya existe uno con ese nombre";
  }
  if (msg.includes("violates foreign key constraint")) return "No se puede eliminar: está en uso por otros registros";
  return null;
}

/** Envuelve una server action: los errores esperados vuelven como { error }; el resto (y redirect) sigue igual. */
export function accion(fn: (formData: FormData) => Promise<void>) {
  return async (formData: FormData): Promise<Resultado> => {
    try {
      await fn(formData);
    } catch (e) {
      const error = motivo(e);
      if (!error) throw e;
      return { error };
    }
  };
}
