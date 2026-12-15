import {
  forwardRef,
  Inject,
  Injectable,
  RequestTimeoutException,
  UnauthorizedException,
} from '@nestjs/common';
import { RefreshTokenDTO } from '../dtos/refresh-token.dto';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from '../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { GenerateTokensProvider } from './generate-tokens.provider';
import { UsersService } from '../../users/providers/users.service';

@Injectable()
export class RefreshTokensProvider {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly generateTokensProvider: GenerateTokensProvider,

    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  public async refreshTokens(refreshTokenDTO: RefreshTokenDTO) {
    // verify refresh token using jwtService & jwtConfig
    // get user from the db using userService
    // generate the tokes

    let userId;
    let payload;

    try {
      payload = this.jwtService.verify(
        refreshTokenDTO.refreshToken,
        this.jwtConfiguration,
      );

      userId = payload.sub;
    } catch (err) {
      throw new UnauthorizedException('Unauthorized - токен невалидный');
    }

    if (!payload.sub)
      throw new UnauthorizedException('Нет sub внутри токена, как так?');

    let user;

    try {
      user = await this.usersService.findById(userId);
    } catch (err) {
      throw new RequestTimeoutException(
        'Not able to fetch user from database ',
      );
    }

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return await this.generateTokensProvider.generateTokens(user);
  }
}
