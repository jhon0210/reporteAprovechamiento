import { AuthenticatedUser } from '../../src/application/dtos/auth.dto';
import { CreateUsuarioUseCase } from '../../src/application/use-cases/usuarios/create-usuario.use-case';
import { GetReporteUseCase } from '../../src/application/use-cases/reportes/get-reporte.use-case';
import { GetResumenReportesUseCase } from '../../src/application/use-cases/reportes/get-resumen-reportes.use-case';
import { ListReportesUseCase } from '../../src/application/use-cases/reportes/list-reportes.use-case';
import { Reporte } from '../../src/domain/entities/reporte.entity';
import { Usuario } from '../../src/domain/entities/usuario.entity';
import {
  CedulaDuplicadaError,
  ReporteInvalidoError,
  ReporteNotFoundError,
  UsuarioDuplicadoError,
} from '../../src/domain/errors';
import { makeUsuario, mockReporteRepo, mockUsuarioRepo } from './helpers/factories';

const operario: AuthenticatedUser = { id: 2, usuario: 'operario1', perfil: 'Operario' };
const admin: AuthenticatedUser = { id: 1, usuario: 'admin1', perfil: 'Administrador' };

const reporte = (idUser: number): Reporte =>
  new Reporte({
    consecutivo: 3,
    idMat: 1,
    cantidad: 10,
    valor: 5000,
    idUser,
    idEca: 1,
    idRecuperador: null,
    fechaRegistro: '2026-12-01',
    fechaVenta: '2026-12-01',
  });

describe('Consulta de reportes', () => {
  const reportes = mockReporteRepo();
  beforeEach(() => jest.resetAllMocks());

  it('el operario solo lista sus reportes', async () => {
    reportes.findAll.mockResolvedValue({ items: [reporte(2)], total: 1 });
    const result = await new ListReportesUseCase(reportes).execute({ page: 1, limit: 20, requester: operario });
    expect(reportes.findAll).toHaveBeenCalledWith(expect.objectContaining({ idUser: 2 }), { page: 1, limit: 20 });
    expect(result.meta).toEqual({ total: 1, page: 1, limit: 20, totalPages: 1 });
  });

  it('el administrador lista todos (sin filtro de usuario) y aplica filtros', async () => {
    reportes.findAll.mockResolvedValue({ items: [], total: 0 });
    await new ListReportesUseCase(reportes).execute({
      page: 2,
      limit: 5,
      id_mat: 1,
      desde: '2026-12-01',
      hasta: '2026-12-31',
      requester: admin,
    });
    expect(reportes.findAll).toHaveBeenCalledWith(
      { idMat: 1, idEca: undefined, desde: '2026-12-01', hasta: '2026-12-31', idUser: undefined },
      { page: 2, limit: 5 },
    );
  });

  it('rechaza un rango de fechas invertido', async () => {
    await expect(
      new ListReportesUseCase(reportes).execute({
        page: 1,
        limit: 20,
        desde: '2026-12-31',
        hasta: '2026-12-01',
        requester: admin,
      }),
    ).rejects.toBeInstanceOf(ReporteInvalidoError);
  });

  it('un operario no puede ver el detalle de un reporte ajeno', async () => {
    reportes.findByConsecutivo.mockResolvedValue(reporte(99));
    await expect(new GetReporteUseCase(reportes).execute(3, operario)).rejects.toBeInstanceOf(
      ReporteNotFoundError,
    );
    await expect(new GetReporteUseCase(reportes).execute(3, admin)).resolves.toMatchObject({ consecutivo: 3 });
  });

  it('el resumen entrega totales con el alcance del solicitante', async () => {
    reportes.summarize.mockResolvedValue({ totalCantidad: 350.75, totalValor: 175000, totalReportes: 4 });
    const result = await new GetResumenReportesUseCase(reportes).execute({
      desde: '2026-12-01',
      requester: operario,
    });
    expect(reportes.summarize).toHaveBeenCalledWith(expect.objectContaining({ idUser: 2 }));
    expect(result).toEqual({
      total_cantidad: 350.75,
      total_valor: 175000,
      total_reportes: 4,
      desde: '2026-12-01',
      hasta: null,
    });
  });
});

describe('CreateUsuarioUseCase', () => {
  const usuarios = mockUsuarioRepo();
  const hasher = { hash: jest.fn(), compare: jest.fn() };
  const useCase = new CreateUsuarioUseCase(usuarios, hasher);
  const input = {
    nomUser: 'Laura',
    apeUser: 'Gómez',
    usuario: 'lgomez',
    clave: 'Clave1234*',
    cedula: '1098765432',
    id_perfil: 2,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    usuarios.findByUsuario.mockResolvedValue(null);
    usuarios.findByCedula.mockResolvedValue(null);
    hasher.hash.mockResolvedValue('$2b$10$hash');
    usuarios.save.mockImplementation((u: Usuario) => Promise.resolve(new Usuario({ ...u, id: 5 })));
  });

  it('hashea la clave y nunca la devuelve', async () => {
    const result = await useCase.execute(input);
    expect((usuarios.save.mock.calls[0][0] as Usuario).claveHash).toBe('$2b$10$hash');
    expect(result).not.toHaveProperty('clave');
    expect(JSON.stringify(result)).not.toMatch(/Clave1234|\$2b\$/);
  });

  it('rechaza usuario y cédula duplicados', async () => {
    usuarios.findByUsuario.mockResolvedValue(makeUsuario());
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(UsuarioDuplicadoError);
    usuarios.findByUsuario.mockResolvedValue(null);
    usuarios.findByCedula.mockResolvedValue(makeUsuario());
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(CedulaDuplicadaError);
  });
});
