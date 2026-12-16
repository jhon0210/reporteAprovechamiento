import * as bcrypt from 'bcrypt';
import { EntityManager } from 'typeorm';
import dataSource from '../src/infrastructure/config/data-source';

/**
 * Seeders idempotentes: cada INSERT está protegido (ON CONFLICT / WHERE NOT EXISTS),
 * por lo que se pueden ejecutar N veces sin duplicar ni sobrescribir datos.
 */

const ROLES = [
  { id: 1, perfil: 'Administrador' },
  { id: 2, perfil: 'Operario' },
];

const CARGOS = ['Operario de bodega', 'Supervisor'];

const MATERIALES = [
  { codigo: 101, nombre: 'Cartón' },
  { codigo: 102, nombre: 'PET' },
  { codigo: 103, nombre: 'Vidrio' },
  { codigo: 104, nombre: 'Chatarra' },
  { codigo: 105, nombre: 'Aluminio' },
  { codigo: 106, nombre: 'Papel archivo' },
];

const ECAS = [
  { nombre: 'ECA Centro', direccion: 'Cra 50 # 40-10', comuna: 'Comuna 10 - La Candelaria', estado: 'ACTIVO', categoria: 'Clasificación', ruta: 'Ruta 1', macroruta: 'Macroruta Centro' },
  { nombre: 'ECA Belén', direccion: 'Cll 30 # 76-15', comuna: 'Comuna 16 - Belén', estado: 'ACTIVO', categoria: 'Acopio', ruta: 'Ruta 2', macroruta: 'Macroruta Occidente' },
  { nombre: 'ECA Robledo', direccion: 'Cra 80 # 65-30', comuna: 'Comuna 7 - Robledo', estado: 'ACTIVO', categoria: 'Clasificación', ruta: 'Ruta 3', macroruta: 'Macroruta Norte' },
  { nombre: 'ECA Poblado', direccion: 'Cll 10 # 35-20', comuna: 'Comuna 14 - El Poblado', estado: 'ACTIVO', categoria: 'Acopio', ruta: 'Ruta 4', macroruta: 'Macroruta Sur' },
  { nombre: 'ECA Manrique', direccion: 'Cra 45 # 70-05', comuna: 'Comuna 3 - Manrique', estado: 'INACTIVO', categoria: 'Acopio', ruta: 'Ruta 5', macroruta: 'Macroruta Nororiental' },
];

const USUARIOS = [
  { nom: 'Ana', ape: 'Administradora', usuario: 'admin1', clave: 'Admin123*', cedula: '1000000001', idPerfil: 1, cargo: 'Supervisor' },
  { nom: 'Oscar', ape: 'Operario', usuario: 'operario1', clave: 'Operario123*', cedula: '1000000002', idPerfil: 2, cargo: 'Operario de bodega' },
];

const RECUPERADORES = [
  { nombre: 'Carlos', apellido: 'Pérez', cedula: '1020304050', eca: 'ECA Centro', bancarizado: true },
  { nombre: 'María', apellido: 'Londoño', cedula: '43123456', eca: 'ECA Belén', bancarizado: false },
  { nombre: 'Luis', apellido: 'Hernández', cedula: '71234567', eca: 'ECA Robledo', bancarizado: true },
  { nombre: 'Ana', apellido: 'Restrepo', cedula: '1037654321', eca: 'ECA Poblado', bancarizado: false },
  { nombre: 'José', apellido: 'Ramírez', cedula: '98765432', eca: 'ECA Centro', bancarizado: false },
];

function insertedCount(rows: unknown): number {
  return Array.isArray(rows) ? rows.length : 0;
}

async function seedRoles(m: EntityManager): Promise<number> {
  let n = 0;
  for (const r of ROLES) {
    n += insertedCount(
      await m.query(
        `INSERT INTO "roles" ("id_perfil", "perfil") VALUES ($1, $2) ON CONFLICT ("id_perfil") DO NOTHING RETURNING 1`,
        [r.id, r.perfil],
      ),
    );
  }
  return n;
}

async function seedCargos(m: EntityManager): Promise<number> {
  let n = 0;
  for (const cargo of CARGOS) {
    n += insertedCount(
      await m.query(
        `INSERT INTO "cargos" ("cargo", "estado") SELECT $1::varchar, 'ACTIVO'
         WHERE NOT EXISTS (SELECT 1 FROM "cargos" WHERE "cargo" = $1::varchar) RETURNING 1`,
        [cargo],
      ),
    );
  }
  return n;
}

async function seedMateriales(m: EntityManager): Promise<number> {
  let n = 0;
  for (const mat of MATERIALES) {
    n += insertedCount(
      await m.query(
        `INSERT INTO "materiales" ("codigo", "nomMaterial") SELECT $1::int, $2::varchar
         WHERE NOT EXISTS (SELECT 1 FROM "materiales" WHERE "codigo" = $1::int) RETURNING 1`,
        [mat.codigo, mat.nombre],
      ),
    );
  }
  return n;
}

async function seedEcas(m: EntityManager): Promise<number> {
  let n = 0;
  for (const e of ECAS) {
    n += insertedCount(
      await m.query(
        `INSERT INTO "ecas" ("nomEca", "direccion", "comuna", "estado", "categoria", "ruta", "macroruta")
         SELECT $1::varchar, $2::varchar, $3::varchar, $4::varchar, $5::varchar, $6::varchar, $7::varchar
         WHERE NOT EXISTS (SELECT 1 FROM "ecas" WHERE "nomEca" = $1::varchar) RETURNING 1`,
        [e.nombre, e.direccion, e.comuna, e.estado, e.categoria, e.ruta, e.macroruta],
      ),
    );
  }
  return n;
}

async function seedUsuarios(m: EntityManager, rounds: number): Promise<number> {
  let n = 0;
  for (const u of USUARIOS) {
    const exists = await m.query<unknown[]>(`SELECT 1 FROM "usuarios" WHERE "usuario" = $1`, [u.usuario]);
    if (exists.length > 0) continue;
    const hash = await bcrypt.hash(u.clave, rounds);
    n += insertedCount(
      await m.query(
        `INSERT INTO "usuarios" ("nomUser", "apeUser", "usuario", "clave", "cedula", "id_perfil", "id_cargo")
         VALUES ($1, $2, $3, $4, $5, $6, (SELECT "id_cargo" FROM "cargos" WHERE "cargo" = $7 ORDER BY "id_cargo" LIMIT 1))
         RETURNING 1`,
        [u.nom, u.ape, u.usuario, hash, u.cedula, u.idPerfil, u.cargo],
      ),
    );
  }
  return n;
}

async function seedRecuperadores(m: EntityManager): Promise<number> {
  let n = 0;
  for (const r of RECUPERADORES) {
    n += insertedCount(
      await m.query(
        `INSERT INTO "recuperadores" ("nombre", "apellido", "cedula", "id_eca", "bancarizado", "estado")
         SELECT $1::varchar, $2::varchar, $3::varchar, e."id_eca", $5::boolean, 'ACTIVO'
         FROM "ecas" e
         WHERE e."nomEca" = $4::varchar
           AND NOT EXISTS (SELECT 1 FROM "recuperadores" WHERE "cedula" = $3::varchar AND "estado" = 'ACTIVO')
         RETURNING 1`,
        [r.nombre, r.apellido, r.cedula, r.eca, r.bancarizado],
      ),
    );
  }
  return n;
}

async function main(): Promise<void> {
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 10);
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (m) => {
      const report = {
        roles: await seedRoles(m),
        cargos: await seedCargos(m),
        materiales: await seedMateriales(m),
        ecas: await seedEcas(m),
        usuarios: await seedUsuarios(m, rounds),
        recuperadores: await seedRecuperadores(m),
      };
      console.log('Seed completado (registros nuevos insertados):', report);
    });
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Seed fallido:', error);
  process.exit(1);
});
