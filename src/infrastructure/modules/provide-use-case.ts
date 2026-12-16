import { InjectionToken, Provider } from '@nestjs/common';

type UseCaseClass<T> = new (...args: never[]) => T;

/**
 * Registra un caso de uso (clase sin decoradores de Nest) inyectándole sus puertos por token.
 * Mantiene la capa de aplicación libre de dependencias del framework.
 */
export function provideUseCase<T>(useCase: UseCaseClass<T>, deps: InjectionToken[]): Provider {
  return {
    provide: useCase,
    useFactory: (...args: unknown[]): T => new (useCase as new (...a: unknown[]) => T)(...args),
    inject: deps,
  };
}
