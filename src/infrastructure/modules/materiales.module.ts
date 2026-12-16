import { Module } from '@nestjs/common';
import { CreateMaterialUseCase } from '../../application/use-cases/materiales/create-material.use-case';
import { GetMaterialUseCase } from '../../application/use-cases/materiales/get-material.use-case';
import { ListMaterialesUseCase } from '../../application/use-cases/materiales/list-materiales.use-case';
import { UpdateMaterialUseCase } from '../../application/use-cases/materiales/update-material.use-case';
import { MaterialesController } from '../../presentation/controllers/materiales.controller';
import { MATERIAL_REPOSITORY } from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';

@Module({
  imports: [PersistenceModule],
  controllers: [MaterialesController],
  providers: [
    provideUseCase(ListMaterialesUseCase, [MATERIAL_REPOSITORY]),
    provideUseCase(GetMaterialUseCase, [MATERIAL_REPOSITORY]),
    provideUseCase(CreateMaterialUseCase, [MATERIAL_REPOSITORY]),
    provideUseCase(UpdateMaterialUseCase, [MATERIAL_REPOSITORY]),
  ],
})
export class MaterialesModule {}
