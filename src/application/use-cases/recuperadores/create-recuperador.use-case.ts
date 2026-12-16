import { ESTADO } from '../../../domain/entities/estado';
import { Recuperador } from '../../../domain/entities/recuperador.entity';
import { CedulaDuplicadaError, EcaInactivaError, EcaNotFoundError } from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { CreateRecuperadorInput, RecuperadorOutput } from '../../dtos/recuperador.dto';
import { toRecuperadorOutput } from '../../mappers/recuperador.mapper';

export class CreateRecuperadorUseCase {
  constructor(
    private readonly recuperadores: RecuperadorRepository,
    private readonly ecas: EcaRepository,
  ) {}

  async execute(input: CreateRecuperadorInput): Promise<RecuperadorOutput> {
    const recuperador = Recuperador.create({
      nombre: input.nombre,
      apellido: input.apellido,
      cedula: input.cedula,
      idEca: input.id_eca,
      bancarizado: input.bancarizado,
      estado: ESTADO.ACTIVO,
    });

    const eca = await this.ecas.findById(input.id_eca);
    if (!eca) throw new EcaNotFoundError(input.id_eca);
    if (!eca.isActive()) throw new EcaInactivaError(input.id_eca);

    if (await this.recuperadores.findActiveByCedula(recuperador.cedula)) {
      throw new CedulaDuplicadaError(recuperador.cedula);
    }

    return toRecuperadorOutput(await this.recuperadores.save(recuperador));
  }
}
