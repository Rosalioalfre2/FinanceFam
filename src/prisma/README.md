# Prisma Next

Este proyecto usa **Prisma Next** (`@prisma/orm-postgres`), no Prisma clásico. API y flujo son distintos — no asumir nada de `PrismaClient` tradicional.

## Archivos

| Archivo | Qué es |
|---|---|
| `contract.prisma` | Fuente de verdad del esquema (equivalente al `schema.prisma` clásico). Editar acá para cambiar models/fields/relations. |
| `contract.json` / `contract.d.ts` | Generados desde `contract.prisma`. Van committeados a git. No editar a mano. |
| `db.ts` | Client tipado, construido con `postgres<Contract>({ contractJson, url })`. Importar `db` de acá para hacer queries. |

Config del CLI vive en `prisma-next.config.ts` (raíz del proyecto): ruta del contract + `DATABASE_URL`.

## Setup

1. Copiar `.env.example` a `.env` y poner el `DATABASE_URL` real (Postgres >= 17).
2. Correr `npm run dev` — regenera `contract.json`/`contract.d.ts` automático si `contract.prisma` cambió.

## Agregar una tabla nueva

1. Agregar el `model` en `contract.prisma` (copiar forma de uno existente: `id`, `createdAt`, `updatedAt temporal.updatedAt()`, relaciones con `@relation`, índices con `@@index`).
2. `npm run contract:emit` — regenera `contract.json` + `contract.d.ts`.
3. Aplicar a la base:
   - **Local, en desarrollo (rápido, sin historial):**
     ```bash
     npx prisma-next db update --db $DATABASE_URL
     ```
   - **Para compartir/producción (formal, con historial revisable):**
     ```bash
     npx prisma-next migration plan --name agregar_nombre_tabla
     npx prisma-next migrate --db $DATABASE_URL
     ```
     Esto escribe un paquete en `migrations/app/<timestamp>_agregar_nombre_tabla/`. Si el cambio no necesita transformar datos existentes, no hay nada más que editar — solo commitear la carpeta generada.
4. Commitear juntos: `contract.prisma`, `contract.json`, `contract.d.ts`, y (si aplica) `migrations/app/<nueva-carpeta>/`.

## Modificar una tabla existente

Mismo flujo que arriba: editar el `model` en `contract.prisma` → `npm run contract:emit` → `db update` (local) o `migration plan` + `migrate` (compartido/producción).

Diferencia importante: si el cambio necesita transformar datos ya existentes (ej. columna nueva `NOT NULL` sin default, split de columna, renombrar con backfill), `db update` **no lo soporta** — usar `migration plan`. El archivo `migration.ts` generado va a traer un `placeholder(...)` que hay que reemplazar por la lógica real de backfill (`this.dataTransform(...)`), y después reemitir corriendo `node migrations/app/<carpeta>/migration.ts` antes de `migrate`. Ver skill `prisma-next-migrations` para el detalle.

Para renombrar/borrar columnas o tablas, revisar antes qué código en `app/` y `src/` referencia el nombre viejo (queries `db.orm.<Model>...`, tipos importados de `contract.d.ts`).

## Queries

```ts
import { db } from '@/prisma/db';

// leer
const user = await db.orm.User.where({ username: 'foo' }).first();

// con relaciones
const cortes = await db.orm.CorteTacuba.include({ gastos: true, ingresos: true }).all();

// crear
await db.orm.Categoria.create({ modulo: 'tacuba', nombre: 'Renta', emoji: '🏠' });
```

`.all()` es un Thenable, no hace falta `.toArray()`. Iteradores son de un solo uso.

## Agregar/editar un seeder

El seed vive en `src/scripts/seed.ts` (un solo archivo, no hay carpeta `seeders/`). Correrlo con:

```bash
npm run seed
```

Para agregar datos semilla de una tabla nueva:

1. Importar `db` desde `../prisma/db.ts` (ya está importado arriba del archivo).
2. Usar namespace `public` explícito: `db.orm.public.<Model>` (así está el resto del archivo, ej. `db.orm.public.User`).
3. Seguir el patrón upsert manual que ya usa el archivo — buscar con `.first((f) => f.campo.eq(valor))`, si existe `update`, si no `create`:
   ```ts
   const existing = await db.orm.public.MiTabla.first((f) => f.nombre.eq("valor"));
   if (existing) {
     await db.orm.public.MiTabla.where({ id: existing.id }).update({ ... });
   } else {
     await db.orm.public.MiTabla.create({ ... });
   }
   ```
4. Si el seed necesita limpiar filas que ya no están en la lista fuente, replicar el patrón que usa con `User` (traer todos con `.all()`, filtrar por lo que sí debe quedar, `.delete()` el resto).
5. El script termina con `await db.close()` — no agregar otro seed que no pase por ese mismo `main()`, o la conexión se queda abierta.

No hay sistema de seeders con archivos por versión — es un script idempotente que se corre cada vez.

## Modelos actuales

`User`, `Categoria`, `Subcategoria`, `Persona`, `Ingreso`, `GastoTacuba`, `CorteTacuba`, `ParticipanteCasa`, `CorteCasa`, `CompraCasa`, `CompraCasaParticipante`, `ReportSettings`. Enums: `Modulo` (`tacuba` | `casa`), `PeriodoPreset`.

## Antes de tocar algo acá

Usar las skills `prisma-next-*` (contract, queries, migrations, runtime, debug) en vez de conocimiento de Prisma clásico — motor de queries, migraciones y formato de errores son propios de Prisma Next. Ver `CLAUDE.md` en la raíz.
