import { RecuperadorNotFoundError } from '../../../domain/errors';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';

/** Eliminación lógica: el recuperador pasa a INACTIVO y libera su cédula. */
export class DeleteRecuperadorUseCase {
  constructor(private readonly recuperadores: RecuperadorRepository) {}

  async execute(id: number): Promise<void> {
    const recuperador = await this.recuperadores.findById(id);
    if (!recuperador) throw new RecuperadorNotFoundError(`id ${id}`);
    recuperador.deactivate();
    await this.recuperadores.save(recuperador);
  }
}
