import { CreateReporteUseCase } from '../../src/application/use-cases/reportes/create-reporte.use-case';
import { Reporte } from '../../src/domain/entities/reporte.entity';
import { ESTADO } from '../../src/domain/entities/estado';
import {
  EcaInactivaError,
  EcaNotFoundError,
  InvalidValueError,
  MaterialNotFoundError,
  RecuperadorNotFoundError,
  ReporteInvalidoError,
} from '../../src/domain/errors';
import { todayISO } from '../../src/shared/utils/date.util';
import {
  makeEca,
  makeMaterial,
  makeRecuperador,
  mockEcaRepo,
  mockMaterialRepo,
  mockRecuperadorRepo,
  mockReporteRepo,
} from './helpers/factories';

describe('CreateReporteUseCase', () => {
  const reportes = mockReporteRepo();
  const materiales = mockMaterialRepo();
  const ecas = mockEcaRepo();
  const recuperadores = mockRecuperadorRepo();
  const useCase = new CreateReporteUseCase(reportes, materiales, ecas, recuperadores);

  const base = { id_mat: 1, cantidad: 120.5, valor: 60000, id_user: 2 };

  beforeEach(() => {
    jest.resetAllMocks();
    materiales.findById.mockResolvedValue(makeMaterial());
    ecas.findById.mockResolvedValue(makeEca());
    reportes.save.mockImplementation((r: Reporte) => Promise.resolve(new Reporte({ ...r, consecutivo: 15 })));
  });

  it('resuelve la ECA desde la cédula del recuperador y toma id_user del input', async () => {
    recuperadores.findActiveByCedula.mockResolvedValue(makeRecuperador({ idEca: 3 }));
    ecas.findById.mockResolvedValue(makeEca({ id: 3 }));

    const result = await useCase.execute({ ...base, cedula_recuperador: '1020304050' });

    expect(result).toMatchObject({
      consecutivo: 15,
      id_eca: 3,
      id_user: 2,
      id_recuperador: 7,
      FechaRegistro: todayISO(),
      FechaVenta: todayISO(),
    });
    const saved = reportes.save.mock.calls[0][0] as Reporte;
    expect(saved.consecutivo).toBeUndefined();
  });

  it('acepta id_eca directo si existe y está activa', async () => {
    const result = await useCase.execute({ ...base, id_eca: 1 });
    expect(result.id_eca).toBe(1);
    expect(result.id_recuperador).toBeNull();
    expect(recuperadores.findActiveByCedula).not.toHaveBeenCalled();
  });

  it('rechaza si no se envía cedula_recuperador ni id_eca', async () => {
    await expect(useCase.execute(base)).rejects.toBeInstanceOf(ReporteInvalidoError);
  });

  it('rechaza si id_eca no coincide con la ECA del recuperador', async () => {
    recuperadores.findActiveByCedula.mockResolvedValue(makeRecuperador({ idEca: 1 }));
    await expect(
      useCase.execute({ ...base, cedula_recuperador: '1020304050', id_eca: 2 }),
    ).rejects.toBeInstanceOf(ReporteInvalidoError);
    expect(reportes.save).not.toHaveBeenCalled();
  });

  it('falla si el recuperador no existe', async () => {
    recuperadores.findActiveByCedula.mockResolvedValue(null);
    await expect(
      useCase.execute({ ...base, cedula_recuperador: '1020304050' }),
    ).rejects.toBeInstanceOf(RecuperadorNotFoundError);
  });

  it('falla si la ECA directa no existe', async () => {
    ecas.findById.mockResolvedValue(null);
    await expect(useCase.execute({ ...base, id_eca: 99 })).rejects.toBeInstanceOf(EcaNotFoundError);
  });

  it('falla si la ECA está inactiva', async () => {
    ecas.findById.mockResolvedValue(makeEca({ estado: ESTADO.INACTIVO }));
    await expect(useCase.execute({ ...base, id_eca: 1 })).rejects.toBeInstanceOf(EcaInactivaError);
  });

  it('falla si el material no existe', async () => {
    materiales.findById.mockResolvedValue(null);
    await expect(useCase.execute({ ...base, id_eca: 1 })).rejects.toBeInstanceOf(MaterialNotFoundError);
  });

  it.each([0, -5])('rechaza cantidad %p', async (cantidad) => {
    await expect(useCase.execute({ ...base, cantidad, id_eca: 1 })).rejects.toBeInstanceOf(InvalidValueError);
  });

  it.each([0, -100, 10.5])('rechaza valor %p', async (valor) => {
    await expect(useCase.execute({ ...base, valor, id_eca: 1 })).rejects.toBeInstanceOf(InvalidValueError);
  });

  it('rechaza FechaVenta futura o inválida', async () => {
    await expect(useCase.execute({ ...base, id_eca: 1, FechaVenta: '2999-01-01' })).rejects.toBeInstanceOf(
      ReporteInvalidoError,
    );
    await expect(useCase.execute({ ...base, id_eca: 1, FechaVenta: '2026-02-31' })).rejects.toBeInstanceOf(
      ReporteInvalidoError,
    );
  });

  it('respeta una FechaVenta pasada', async () => {
    const result = await useCase.execute({ ...base, id_eca: 1, FechaVenta: '2026-01-10' });
    expect(result.FechaVenta).toBe('2026-01-10');
  });
});

