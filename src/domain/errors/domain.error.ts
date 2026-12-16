/** Clase base de todos los errores de negocio. Cada familia se mapea a un código HTTP en la capa de presentación. */
export abstract class DomainError extends Error {
  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** 400: valor mal formado. */
export abstract class BadRequestDomainError extends DomainError {}
/** 401: credenciales o token inválidos. */
export abstract class UnauthorizedDomainError extends DomainError {}
/** 403: acción no permitida. */
export abstract class ForbiddenDomainError extends DomainError {}
/** 404: recurso inexistente. */
export abstract class NotFoundDomainError extends DomainError {}
/** 409: conflicto con el estado actual (duplicados). */
export abstract class ConflictDomainError extends DomainError {}
/** 422: regla de negocio incumplida. */
export abstract class UnprocessableDomainError extends DomainError {}
