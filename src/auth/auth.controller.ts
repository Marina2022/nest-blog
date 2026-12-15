import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './providers/auth.service';
import { ApiTags } from '@nestjs/swagger';
import { SignInDto } from './dtos/signin.dto';
import { Auth } from './decorator/auth/auth.decorator';
import { AuthType } from './enums/auth-type.enum';
import { RefreshTokenDTO } from './dtos/refresh-token.dto';
import { GoogleAuthService } from './social/providers/google-auth.service';
import { GoogleTokenDTO } from './social/dtos/google-token.dto';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleAuthService: GoogleAuthService,
  ) {}

  @Auth([AuthType.None])
  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  public async signIn(@Body() signInDto: SignInDto) {
    return await this.authService.signIn(signInDto);
  }

  @Auth([AuthType.None])
  @HttpCode(HttpStatus.OK)
  @Post('google-auth')
  public async googleAuth(@Body() googleTokenDTO: GoogleTokenDTO) {
    return await this.googleAuthService.authenticate(googleTokenDTO);
  }

  @Auth([AuthType.None])
  @HttpCode(HttpStatus.OK)
  @Post('refresh-token')
  public async refreshTokens(@Body() refreshTokenDTO: RefreshTokenDTO) {
    return await this.authService.refreshTokens(refreshTokenDTO);
  }
}
