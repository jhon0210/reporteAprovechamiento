import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import {
  LoginInput,
  LoginOutput,
  LoginUserOutput,
  RefreshInput,
  RefreshOutput,
} from '../../application/dtos/auth.dto';

export class LoginRequestDto implements LoginInput {
  @ApiProperty({ example: 'operario1' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  usuario!: string;

  @ApiProperty({ example: 'Operario123*' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  clave!: string;
}

export class RefreshRequestDto implements RefreshInput {
  @ApiProperty({ description: 'refresh_token entregado por /auth/login' })
  @IsString()
  @IsNotEmpty()
  refresh_token!: string;
}

export class LoginUserDto implements LoginUserOutput {
  @ApiProperty({ example: 2 })
  id_user!: number;

  @ApiProperty({ example: 'Olga' })
  nomUser!: string;

  @ApiProperty({ example: 'Ríos' })
  apeUser!: string;

  @ApiProperty({ example: 'operario1' })
  usuario!: string;

  @ApiProperty({ example: 'Operario', nullable: true, type: String })
  perfil!: string | null;

  @ApiProperty({ example: 'Operario de bodega', nullable: true, type: String })
  cargo!: string | null;
}

export class LoginResponseDto implements LoginOutput {
  @ApiProperty({ description: 'JWT de acceso (Authorization: Bearer ...)' })
  access_token!: string;

  @ApiProperty({ description: 'JWT para renovar el access_token' })
  refresh_token!: string;

  @ApiProperty({ type: LoginUserDto })
  user!: LoginUserDto;
}

export class RefreshResponseDto implements RefreshOutput {
  @ApiProperty()
  access_token!: string;
}
