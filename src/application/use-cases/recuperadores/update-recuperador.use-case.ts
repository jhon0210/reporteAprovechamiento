import {
  CedulaDuplicadaError,
  EcaInactivaError,
  EcaNotFoundError,
  RecuperadorNotFoundError,
} from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { Cedula } from '../../../domain/value-objects';
import { RecuperadorOutput, UpdateRecuperadorInput } from '../../dtos/recuperador.dto';
import { toRecuperadorOutput } from '../../mappers/recuperador.mapper';

export class UpdateRecuperadorUseCase {
  constructor(
    private readonly recuperadores: RecuperadorRepository,
    private readonly ecas: EcaRepository,
  ) {}

  async execute(id: number, input: UpdateRecuperadorInput): Promise<RecuperadorOutput> {
    const recuperador = await this.recuperadores.findById(id);
    if (!recuperador) throw new RecuperadorNotFoundError(`id ${id}`);

    if (input.cedula !== undefined) {
      const cedula = Cedula.create(input.cedula).value;
      if (cedula !== recuperador.cedula) {
        const other = await this.recuperadores.findActiveByCedula(cedula);
        if (other && other.id !== id) throw new CedulaDuplicadaError(cedula);
        recuperador.cedula = cedula;
      }
    }
    if (input.id_eca !== undefined && input.id_eca !== recuperador.idEca) {
      const eca = await this.ecas.findById(input.id_eca);
      if (!eca) throw new EcaNotFoundError(input.id_eca);
      if (!eca.isActive()) throw new EcaInactivaError(input.id_eca);
      recuperador.idEca = input.id_eca;
    }
    if (input.nombre !== undefined) recuperador.nombre = input.nombre;
    if (input.apellido !== undefined) recuperador.apellido = input.apellido;
    if (input.bancarizado !== undefined) recuperador.bancarizado = input.bancarizado;

    return toRecuperadorOutput(await this.recuperadores.save(recuperador));
  }
}
