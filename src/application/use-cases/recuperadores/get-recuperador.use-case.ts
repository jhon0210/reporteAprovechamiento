import { RecuperadorNotFoundError } from '../../../domain/errors';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { RecuperadorOutput } from '../../dtos/recuperador.dto';
import { toRecuperadorOutput } from '../../mappers/recuperador.mapper';

export class GetRecuperadorUseCase {
  constructor(private readonly recuperadores: RecuperadorRepository) {}

  async execute(id: number): Promise<RecuperadorOutput> {
    const recuperador = await this.recuperadores.findById(id);
    if (!recuperador) throw new RecuperadorNotFoundError(`id ${id}`);
    return toRecuperadorOutput(recuperador);
  }
}
