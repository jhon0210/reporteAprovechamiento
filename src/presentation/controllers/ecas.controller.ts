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
  ApiTags,
} from '@nestjs/swagger';
import { EcaOutput } from '../../application/dtos/eca.dto';
import { PaginatedOutput } from '../../application/dtos/pagination.dto';
import { CreateEcaUseCase } from '../../application/use-cases/ecas/create-eca.use-case';
import { DeleteEcaUseCase } from '../../application/use-cases/ecas/delete-eca.use-case';
import { GetEcaUseCase } from '../../application/use-cases/ecas/get-eca.use-case';
import { ListEcasUseCase } from '../../application/use-cases/ecas/list-ecas.use-case';
import { UpdateEcaUseCase } from '../../application/use-cases/ecas/update-eca.use-case';
import { ROLES } from '../../shared/constants/roles';
import { ApiCommonErrors, ApiPaginatedResponse } from '../decorators/api-docs.decorator';
import { Roles } from '../decorators/roles.decorator';
import { CreateEcaDto, EcaResponseDto, ListEcasQueryDto, UpdateEcaDto } from '../dtos/eca.dto';

@ApiTags('ecas')
@ApiBearerAuth()
@Controller('ecas')
export class EcasController {
  constructor(
    private readonly listUseCase: ListEcasUseCase,
    private readonly getUseCase: GetEcaUseCase,
    private readonly createUseCase: CreateEcaUseCase,
    private readonly updateUseCase: UpdateEcaUseCase,
    private readonly deleteUseCase: DeleteEcaUseCase,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Listar ECAs (paginado)',
    description: 'Por defecto solo ECAs ACTIVO; use ?estado=INACTIVO para ver las eliminadas.',
  })
  @ApiPaginatedResponse(EcaResponseDto)
  @ApiCommonErrors(400, 401)
  list(@Query() query: ListEcasQueryDto): Promise<PaginatedOutput<EcaOutput>> {
    return this.listUseCase.execute(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de una ECA' })
  @ApiOkResponse({ type: EcaResponseDto })
  @ApiCommonErrors(400, 401, 404)
  get(@Param('id', ParseIntPipe) id: number): Promise<EcaOutput> {
    return this.getUseCase.execute(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear ECA (incluye ruta y macroruta)' })
  @ApiCreatedResponse({ type: EcaResponseDto })
  @ApiCommonErrors(400, 401)
  create(@Body() dto: CreateEcaDto): Promise<EcaOutput> {
    return this.createUseCase.execute(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar ECA' })
  @ApiOkResponse({ type: EcaResponseDto })
  @ApiCommonErrors(400, 401, 404)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEcaDto): Promise<EcaOutput> {
    return this.updateUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles(ROLES.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminación lógica: estado pasa a INACTIVO (solo Administrador)' })
  @ApiNoContentResponse({ description: 'ECA inactivada' })
  @ApiCommonErrors(400, 401, 403, 404)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteUseCase.execute(id);
  }
}
