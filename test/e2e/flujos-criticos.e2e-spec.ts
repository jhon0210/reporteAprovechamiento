import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

// Debe fijarse antes de importar AppModule (ConfigModule valida al cargar el módulo).
process.env.NODE_ENV = 'test';
process.env.THROTTLE_DISABLED = 'true';

/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */

/**
 * E2E contra PostgreSQL real (reportesbd). Requiere `npm run db:setup` y un .env válido.
 * Los registros que crea usan datos únicos y se desactivan al finalizar.
 */
describe('Flujos críticos (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let operarioToken: string;

  const uniqueCedula = String(Date.now()).slice(-10);
  const uniqueSuffix = String(Date.now());
  let ecaId: number;
  let recuperadorId: number;

  const http = (): ReturnType<typeof request> => request(app.getHttpServer());

  async function login(usuario: string, clave: string): Promise<request.Response> {
    return http().post('/api/v1/auth/login').send({ usuario, clave });
  }

  beforeAll(async () => {
    const { AppModule } = await import('../../src/app.module');
    const { configureApp } = await import('../../src/presentation/bootstrap');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    adminToken = (await login('admin1', 'Admin123*')).body.access_token;
    operarioToken = (await login('operario1', 'Operario123*')).body.access_token;
  });

  afterAll(async () => {
    if (recuperadorId) {
      await http().delete(`/api/v1/recuperadores/${recuperadorId}`).set('Authorization', `Bearer ${adminToken}`);
    }
    if (ecaId) {
      await http().delete(`/api/v1/ecas/${ecaId}`).set('Authorization', `Bearer ${adminToken}`);
    }
    await app?.close();
  });

  describe('Autenticación', () => {
    it('login devuelve access y refresh token sin exponer la clave', async () => {
      const res = await login('operario1', 'Operario123*');
      expect(res.status).toBe(200);
      expect(res.body.access_token).toEqual(expect.any(String));
      expect(res.body.refresh_token).toEqual(expect.any(String));
      expect(res.body.user.usuario).toBe('operario1');
      expect(JSON.stringify(res.body)).not.toMatch(/clave/i);
    });

    it('rechaza credenciales inválidas con el formato de error uniforme', async () => {
      const res = await login('operario1', 'incorrecta');
      expect(res.status).toBe(401);
      expect(res.body).toEqual(
        expect.objectContaining({
          statusCode: 401,
          message: expect.anything(),
          error: expect.any(String),
          timestamp: expect.any(String),
          path: '/api/v1/auth/login',
        }),
      );
    });

    it('rechaza endpoints protegidos sin token o con token inválido', async () => {
      await http().get('/api/v1/recuperadores').expect(401);
      await http().get('/api/v1/recuperadores').set('Authorization', 'Bearer invalido').expect(401);
    });

    it('refresh emite un nuevo access_token y logout invalida el refresh token', async () => {
      const { body } = await login('operario1', 'Operario123*');
      const refreshed = await http().post('/api/v1/auth/refresh').send({ refresh_token: body.refresh_token });
      expect(refreshed.status).toBe(200);
      expect(refreshed.body.access_token).toEqual(expect.any(String));

      await http()
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${body.access_token}`)
        .send({ refresh_token: body.refresh_token })
        .expect(204);
      await http().post('/api/v1/auth/refresh').send({ refresh_token: body.refresh_token }).expect(401);
    });

    it('profile retorna el usuario con rol y cargo', async () => {
      const res = await http().get('/api/v1/auth/profile').set('Authorization', `Bearer ${operarioToken}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(expect.objectContaining({ usuario: 'operario1', perfil: 'Operario' }));
      expect(res.body).not.toHaveProperty('clave');
    });
  });

  describe('Caracterizar', () => {
    it('crea una ECA con ruta y macroruta (admin)', async () => {
      const res = await http()
        .post('/api/v1/ecas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          nomEca: `ECA E2E ${uniqueSuffix}`,
          direccion: 'Cll 1 # 2-3',
          comuna: 'Comuna E2E',
          categoria: 'Acopio',
          ruta: 'Ruta E2E',
          macroruta: 'Macroruta E2E',
        });
      expect(res.status).toBe(201);
      expect(res.body).toEqual(expect.objectContaining({ ruta: 'Ruta E2E', macroruta: 'Macroruta E2E', estado: 'ACTIVO' }));
      ecaId = res.body.id_eca;
    });

    it('lista ECAs de forma paginada', async () => {
      const res = await http().get('/api/v1/ecas?page=1&limit=5').set('Authorization', `Bearer ${operarioToken}`);
      expect(res.status).toBe(200);
      expect(res.body.meta).toEqual(
        expect.objectContaining({ total: expect.any(Number), page: 1, limit: 5, totalPages: expect.any(Number) }),
      );
    });

    it('crea un recuperador y rechaza la cédula duplicada con 409', async () => {
      const payload = { nombre: 'Prueba', apellido: 'E2E', cedula: uniqueCedula, id_eca: ecaId, bancarizado: true };
      const created = await http().post('/api/v1/recuperadores').set('Authorization', `Bearer ${adminToken}`).send(payload);
      expect(created.status).toBe(201);
      recuperadorId = created.body.id_recuperador;

      const duplicated = await http().post('/api/v1/recuperadores').set('Authorization', `Bearer ${adminToken}`).send(payload);
      expect(duplicated.status).toBe(409);
    });

    it('no permite a un operario eliminar ECAs ni crear materiales (403)', async () => {
      await http().delete(`/api/v1/ecas/${ecaId}`).set('Authorization', `Bearer ${operarioToken}`).expect(403);
      await http()
        .post('/api/v1/materiales')
        .set('Authorization', `Bearer ${operarioToken}`)
        .send({ codigo: 999999, nomMaterial: 'No debe crearse' })
        .expect(403);
    });

    it('rechaza propiedades no permitidas (whitelist) con 400', async () => {
      await http()
        .post('/api/v1/recuperadores')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: 'A', apellido: 'B', cedula: '12345678', id_eca: ecaId, bancarizado: false, extra: 1 })
        .expect(400);
    });
  });

  describe('Crear reporte', () => {
    it('busca el recuperador por cédula con su ECA y bancarizado', async () => {
      const res = await http()
        .get(`/api/v1/recuperadores/cedula/${uniqueCedula}`)
        .set('Authorization', `Bearer ${operarioToken}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.objectContaining({
          cedula: uniqueCedula,
          bancarizado: true,
          id_eca: ecaId,
          eca: expect.objectContaining({ id_eca: ecaId }),
        }),
      );
    });

    it('responde 404 si la cédula no existe', async () => {
      await http().get('/api/v1/recuperadores/cedula/99999999999').set('Authorization', `Bearer ${operarioToken}`).expect(404);
    });

    it('crea un reporte resolviendo la ECA por cédula y asignando consecutivo', async () => {
      const materiales = await http().get('/api/v1/materiales').set('Authorization', `Bearer ${operarioToken}`);
      const idMat: number = (materiales.body.data ?? materiales.body)[0].id_mat;

      const first = await http()
        .post('/api/v1/reportes')
        .set('Authorization', `Bearer ${operarioToken}`)
        .send({ id_mat: idMat, cantidad: 10.5, valor: 5000, cedula_recuperador: uniqueCedula });
      expect(first.status).toBe(201);
      expect(first.body).toEqual(expect.objectContaining({ id_eca: ecaId, cantidad: 10.5, valor: 5000 }));

      const second = await http()
        .post('/api/v1/reportes')
        .set('Authorization', `Bearer ${operarioToken}`)
        .send({ id_mat: idMat, cantidad: 1, valor: 100, id_eca: ecaId });
      expect(second.status).toBe(201);
      expect(second.body.consecutivo).toBeGreaterThan(first.body.consecutivo);

      const detail = await http()
        .get(`/api/v1/reportes/${first.body.consecutivo}`)
        .set('Authorization', `Bearer ${operarioToken}`);
      expect(detail.status).toBe(200);
      expect(detail.body.id_user).toBe(first.body.id_user);
    });

    it.each([
      ['cantidad 0', { cantidad: 0, valor: 100 }],
      ['valor negativo', { cantidad: 1, valor: -5 }],
    ])('rechaza %s', async (_name, extra) => {
      const res = await http()
        .post('/api/v1/reportes')
        .set('Authorization', `Bearer ${operarioToken}`)
        .send({ id_mat: 1, id_eca: ecaId, ...extra });
      expect([400, 422]).toContain(res.status);
    });

    it('rechaza una ECA inexistente', async () => {
      const res = await http()
        .post('/api/v1/reportes')
        .set('Authorization', `Bearer ${operarioToken}`)
        .send({ id_mat: 1, cantidad: 1, valor: 100, id_eca: 2147483000 });
      expect([404, 422]).toContain(res.status);
    });

    it('lista reportes paginados y entrega el resumen', async () => {
      const list = await http().get('/api/v1/reportes?page=1&limit=10').set('Authorization', `Bearer ${operarioToken}`);
      expect(list.status).toBe(200);
      expect(list.body.data.length).toBeGreaterThan(0);

      const resumen = await http().get('/api/v1/reportes/resumen').set('Authorization', `Bearer ${operarioToken}`);
      expect(resumen.status).toBe(200);
      expect(resumen.body.total_reportes).toBeGreaterThan(0);
    });
  });
});
