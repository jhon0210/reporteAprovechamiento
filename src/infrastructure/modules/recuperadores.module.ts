import { Module } from '@nestjs/common';
import { CreateRecuperadorUseCase } from '../../application/use-cases/recuperadores/create-recuperador.use-case';
import { DeleteRecuperadorUseCase } from '../../application/use-cases/recuperadores/delete-recuperador.use-case';
import { GetRecuperadorByCedulaUseCase } from '../../application/use-cases/recuperadores/get-recuperador-by-cedula.use-case';
import { GetRecuperadorUseCase } from '../../application/use-cases/recuperadores/get-recuperador.use-case';
import { ListRecuperadoresUseCase } from '../../application/use-cases/recuperadores/list-recuperadores.use-case';
import { UpdateRecuperadorUseCase } from '../../application/use-cases/recuperadores/update-recuperador.use-case';
import { RecuperadoresController } from '../../presentation/controllers/recuperadores.controller';
import { ECA_REPOSITORY, RECUPERADOR_REPOSITORY } from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';

@Module({
  imports: [PersistenceModule],
  controllers: [RecuperadoresController],
  providers: [
    provideUseCase(ListRecuperadoresUseCase, [RECUPERADOR_REPOSITORY]),
    provideUseCase(GetRecuperadorUseCase, [RECUPERADOR_REPOSITORY]),
    provideUseCase(GetRecuperadorByCedulaUseCase, [RECUPERADOR_REPOSITORY]),
    provideUseCase(CreateRecuperadorUseCase, [RECUPERADOR_REPOSITORY, ECA_REPOSITORY]),
    provideUseCase(UpdateRecuperadorUseCase, [RECUPERADOR_REPOSITORY, ECA_REPOSITORY]),
    provideUseCase(DeleteRecuperadorUseCase, [RECUPERADOR_REPOSITORY]),
  ],
})
export class RecuperadoresModule {}
