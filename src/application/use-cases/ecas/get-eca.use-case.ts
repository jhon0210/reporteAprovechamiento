import { EcaNotFoundError } from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { EcaOutput } from '../../dtos/eca.dto';
import { toEcaOutput } from '../../mappers/eca.mapper';

export class GetEcaUseCase {
  constructor(private readonly ecas: EcaRepository) {}

  async execute(id: number): Promise<EcaOutput> {
    const eca = await this.ecas.findById(id);
    if (!eca) throw new EcaNotFoundError(id);
    return toEcaOutput(eca);
  }
}
