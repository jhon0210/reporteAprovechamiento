import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { PaginatedOutput } from '../../application/dtos/pagination.dto';
import { UsuarioOutput } from '../../application/dtos/usuario.dto';
import { CreateUsuarioUseCase } from '../../application/use-cases/usuarios/create-usuario.use-case';
import { GetUsuarioByCedulaUseCase } from '../../application/use-cases/usuarios/get-usuario-by-cedula.use-case';
import { GetUsuarioUseCase } from '../../application/use-cases/usuarios/get-usuario.use-case';
import { ListUsuariosUseCase } from '../../application/use-cases/usuarios/list-usuarios.use-case';
import { UpdateUsuarioUseCase } from '../../application/use-cases/usuarios/update-usuario.use-case';
import { ROLES } from '../../shared/constants/roles';
import { ApiCommonErrors, ApiPaginatedResponse } from '../decorators/api-docs.decorator';
import { Roles } from '../decorators/roles.decorator';
import { PaginationQueryDto } from '../dtos/pagination-query.dto';
import { CreateUsuarioDto, UpdateUsuarioDto, UsuarioResponseDto } from '../dtos/usuario.dto';

@ApiTags('usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly listUseCase: ListUsuariosUseCase,
    private readonly getUseCase: GetUsuarioUseCase,
    private readonly getByCedulaUseCase: GetUsuarioByCedulaUseCase,
    private readonly createUseCase: CreateUsuarioUseCase,
    private readonly updateUseCase: UpdateUsuarioUseCase,
  ) {}

  @Get()
  @Roles(ROLES.ADMIN)
  @ApiOperation({ summary: 'Listar usuarios (paginado, solo Administrador)' })
  @ApiPaginatedResponse(UsuarioResponseDto)
  @ApiCommonErrors(400, 401, 403)
  list(@Query() query: PaginationQueryDto): Promise<PaginatedOutput<UsuarioOutput>> {
    return this.listUseCase.execute(query);
  }

  @Get('cedula/:cedula')
  @ApiOperation({ summary: 'Buscar usuario por cédula' })
  @ApiParam({ name: 'cedula', example: '1000000001' })
  @ApiOkResponse({ type: UsuarioResponseDto })
  @ApiCommonErrors(400, 401, 404)
  getByCedula(@Param('cedula') cedula: string): Promise<UsuarioOutput> {
    return this.getByCedulaUseCase.execute(cedula);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un usuario' })
  @ApiOkResponse({ type: UsuarioResponseDto })
  @ApiCommonErrors(400, 401, 404)
  get(@Param('id', ParseIntPipe) id: number): Promise<UsuarioOutput> {
    return this.getUseCase.execute(id);
  }

  @Post()
  @Roles(ROLES.ADMIN)
  @ApiOperation({ summary: 'Crear usuario con clave hasheada (solo Administrador)' })
  @ApiCreatedResponse({ type: UsuarioResponseDto })
  @ApiCommonErrors(400, 401, 403, 409, 422)
  create(@Body() dto: CreateUsuarioDto): Promise<UsuarioOutput> {
    return this.createUseCase.execute(dto);
  }

  @Put(':id')
  @Roles(ROLES.ADMIN)
  @ApiOperation({ summary: 'Actualizar usuario (solo Administrador)' })
  @ApiOkResponse({ type: UsuarioResponseDto })
  @ApiCommonErrors(400, 401, 403, 404, 409, 422)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioDto,
  ): Promise<UsuarioOutput> {
    return this.updateUseCase.execute(id, dto);
  }
}
