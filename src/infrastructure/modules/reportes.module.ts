import { Module } from '@nestjs/common';
import { CreateReporteUseCase } from '../../application/use-cases/reportes/create-reporte.use-case';
import { GetReporteUseCase } from '../../application/use-cases/reportes/get-reporte.use-case';
import { GetResumenReportesUseCase } from '../../application/use-cases/reportes/get-resumen-reportes.use-case';
import { ListReportesUseCase } from '../../application/use-cases/reportes/list-reportes.use-case';
import { ReportesController } from '../../presentation/controllers/reportes.controller';
import {
  ECA_REPOSITORY,
  MATERIAL_REPOSITORY,
  RECUPERADOR_REPOSITORY,
  REPORTE_REPOSITORY,
} from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';

@Module({
  imports: [PersistenceModule],
  controllers: [ReportesController],
  providers: [
    provideUseCase(CreateReporteUseCase, [
      REPORTE_REPOSITORY,
      MATERIAL_REPOSITORY,
      ECA_REPOSITORY,
      RECUPERADOR_REPOSITORY,
    ]),
    provideUseCase(ListReportesUseCase, [REPORTE_REPOSITORY]),
    provideUseCase(GetReporteUseCase, [REPORTE_REPOSITORY]),
    provideUseCase(GetResumenReportesUseCase, [REPORTE_REPOSITORY]),
  ],
})
export class ReportesModule {}
