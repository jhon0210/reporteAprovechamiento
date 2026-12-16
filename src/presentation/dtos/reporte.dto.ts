import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsPositive, Max, Min } from 'class-validator';
import {
  CreateReporteInput,
  ReporteOutput,
  ResumenReportesOutput,
} from '../../application/dtos/reporte.dto';
import { IsCedula, IsDateOnly } from '../decorators/validators.decorator';
import { PaginationQueryDto } from './pagination-query.dto';

export class ReporteResponseDto implements ReporteOutput {
  @ApiProperty({ example: 15 })
  consecutivo!: number;

  @ApiProperty({ example: 1 })
  id_mat!: number;

  @ApiProperty({ example: 'Cartón', nullable: true, type: String })
  nomMaterial!: string | null;

  @ApiProperty({ example: 120.5 })
  cantidad!: number;

  @ApiProperty({ example: 60000 })
  valor!: number;

  @ApiProperty({ example: 2, description: 'Tomado del token' })
  id_user!: number;

  @ApiProperty({ example: 1 })
  id_eca!: number;

  @ApiProperty({ example: 'ECA Centro', nullable: true, type: String })
  nomEca!: string | null;

  @ApiProperty({ example: 1, nullable: true, type: Number })
  id_recuperador!: number | null;

  @ApiProperty({ example: '2026-12-15' })
  FechaRegistro!: string;

  @ApiProperty({ example: '2026-12-14' })
  FechaVenta!: string;
}

export class CreateReporteDto implements Omit<CreateReporteInput, 'id_user'> {
  @ApiProperty({ example: 1, description: 'Material existente' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_mat!: number;

  @ApiProperty({ example: 120.5, description: '> 0, hasta 3 decimales' })
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  cantidad!: number;

  @ApiProperty({ example: 60000, description: 'Pesos enteros, > 0' })
  @IsInt()
  @IsPositive()
  @Max(2147483647)
  valor!: number;

  @ApiPropertyOptional({
    example: '1020304050',
    description:
      'Cédula del recuperador activo consultado. El backend resuelve su ECA. Debe enviarse esta o id_eca; si se envían ambas deben coincidir.',
  })
  @IsOptional()
  @IsCedula()
  cedula_recuperador?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'ECA directa (debe existir y estar activa). Alternativa a cedula_recuperador.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_eca?: number;

  @ApiPropertyOptional({ example: '2026-12-14', description: 'YYYY-MM-DD, no futura. Por defecto: hoy' })
  @IsOptional()
  @IsDateOnly()
  FechaVenta?: string;
}

export class ListReportesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_mat?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_eca?: number;

  @ApiPropertyOptional({ example: '2026-12-01', description: 'FechaVenta >= desde' })
  @IsOptional()
  @IsDateOnly()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'FechaVenta <= hasta' })
  @IsOptional()
  @IsDateOnly()
  hasta?: string;
}

export class ResumenReportesQueryDto {
  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @IsDateOnly()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateOnly()
  hasta?: string;
}

export class ResumenReportesResponseDto implements ResumenReportesOutput {
  @ApiProperty({ example: 350.75 })
  total_cantidad!: number;

  @ApiProperty({ example: 175000 })
  total_valor!: number;

  @ApiProperty({ example: 4 })
  total_reportes!: number;

  @ApiProperty({ example: '2026-12-01', nullable: true, type: String })
  desde!: string | null;

  @ApiProperty({ example: '2026-12-31', nullable: true, type: String })
  hasta!: string | null;
}
