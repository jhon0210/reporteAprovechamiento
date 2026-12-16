import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { CreateEcaInput, EcaOutput } from '../../application/dtos/eca.dto';
import { ESTADO, Estado } from '../../domain/entities/estado';
import { PaginationQueryDto } from './pagination-query.dto';

const ESTADOS = Object.values(ESTADO);

export class EcaResponseDto implements EcaOutput {
  @ApiProperty({ example: 1 })
  id_eca!: number;

  @ApiProperty({ example: 'ECA Centro' })
  nomEca!: string;

  @ApiProperty({ example: 'Cra 50 # 40-10' })
  direccion!: string;

  @ApiProperty({ example: 'La Candelaria' })
  comuna!: string;

  @ApiProperty({ enum: ESTADOS, example: 'ACTIVO' })
  estado!: Estado;

  @ApiProperty({ example: 'Clasificación' })
  categoria!: string;

  @ApiProperty({ example: 'Ruta 1' })
  ruta!: string;

  @ApiProperty({ example: 'Macroruta Norte' })
  macroruta!: string;
}

export class CreateEcaDto implements CreateEcaInput {
  @ApiProperty({ example: 'ECA Poblado' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nomEca!: string;

  @ApiProperty({ example: 'Cll 10 # 35-20' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  direccion!: string;

  @ApiProperty({ example: 'El Poblado' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  comuna!: string;

  @ApiPropertyOptional({ enum: ESTADOS, default: 'ACTIVO' })
  @IsOptional()
  @IsIn(ESTADOS)
  estado?: Estado;

  @ApiProperty({ example: 'Clasificación' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoria!: string;

  @ApiProperty({ example: 'Ruta 3' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  ruta!: string;

  @ApiProperty({ example: 'Macroruta Sur' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  macroruta!: string;
}

export class UpdateEcaDto extends PartialType(CreateEcaDto) {}

export class ListEcasQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ESTADOS, default: 'ACTIVO' })
  @IsOptional()
  @IsIn(ESTADOS)
  estado?: Estado;
}
