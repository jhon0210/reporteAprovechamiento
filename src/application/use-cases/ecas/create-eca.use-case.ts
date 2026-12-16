import { Eca } from '../../../domain/entities/eca.entity';
import { ESTADO } from '../../../domain/entities/estado';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { CreateEcaInput, EcaOutput } from '../../dtos/eca.dto';
import { toEcaOutput } from '../../mappers/eca.mapper';

export class CreateEcaUseCase {
  constructor(private readonly ecas: EcaRepository) {}

  async execute(input: CreateEcaInput): Promise<EcaOutput> {
    const saved = await this.ecas.save(new Eca({ ...input, estado: input.estado ?? ESTADO.ACTIVO }));
    return toEcaOutput(saved);
  }
}
