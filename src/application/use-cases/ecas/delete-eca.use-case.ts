import { EcaNotFoundError } from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';

/** Eliminación lógica: la ECA pasa a estado INACTIVO. */
export class DeleteEcaUseCase {
  constructor(private readonly ecas: EcaRepository) {}

  async execute(id: number): Promise<void> {
    const eca = await this.ecas.findById(id);
    if (!eca) throw new EcaNotFoundError(id);
    eca.deactivate();
    await this.ecas.save(eca);
  }
}
