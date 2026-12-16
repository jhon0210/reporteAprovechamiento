import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser } from '../../application/dtos/auth.dto';
import { PaginatedOutput } from '../../application/dtos/pagination.dto';
import { ReporteOutput, ResumenReportesOutput } from '../../application/dtos/reporte.dto';
import { CreateReporteUseCase } from '../../application/use-cases/reportes/create-reporte.use-case';
import { GetReporteUseCase } from '../../application/use-cases/reportes/get-reporte.use-case';
import { GetResumenReportesUseCase } from '../../application/use-cases/reportes/get-resumen-reportes.use-case';
import { ListReportesUseCase } from '../../application/use-cases/reportes/list-reportes.use-case';
import { ApiCommonErrors, ApiPaginatedResponse } from '../decorators/api-docs.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import {
  CreateReporteDto,
  ListReportesQueryDto,
  ReporteResponseDto,
  ResumenReportesQueryDto,
  ResumenReportesResponseDto,
} from '../dtos/reporte.dto';

@ApiTags('reportes')
@ApiBearerAuth()
@Controller('reportes')
export class ReportesController {
  constructor(
    private readonly createUseCase: CreateReporteUseCase,
    private readonly listUseCase: ListReportesUseCase,
    private readonly getUseCase: GetReporteUseCase,
    private readonly resumenUseCase: GetResumenReportesUseCase,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Registrar un reporte de venta',
    description:
      'Contrato: enviar `cedula_recuperador` (el backend resuelve la ECA del recuperador activo) o `id_eca` ' +
      '(debe existir y estar activa). Si se envían ambos, deben coincidir. `id_user` sale del token; ' +
      '`FechaRegistro` y `consecutivo` los genera el servidor (secuencia PostgreSQL).',
  })
  @ApiCreatedResponse({ type: ReporteResponseDto })
  @ApiCommonErrors(400, 401, 404, 422)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateReporteDto,
  ): Promise<ReporteOutput> {
    return this.createUseCase.execute({ ...dto, id_user: user.id });
  }

  @Get()
  @ApiOperation({
    summary: 'Listar reportes (paginado, más recientes primero)',
    description: 'El Operario ve solo los suyos; el Administrador ve todos. Rango sobre FechaVenta.',
  })
  @ApiPaginatedResponse(ReporteResponseDto)
  @ApiCommonErrors(400, 401, 422)
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListReportesQueryDto,
  ): Promise<PaginatedOutput<ReporteOutput>> {
    return this.listUseCase.execute({ ...query, requester: user });
  }

  @Get('resumen')
  @ApiOperation({
    summary: 'Totales de cantidad y valor por rango de fechas',
    description: 'El Operario resume solo sus reportes; el Administrador, todos.',
  })
  @ApiOkResponse({ type: ResumenReportesResponseDto })
  @ApiCommonErrors(400, 401, 422)
  resumen(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ResumenReportesQueryDto,
  ): Promise<ResumenReportesOutput> {
    return this.resumenUseCase.execute({ ...query, requester: user });
  }

  @Get(':consecutivo')
  @ApiOperation({ summary: 'Detalle de un reporte' })
  @ApiOkResponse({ type: ReporteResponseDto })
  @ApiCommonErrors(400, 401, 404)
  get(
    @CurrentUser() user: AuthenticatedUser,
    @Param('consecutivo', ParseIntPipe) consecutivo: number,
  ): Promise<ReporteOutput> {
    return this.getUseCase.execute(consecutivo, user);
  }
}
