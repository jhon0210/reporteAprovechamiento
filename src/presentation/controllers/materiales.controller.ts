import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MaterialOutput } from '../../application/dtos/material.dto';
import { PaginatedOutput } from '../../application/dtos/pagination.dto';
import { CreateMaterialUseCase } from '../../application/use-cases/materiales/create-material.use-case';
import { GetMaterialUseCase } from '../../application/use-cases/materiales/get-material.use-case';
import { ListMaterialesUseCase } from '../../application/use-cases/materiales/list-materiales.use-case';
import { UpdateMaterialUseCase } from '../../application/use-cases/materiales/update-material.use-case';
import { ROLES } from '../../shared/constants/roles';
import { ApiCommonErrors, ApiPaginatedResponse } from '../decorators/api-docs.decorator';
import { Roles } from '../decorators/roles.decorator';
import { CreateMaterialDto, MaterialResponseDto, UpdateMaterialDto } from '../dtos/material.dto';
import { PaginationQueryDto } from '../dtos/pagination-query.dto';

@ApiTags('materiales')
@ApiBearerAuth()
@Controller('materiales')
export class MaterialesController {
  constructor(
    private readonly listUseCase: ListMaterialesUseCase,
    private readonly getUseCase: GetMaterialUseCase,
    private readonly createUseCase: CreateMaterialUseCase,
    private readonly updateUseCase: UpdateMaterialUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar materiales (paginado)' })
  @ApiPaginatedResponse(MaterialResponseDto)
  @ApiCommonErrors(400, 401)
  list(@Query() query: PaginationQueryDto): Promise<PaginatedOutput<MaterialOutput>> {
    return this.listUseCase.execute(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un material' })
  @ApiOkResponse({ type: MaterialResponseDto })
  @ApiCommonErrors(400, 401, 404)
  get(@Param('id', ParseIntPipe) id: number): Promise<MaterialOutput> {
    return this.getUseCase.execute(id);
  }

  @Post()
  @Roles(ROLES.ADMIN)
  @ApiOperation({ summary: 'Crear material (solo Administrador)' })
  @ApiCreatedResponse({ type: MaterialResponseDto })
  @ApiCommonErrors(400, 401, 403, 409)
  create(@Body() dto: CreateMaterialDto): Promise<MaterialOutput> {
    return this.createUseCase.execute(dto);
  }

  @Put(':id')
  @Roles(ROLES.ADMIN)
  @ApiOperation({ summary: 'Actualizar material (solo Administrador)' })
  @ApiOkResponse({ type: MaterialResponseDto })
  @ApiCommonErrors(400, 401, 403, 404, 409)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMaterialDto,
  ): Promise<MaterialOutput> {
    return this.updateUseCase.execute(id, dto);
  }
}
