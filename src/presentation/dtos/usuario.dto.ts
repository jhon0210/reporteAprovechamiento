import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import {
  CreateUsuarioInput,
  UsuarioOutput,
} from '../../application/dtos/usuario.dto';
import { IsCedula } from '../decorators/validators.decorator';

export class UsuarioResponseDto implements UsuarioOutput {
  @ApiProperty({ example: 2 })
  id_user!: number;

  @ApiProperty({ example: 'Olga' })
  nomUser!: string;

  @ApiProperty({ example: 'Ríos' })
  apeUser!: string;

  @ApiProperty({ example: 'operario1' })
  usuario!: string;

  @ApiProperty({ example: '1001234567' })
  cedula!: string;

  @ApiProperty({ example: 2 })
  id_perfil!: number;

  @ApiProperty({ example: 'Operario', nullable: true, type: String })
  perfil!: string | null;

  @ApiProperty({ example: 1, nullable: true, type: Number })
  id_cargo!: number | null;

  @ApiProperty({ example: 'Operario de bodega', nullable: true, type: String })
  cargo!: string | null;
}

export class CreateUsuarioDto implements CreateUsuarioInput {
  @ApiProperty({ example: 'Laura' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nomUser!: string;

  @ApiProperty({ example: 'Gómez' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apeUser!: string;

  @ApiProperty({ example: 'lgomez', description: 'Único. Letras, números, punto, guion' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9._-]+$/)
  usuario!: string;

  @ApiProperty({ example: 'Clave1234*', minLength: 8, maxLength: 72, description: 'Se guarda hasheada; nunca se devuelve' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  clave!: string;

  @ApiProperty({ example: '1098765432', description: '5 a 12 dígitos' })
  @IsCedula()
  cedula!: string;

  @ApiProperty({ example: 2, description: '1 = Administrador, 2 = Operario' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_perfil!: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  id_cargo?: number;
}

export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {}
