import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import {
  CreateRecuperadorInput,
  RecuperadorOutput,
} from '../../application/dtos/recuperador.dto';
import { ESTADO, Estado } from '../../domain/entities/estado';
import { IsCedula } from '../decorators/validators.decorator';
import { EcaResponseDto } from './eca.dto';
import { PaginationQueryDto } from './pagination-query.dto';

const ESTADOS = Object.values(ESTADO);

export class RecuperadorResponseDto implements RecuperadorOutput {
  @ApiProperty({ example: 1 })
  id_recuperador!: number;

  @ApiProperty({ example: 'Carlos' })
  nombre!: string;

  @ApiProperty({ example: 'Pérez' })
  apellido!: string;

  @ApiProperty({ example: '1020304050' })
  cedula!: string;

  @ApiProperty({ example: true })
  bancarizado!: boolean;

  @ApiProperty({ enum: ESTADOS, example: 'ACTIVO' })
  estado!: Estado;

  @ApiProperty({ example: 1 })
  id_eca!: number;

  @ApiProperty({ example: 'ECA Centro', nullable: true, type: String })
  nomEca!: string | null;

  @ApiProperty({ type: EcaResponseDto, nullable: true })
  eca!: EcaResponseDto | null;
}

export class CreateRecuperadorDto implements CreateRecuperadorInput {
  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre!: string;

  @ApiProperty({ example: 'Londoño' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellido!: string;

  @ApiProperty({ example: '43123456', description: '5 a 12 dígitos; única entre recuperadores activos' })
  @IsCedula()
  cedula!: string;

  @ApiProperty({ example: 1, description: 'ECA activa a la que se asigna' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_eca!: number;

  @ApiProperty({ example: false })
  @IsBoolean()
  bancarizado!: boolean;
}

export class UpdateRecuperadorDto extends PartialType(CreateRecuperadorDto) {}

export class ListRecuperadoresQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ESTADOS, default: 'ACTIVO' })
  @IsOptional()
  @IsIn(ESTADOS)
  estado?: Estado;
}
