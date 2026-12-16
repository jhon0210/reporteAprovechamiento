import { Eca } from '../../../src/domain/entities/eca.entity';
import { ESTADO } from '../../../src/domain/entities/estado';
import { Material } from '../../../src/domain/entities/material.entity';
import { Recuperador } from '../../../src/domain/entities/recuperador.entity';
import { Usuario } from '../../../src/domain/entities/usuario.entity';
import { EcaRepository } from '../../../src/domain/repositories/eca.repository';
import { MaterialRepository } from '../../../src/domain/repositories/material.repository';
import { RecuperadorRepository } from '../../../src/domain/repositories/recuperador.repository';
import { RefreshTokenRepository } from '../../../src/domain/repositories/refresh-token.repository';
import { ReporteRepository } from '../../../src/domain/repositories/reporte.repository';
import { UsuarioRepository } from '../../../src/domain/repositories/usuario.repository';

export type Mocked<T> = { [K in keyof T]: jest.Mock };

const mockRepo = <T>(methods: Array<keyof T>): Mocked<T> =>
  Object.fromEntries(methods.map((m) => [m, jest.fn()])) as Mocked<T>;

export const mockEcaRepo = (): Mocked<EcaRepository> => mockRepo<EcaRepository>(['findById', 'findAll', 'save']);
export const mockMaterialRepo = (): Mocked<MaterialRepository> =>
  mockRepo<MaterialRepository>(['findById', 'findByCodigo', 'findAll', 'save']);
export const mockRecuperadorRepo = (): Mocked<RecuperadorRepository> =>
  mockRepo<RecuperadorRepository>(['findById', 'findActiveByCedula', 'findAll', 'save']);
export const mockReporteRepo = (): Mocked<ReporteRepository> =>
  mockRepo<ReporteRepository>(['save', 'findByConsecutivo', 'findAll', 'summarize']);
export const mockUsuarioRepo = (): Mocked<UsuarioRepository> =>
  mockRepo<UsuarioRepository>(['findById', 'findByUsuario', 'findByCedula', 'findAll', 'save']);
export const mockRefreshRepo = (): Mocked<RefreshTokenRepository> =>
  mockRepo<RefreshTokenRepository>(['save', 'findByJti', 'revoke']);

export const makeEca = (overrides: Partial<Eca> = {}): Eca =>
  new Eca({
    id: 1,
    nomEca: 'ECA Centro',
    direccion: 'Cra 50 # 40-10',
    comuna: 'La Candelaria',
    estado: ESTADO.ACTIVO,
    categoria: 'Clasificación',
    ruta: 'Ruta 1',
    macroruta: 'Macroruta Centro',
    ...overrides,
  });

export const makeMaterial = (): Material => new Material({ id: 1, codigo: 101, nomMaterial: 'Cartón' });

export const makeRecuperador = (overrides: Partial<Recuperador> = {}): Recuperador =>
  new Recuperador({
    id: 7,
    nombre: 'Carlos',
    apellido: 'Pérez',
    cedula: '1020304050',
    idEca: 1,
    bancarizado: true,
    estado: ESTADO.ACTIVO,
    eca: makeEca(),
    ...overrides,
  });

export const makeUsuario = (overrides: Partial<Usuario> = {}): Usuario =>
  new Usuario({
    id: 2,
    nomUser: 'Oscar',
    apeUser: 'Operario',
    usuario: 'operario1',
    claveHash: 'hash-secreto',
    cedula: '1000000002',
    idPerfil: 2,
    idCargo: 1,
    perfil: { id: 2, nombre: 'Operario' },
    cargo: { id: 1, nombre: 'Operario de bodega', estado: 'ACTIVO' },
    ...overrides,
  });
