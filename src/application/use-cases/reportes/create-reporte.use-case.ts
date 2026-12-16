import { Reporte } from '../../../domain/entities/reporte.entity';
import {
  EcaInactivaError,
  EcaNotFoundError,
  MaterialNotFoundError,
  RecuperadorNotFoundError,
  ReporteInvalidoError,
} from '../../../domain/errors';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { ReporteRepository } from '../../../domain/repositories/reporte.repository';
import { Cedula } from '../../../domain/value-objects';
import { isValidISODate, todayISO } from '../../../shared/utils/date.util';
import { CreateReporteInput, ReporteOutput } from '../../dtos/reporte.dto';
import { toReporteOutput } from '../../mappers/reporte.mapper';

export class CreateReporteUseCase {
  constructor(
    private readonly reportes: ReporteRepository,
    private readonly materiales: MaterialRepository,
    private readonly ecas: EcaRepository,
    private readonly recuperadores: RecuperadorRepository,
  ) {}

  async execute(input: CreateReporteInput): Promise<ReporteOutput> {
    if (input.cedula_recuperador === undefined && input.id_eca === undefined) {
      throw new ReporteInvalidoError('Debe enviar cedula_recuperador o id_eca');
    }

    const hoy = todayISO();
    const fechaVenta = input.FechaVenta ?? hoy;
    if (!isValidISODate(fechaVenta)) {
      throw new ReporteInvalidoError('FechaVenta debe tener formato YYYY-MM-DD válido');
    }
    if (fechaVenta > hoy) {
      throw new ReporteInvalidoError('FechaVenta no puede ser futura');
    }

    const material = await this.materiales.findById(input.id_mat);
    if (!material) throw new MaterialNotFoundError(input.id_mat);

    const { idEca, idRecuperador } = await this.resolveEca(input);

    const reporte = Reporte.create({
      idMat: input.id_mat,
      cantidad: input.cantidad,
      valor: input.valor,
      idUser: input.id_user,
      idEca,
      idRecuperador,
      fechaRegistro: hoy,
      fechaVenta,
    });

    return toReporteOutput(await this.reportes.save(reporte));
  }

  private async resolveEca(
    input: CreateReporteInput,
  ): Promise<{ idEca: number; idRecuperador: number | null }> {
    if (input.cedula_recuperador !== undefined) {
      const cedula = Cedula.create(input.cedula_recuperador).value;
      const recuperador = await this.recuperadores.findActiveByCedula(cedula);
      if (!recuperador) throw new RecuperadorNotFoundError(`cédula ${cedula}`);
      if (input.id_eca !== undefined && input.id_eca !== recuperador.idEca) {
        throw new ReporteInvalidoError('id_eca no corresponde a la ECA asignada al recuperador');
      }
      await this.assertEcaActiva(recuperador.idEca);
      return { idEca: recuperador.idEca, idRecuperador: recuperador.id ?? null };
    }

    const idEca = input.id_eca as number;
    await this.assertEcaActiva(idEca);
    return { idEca, idRecuperador: null };
  }

  private async assertEcaActiva(idEca: number): Promise<void> {
    const eca = await this.ecas.findById(idEca);
    if (!eca) throw new EcaNotFoundError(idEca);
    if (!eca.isActive()) throw new EcaInactivaError(idEca);
  }
}
