import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, LoginOutput, RefreshOutput } from '../../application/dtos/auth.dto';
import { UsuarioOutput } from '../../application/dtos/usuario.dto';
import { GetProfileUseCase } from '../../application/use-cases/auth/get-profile.use-case';
import { LoginUseCase } from '../../application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../application/use-cases/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/auth/refresh-token.use-case';
import { ApiCommonErrors } from '../decorators/api-docs.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Public } from '../decorators/public.decorator';
import {
  LoginRequestDto,
  LoginResponseDto,
  RefreshRequestDto,
  RefreshResponseDto,
} from '../dtos/auth.dto';
import { UsuarioResponseDto } from '../dtos/usuario.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly profileUseCase: GetProfileUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión', description: 'Limitado a 5 intentos por minuto por IP.' })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiCommonErrors(400, 401, 429)
  login(@Body() dto: LoginRequestDto): Promise<LoginOutput> {
    return this.loginUseCase.execute(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Obtener un nuevo access_token con el refresh_token' })
  @ApiOkResponse({ type: RefreshResponseDto })
  @ApiCommonErrors(400, 401)
  refresh(@Body() dto: RefreshRequestDto): Promise<RefreshOutput> {
    return this.refreshUseCase.execute(dto);
  }

  @ApiBearerAuth()
  @Get('profile')
  @ApiOperation({ summary: 'Usuario autenticado con su rol y cargo' })
  @ApiOkResponse({ type: UsuarioResponseDto })
  @ApiCommonErrors(401)
  profile(@CurrentUser() user: AuthenticatedUser): Promise<UsuarioOutput> {
    return this.profileUseCase.execute(user.id);
  }

  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Invalida el refresh_token enviado' })
  @ApiNoContentResponse({ description: 'Sesión cerrada (idempotente)' })
  @ApiCommonErrors(400, 401)
  logout(@CurrentUser() user: AuthenticatedUser, @Body() dto: RefreshRequestDto): Promise<void> {
    return this.logoutUseCase.execute({ refresh_token: dto.refresh_token, userId: user.id });
  }
}
