import { EcaNotFoundError } from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { applyDefined } from '../../../shared/utils/apply-defined.util';
import { EcaOutput, UpdateEcaInput } from '../../dtos/eca.dto';
import { toEcaOutput } from '../../mappers/eca.mapper';

export class UpdateEcaUseCase {
  constructor(private readonly ecas: EcaRepository) {}

  async execute(id: number, input: UpdateEcaInput): Promise<EcaOutput> {
    const eca = await this.ecas.findById(id);
    if (!eca) throw new EcaNotFoundError(id);
    applyDefined(eca, input);
    return toEcaOutput(await this.ecas.save(eca));
  }
}
