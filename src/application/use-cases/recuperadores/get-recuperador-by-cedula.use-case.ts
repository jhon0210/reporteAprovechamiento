import { RecuperadorNotFoundError } from '../../../domain/errors';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { Cedula } from '../../../domain/value-objects';
import { RecuperadorOutput } from '../../dtos/recuperador.dto';
import { toRecuperadorOutput } from '../../mappers/recuperador.mapper';

export class GetRecuperadorByCedulaUseCase {
  constructor(private readonly recuperadores: RecuperadorRepository) {}

  async execute(cedula: string): Promise<RecuperadorOutput> {
    const valid = Cedula.create(cedula);
    const recuperador = await this.recuperadores.findActiveByCedula(valid.value);
    if (!recuperador) throw new RecuperadorNotFoundError(`cédula ${valid.value}`);
    return toRecuperadorOutput(recuperador);
  }
}
