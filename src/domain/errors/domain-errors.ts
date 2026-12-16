import {
  BadRequestDomainError,
  ConflictDomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  UnauthorizedDomainError,
  UnprocessableDomainError,
} from './domain.error';

export class InvalidValueError extends BadRequestDomainError {
  constructor(message: string) {
    super(message);
  }
}

export class RecuperadorNotFoundError extends NotFoundDomainError {
  constructor(criterio: string) {
    super(`Recuperador no encontrado (${criterio})`);
  }
}

export class EcaNotFoundError extends NotFoundDomainError {
  constructor(id: number) {
    super(`ECA ${id} no encontrada`);
  }
}

export class MaterialNotFoundError extends NotFoundDomainError {
  constructor(id: number) {
    super(`Material ${id} no encontrado`);
  }
}

export class UsuarioNotFoundError extends NotFoundDomainError {
  constructor(criterio: string) {
    super(`Usuario no encontrado (${criterio})`);
  }
}

export class ReporteNotFoundError extends NotFoundDomainError {
  constructor(consecutivo: number) {
    super(`Reporte ${consecutivo} no encontrado`);
  }
}

export class CedulaDuplicadaError extends ConflictDomainError {
  constructor(cedula: string) {
    super(`Ya existe un registro activo con la cédula ${cedula}`);
  }
}

export class CodigoMaterialDuplicadoError extends ConflictDomainError {
  constructor(codigo: number) {
    super(`Ya existe un material con el código ${codigo}`);
  }
}

export class UsuarioDuplicadoError extends ConflictDomainError {
  constructor(usuario: string) {
    super(`El nombre de usuario "${usuario}" ya está en uso`);
  }
}

export class ReporteInvalidoError extends UnprocessableDomainError {
  constructor(message: string) {
    super(message);
  }
}

export class EcaInactivaError extends UnprocessableDomainError {
  constructor(id: number) {
    super(`La ECA ${id} está inactiva`);
  }
}

export class InvalidCredentialsError extends UnauthorizedDomainError {
  constructor() {
    super('Usuario o clave incorrectos');
  }
}

export class InvalidRefreshTokenError extends UnauthorizedDomainError {
  constructor() {
    super('Refresh token inválido, expirado o revocado');
  }
}

export class AccesoDenegadoError extends ForbiddenDomainError {
  constructor() {
    super('No tienes permisos para realizar esta acción');
  }
}
