import { MigrationInterface, QueryRunner } from 'typeorm';

/** matReportado: consecutivo atómico (secuencia + PK), trazabilidad con recuperador e índices de consulta. */
export class ReportesConsecutivo1730000000003 implements MigrationInterface {
  name = 'ReportesConsecutivo1730000000003';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE SEQUENCE IF NOT EXISTS "matReportado_consecutivo_seq" AS integer OWNED BY "matReportado"."consecutivo"`);
    await q.query(`SELECT setval('"matReportado_consecutivo_seq"', COALESCE((SELECT MAX("consecutivo") FROM "matReportado"), 0) + 1, false)`);
    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "consecutivo" SET DEFAULT nextval('"matReportado_consecutivo_seq"')`);
    await q.query(`UPDATE "matReportado" SET "consecutivo" = nextval('"matReportado_consecutivo_seq"') WHERE "consecutivo" IS NULL`);
    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "consecutivo" SET NOT NULL`);
    await q.query(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"matReportado"'::regclass AND contype = 'p') THEN
        ALTER TABLE "matReportado" ADD CONSTRAINT "PK_matReportado_consecutivo" PRIMARY KEY ("consecutivo");
      END IF;
    END $$`);

    await q.query(`ALTER TABLE "matReportado" ADD COLUMN IF NOT EXISTS "id_recuperador" int`);
    await q.query(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'FK_matReportado_recuperador') THEN
        ALTER TABLE "matReportado" ADD CONSTRAINT "FK_matReportado_recuperador"
          FOREIGN KEY ("id_recuperador") REFERENCES "recuperadores" ("id_recuperador");
      END IF;
    END $$`);

    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "FechaRegistro" SET DEFAULT CURRENT_DATE`);
    await q.query(`CREATE INDEX IF NOT EXISTS "IDX_matReportado_user" ON "matReportado" ("id_user")`);
    await q.query(`CREATE INDEX IF NOT EXISTS "IDX_matReportado_eca" ON "matReportado" ("id_eca")`);
    await q.query(`CREATE INDEX IF NOT EXISTS "IDX_matReportado_fechaventa" ON "matReportado" ("FechaVenta")`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX IF EXISTS "IDX_matReportado_fechaventa"`);
    await q.query(`DROP INDEX IF EXISTS "IDX_matReportado_eca"`);
    await q.query(`DROP INDEX IF EXISTS "IDX_matReportado_user"`);
    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "FechaRegistro" DROP DEFAULT`);
    await q.query(`ALTER TABLE "matReportado" DROP CONSTRAINT IF EXISTS "FK_matReportado_recuperador"`);
    await q.query(`ALTER TABLE "matReportado" DROP COLUMN IF EXISTS "id_recuperador"`);
    await q.query(`ALTER TABLE "matReportado" DROP CONSTRAINT IF EXISTS "PK_matReportado_consecutivo"`);
    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "consecutivo" DROP NOT NULL`);
    await q.query(`ALTER TABLE "matReportado" ALTER COLUMN "consecutivo" DROP DEFAULT`);
    await q.query(`DROP SEQUENCE IF EXISTS "matReportado_consecutivo_seq"`);
  }
}
