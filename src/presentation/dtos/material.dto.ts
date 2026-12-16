import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';
import { CreateMaterialInput, MaterialOutput } from '../../application/dtos/material.dto';

export class MaterialResponseDto implements MaterialOutput {
  @ApiProperty({ example: 1 })
  id_mat!: number;

  @ApiProperty({ example: 101 })
  codigo!: number;

  @ApiProperty({ example: 'Cartón' })
  nomMaterial!: string;
}

export class CreateMaterialDto implements CreateMaterialInput {
  @ApiProperty({ example: 106, description: 'Código único del material' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  codigo!: number;

  @ApiProperty({ example: 'Papel archivo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nomMaterial!: string;
}

export class UpdateMaterialDto extends PartialType(CreateMaterialDto) {}
