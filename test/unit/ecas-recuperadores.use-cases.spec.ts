import { CreateEcaUseCase } from '../../src/application/use-cases/ecas/create-eca.use-case';
import { DeleteEcaUseCase } from '../../src/application/use-cases/ecas/delete-eca.use-case';
import { CreateRecuperadorUseCase } from '../../src/application/use-cases/recuperadores/create-recuperador.use-case';
import { DeleteRecuperadorUseCase } from '../../src/application/use-cases/recuperadores/delete-recuperador.use-case';
import { GetRecuperadorByCedulaUseCase } from '../../src/application/use-cases/recuperadores/get-recuperador-by-cedula.use-case';
import { Eca } from '../../src/domain/entities/eca.entity';
import { ESTADO } from '../../src/domain/entities/estado';
import { Recuperador } from '../../src/domain/entities/recuperador.entity';
import {
  CedulaDuplicadaError,
  EcaInactivaError,
  EcaNotFoundError,
  InvalidValueError,
  RecuperadorNotFoundError,
} from '../../src/domain/errors';
import { makeEca, makeRecuperador, mockEcaRepo, mockRecuperadorRepo } from './helpers/factories';

describe('ECAs', () => {
  const ecas = mockEcaRepo();
  beforeEach(() => jest.resetAllMocks());

  it('CreateEcaUseCase crea con ruta y macroruta y estado ACTIVO por defecto', async () => {
    ecas.save.mockImplementation((e: Eca) => Promise.resolve(new Eca({ ...e, id: 10 })));
    const result = await new CreateEcaUseCase(ecas).execute({
      nomEca: 'ECA Nueva',
      direccion: 'Cll 1 # 2-3',
      comuna: 'Comuna 1',
      categoria: 'Acopio',
      ruta: 'Ruta 9',
      macroruta: 'Macroruta Sur',
    });
    expect(result).toMatchObject({ id_eca: 10, ruta: 'Ruta 9', macroruta: 'Macroruta Sur', estado: 'ACTIVO' });
  });

  it('DeleteEcaUseCase hace eliminación lógica', async () => {
    ecas.findById.mockResolvedValue(makeEca());
    ecas.save.mockImplementation((e: Eca) => Promise.resolve(e));
    await new DeleteEcaUseCase(ecas).execute(1);
    expect((ecas.save.mock.calls[0][0] as Eca).estado).toBe(ESTADO.INACTIVO);
  });

  it('DeleteEcaUseCase falla si no existe', async () => {
    ecas.findById.mockResolvedValue(null);
    await expect(new DeleteEcaUseCase(ecas).execute(5)).rejects.toBeInstanceOf(EcaNotFoundError);
  });
});

describe('Recuperadores', () => {
  const recuperadores = mockRecuperadorRepo();
  const ecas = mockEcaRepo();
  const input = { nombre: 'María', apellido: 'Londoño', cedula: '43123456', id_eca: 1, bancarizado: false };

  beforeEach(() => {
    jest.resetAllMocks();
    ecas.findById.mockResolvedValue(makeEca());
    recuperadores.findActiveByCedula.mockResolvedValue(null);
    recuperadores.save.mockImplementation((r: Recuperador) =>
      Promise.resolve(new Recuperador({ ...r, id: 20, eca: makeEca() })),
    );
  });

  describe('CreateRecuperadorUseCase', () => {
    const build = () => new CreateRecuperadorUseCase(recuperadores, ecas);

    it('crea el recuperador con su ECA y bancarizado', async () => {
      const result = await build().execute(input);
      expect(result).toMatchObject({
        id_recuperador: 20,
        cedula: '43123456',
        bancarizado: false,
        id_eca: 1,
        nomEca: 'ECA Centro',
        estado: 'ACTIVO',
      });
    });

    it('rechaza cédula duplicada entre activos', async () => {
      recuperadores.findActiveByCedula.mockResolvedValue(makeRecuperador());
      await expect(build().execute(input)).rejects.toBeInstanceOf(CedulaDuplicadaError);
      expect(recuperadores.save).not.toHaveBeenCalled();
    });

    it('rechaza una ECA inexistente o inactiva', async () => {
      ecas.findById.mockResolvedValueOnce(null);
      await expect(build().execute(input)).rejects.toBeInstanceOf(EcaNotFoundError);
      ecas.findById.mockResolvedValueOnce(makeEca({ estado: ESTADO.INACTIVO }));
      await expect(build().execute(input)).rejects.toBeInstanceOf(EcaInactivaError);
    });

    it('rechaza una cédula mal formada', async () => {
      await expect(build().execute({ ...input, cedula: '12ab' })).rejects.toBeInstanceOf(InvalidValueError);
    });
  });

  describe('GetRecuperadorByCedulaUseCase', () => {
    const build = () => new GetRecuperadorByCedulaUseCase(recuperadores);

    it('retorna el recuperador con su ECA y bancarizado', async () => {
      recuperadores.findActiveByCedula.mockResolvedValue(makeRecuperador());
      const result = await build().execute('1020304050');
      expect(result).toMatchObject({ cedula: '1020304050', bancarizado: true, nomEca: 'ECA Centro' });
      expect(result.eca).toMatchObject({ id_eca: 1, ruta: 'Ruta 1', macroruta: 'Macroruta Centro' });
    });

    it('lanza RecuperadorNotFoundError si no existe', async () => {
      await expect(build().execute('999999')).rejects.toBeInstanceOf(RecuperadorNotFoundError);
    });
  });

  it('DeleteRecuperadorUseCase inactiva (libera la cédula)', async () => {
    recuperadores.findById.mockResolvedValue(makeRecuperador());
    await new DeleteRecuperadorUseCase(recuperadores).execute(7);
    expect((recuperadores.save.mock.calls[0][0] as Recuperador).estado).toBe(ESTADO.INACTIVO);
  });
});
