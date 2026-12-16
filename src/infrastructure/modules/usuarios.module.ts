import { Module } from '@nestjs/common';
import { CreateUsuarioUseCase } from '../../application/use-cases/usuarios/create-usuario.use-case';
import { GetUsuarioByCedulaUseCase } from '../../application/use-cases/usuarios/get-usuario-by-cedula.use-case';
import { GetUsuarioUseCase } from '../../application/use-cases/usuarios/get-usuario.use-case';
import { ListUsuariosUseCase } from '../../application/use-cases/usuarios/list-usuarios.use-case';
import { UpdateUsuarioUseCase } from '../../application/use-cases/usuarios/update-usuario.use-case';
import { UsuariosController } from '../../presentation/controllers/usuarios.controller';
import { HASHER, USUARIO_REPOSITORY } from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';
import { SecurityModule } from './security.module';

@Module({
  imports: [PersistenceModule, SecurityModule],
  controllers: [UsuariosController],
  providers: [
    provideUseCase(ListUsuariosUseCase, [USUARIO_REPOSITORY]),
    provideUseCase(GetUsuarioUseCase, [USUARIO_REPOSITORY]),
    provideUseCase(GetUsuarioByCedulaUseCase, [USUARIO_REPOSITORY]),
    provideUseCase(CreateUsuarioUseCase, [USUARIO_REPOSITORY, HASHER]),
    provideUseCase(UpdateUsuarioUseCase, [USUARIO_REPOSITORY, HASHER]),
  ],
})
export class UsuariosModule {}
