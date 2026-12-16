import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PaginatedOutput } from '../../application/dtos/pagination.dto';
import { RecuperadorOutput } from '../../application/dtos/recuperador.dto';
import { CreateRecuperadorUseCase } from '../../application/use-cases/recuperadores/create-recuperador.use-case';
import { DeleteRecuperadorUseCase } from '../../application/use-cases/recuperadores/delete-recuperador.use-case';
import { GetRecuperadorByCedulaUseCase } from '../../application/use-cases/recuperadores/get-recuperador-by-cedula.use-case';
import { GetRecuperadorUseCase } from '../../application/use-cases/recuperadores/get-recuperador.use-case';
import { ListRecuperadoresUseCase } from '../../application/use-cases/recuperadores/list-recuperadores.use-case';
import { UpdateRecuperadorUseCase } from '../../application/use-cases/recuperadores/update-recuperador.use-case';
import { ROLES } from '../../shared/constants/roles';
import { ApiCommonErrors, ApiPaginatedResponse } from '../decorators/api-docs.decorator';
import { Roles } from '../decorators/roles.decorator';
import {
  CreateRecuperadorDto,
  ListRecuperadoresQueryDto,
  RecuperadorResponseDto,
  UpdateRecuperadorDto,
} from '../dtos/recuperador.dto';

@ApiTags('recuperadores')
@ApiBearerAuth()
@Controller('recuperadores')
export class RecuperadoresController {
  constructor(
    private readonly listUseCase: ListRecuperadoresUseCase,
    private readonly getUseCase: GetRecuperadorUseCase,
    private readonly getByCedulaUseCase: GetRecuperadorByCedulaUseCase,
    private readonly createUseCase: CreateRecuperadorUseCase,
    private readonly updateUseCase: UpdateRecuperadorUseCase,
    private readonly deleteUseCase: DeleteRecuperadorUseCase,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Listar recuperadores (paginado)',
    description: 'Por defecto solo ACTIVO; use ?estado=INACTIVO para ver los eliminados.',
  })
  @ApiPaginatedResponse(RecuperadorResponseDto)
  @ApiCommonErrors(400, 401)
  list(@Query() query: ListRecuperadoresQueryDto): Promise<PaginatedOutput<RecuperadorOutput>> {
    return this.listUseCase.execute(query);
  }

  @Get('cedula/:cedula')
  @ApiOperation({
    summary: 'Buscar recuperador activo por cédula',
    description: 'Retorna datos personales, bancarizado y la ECA asignada. Paso previo a Crear Reporte.',
  })
  @ApiParam({ name: 'cedula', example: '1020304050' })
  @ApiOkResponse({ type: RecuperadorResponseDto })
  @ApiCommonErrors(400, 401, 404)
  getByCedula(@Param('cedula') cedula: string): Promise<RecuperadorOutput> {
    return this.getByCedulaUseCase.execute(cedula);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un recuperador' })
  @ApiOkResponse({ type: RecuperadorResponseDto })
  @ApiCommonErrors(400, 401, 404)
  get(@Param('id', ParseIntPipe) id: number): Promise<RecuperadorOutput> {
    return this.getUseCase.execute(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear recuperador asignado a una ECA activa' })
  @ApiCreatedResponse({ type: RecuperadorResponseDto })
  @ApiCommonErrors(400, 401, 404, 409, 422)
  create(@Body() dto: CreateRecuperadorDto): Promise<RecuperadorOutput> {
    return this.createUseCase.execute(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar recuperador' })
  @ApiOkResponse({ type: RecuperadorResponseDto })
  @ApiCommonErrors(400, 401, 404, 409, 422)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecuperadorDto,
  ): Promise<RecuperadorOutput> {
    return this.updateUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles(ROLES.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminación lógica: estado pasa a INACTIVO (solo Administrador)' })
  @ApiNoContentResponse({ description: 'Recuperador inactivado' })
  @ApiCommonErrors(400, 401, 403, 404)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteUseCase.execute(id);
  }
}
