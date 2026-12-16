import { MigrationInterface, QueryRunner } from 'typeorm';

/** Autenticación: refresh_tokens persistidos (logout), unicidad de login/código y NOT NULL en columnas críticas. */
export class AuthYRestricciones1730000000004 implements MigrationInterface {
  name = 'AuthYRestricciones1730000000004';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE IF NOT EXISTS "refresh_tokens" (
      "jti" uuid PRIMARY KEY,
      "id_user" int NOT NULL REFERENCES "usuarios" ("id_user") ON DELETE CASCADE,
      "expires_at" timestamptz NOT NULL,
      "revoked_at" timestamptz,
      "created_at" timestamptz NOT NULL DEFAULT now()
    )`);
    await q.query(`CREATE INDEX IF NOT EXISTS "IDX_refresh_tokens_user" ON "refresh_tokens" ("id_user")`);

    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_usuarios_usuario" ON "usuarios" ("usuario")`);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_usuarios_cedula" ON "usuarios" ("cedula")`);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_materiales_codigo" ON "materiales" ("codigo")`);

    const notNull: Array<[string, string[]]> = [
      ['usuarios', ['nomUser', 'apeUser', 'usuario', 'clave', 'cedula', 'id_perfil']],
      ['materiales', ['codigo', 'nomMaterial']],
      ['ecas', ['nomEca']],
      ['roles', ['perfil']],
      ['matReportado', ['id_mat', 'cantidad', 'valor', 'id_user', 'id_eca', 'FechaRegistro']],
    ];
    for (const [table, columns] of notNull) {
      for (const column of columns) {
        await q.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" SET NOT NULL`);
      }
    }

    await q.query(`ALTER TABLE "matReportado" ADD CONSTRAINT "CHK_matReportado_cantidad" CHECK ("cantidad" > 0)`);
    await q.query(`ALTER TABLE "matReportado" ADD CONSTRAINT "CHK_matReportado_valor" CHECK ("valor" > 0)`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "matReportado" DROP CONSTRAINT IF EXISTS "CHK_matReportado_valor"`);
    await q.query(`ALTER TABLE "matReportado" DROP CONSTRAINT IF EXISTS "CHK_matReportado_cantidad"`);

    const nullable: Array<[string, string[]]> = [
      ['usuarios', ['nomUser', 'apeUser', 'usuario', 'clave', 'cedula', 'id_perfil']],
      ['materiales', ['codigo', 'nomMaterial']],
      ['ecas', ['nomEca']],
      ['roles', ['perfil']],
      ['matReportado', ['id_mat', 'cantidad', 'valor', 'id_user', 'id_eca', 'FechaRegistro']],
    ];
    for (const [table, columns] of nullable) {
      for (const column of columns) {
        await q.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" DROP NOT NULL`);
      }
    }

    await q.query(`DROP INDEX IF EXISTS "UQ_materiales_codigo"`);
    await q.query(`DROP INDEX IF EXISTS "UQ_usuarios_cedula"`);
    await q.query(`DROP INDEX IF EXISTS "UQ_usuarios_usuario"`);
    await q.query(`DROP TABLE IF EXISTS "refresh_tokens"`);
  }
}
