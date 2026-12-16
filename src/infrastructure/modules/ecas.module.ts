import { Module } from '@nestjs/common';
import { CreateEcaUseCase } from '../../application/use-cases/ecas/create-eca.use-case';
import { DeleteEcaUseCase } from '../../application/use-cases/ecas/delete-eca.use-case';
import { GetEcaUseCase } from '../../application/use-cases/ecas/get-eca.use-case';
import { ListEcasUseCase } from '../../application/use-cases/ecas/list-ecas.use-case';
import { UpdateEcaUseCase } from '../../application/use-cases/ecas/update-eca.use-case';
import { EcasController } from '../../presentation/controllers/ecas.controller';
import { ECA_REPOSITORY } from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';

@Module({
  imports: [PersistenceModule],
  controllers: [EcasController],
  providers: [
    provideUseCase(ListEcasUseCase, [ECA_REPOSITORY]),
    provideUseCase(GetEcaUseCase, [ECA_REPOSITORY]),
    provideUseCase(CreateEcaUseCase, [ECA_REPOSITORY]),
    provideUseCase(UpdateEcaUseCase, [ECA_REPOSITORY]),
    provideUseCase(DeleteEcaUseCase, [ECA_REPOSITORY]),
  ],
})
export class EcasModule {}
