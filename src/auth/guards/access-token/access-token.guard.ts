import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from '../../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { REQUEST_USER_KEY } from '../../consts/auth.consts';
import { Reflector } from '@nestjs/core';
import { Auth } from '../../decorator/auth/auth.decorator';
import { AuthType } from '../../enums/auth-type.enum';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,

    // private readonly reflector: Reflector,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    // extract the request from the execution context
    // extract the token from the header
    // validate the token
    // тип = Request из экспресса

    // смотрим, не отдекарировали ли пабликом

    // const authType = this.reflector.get(Auth, context.getHandler());
    // if (authType === AuthType.None) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader)
      throw new UnauthorizedException('Unauthorized - нет заголовка даже');

    const token = authHeader.split(' ')[1];

    if (!token) throw new UnauthorizedException('Unauthorized - нет токена');

    try {
      const payload = this.jwtService.verify(token, this.jwtConfiguration);
      request[REQUEST_USER_KEY] = payload; // прицепили к риквесту - к body? не, к объекту запроса
      if (!payload) return false;
    } catch (err) {
      throw new UnauthorizedException('Unauthorized - токен невалидный');
    }

    return true;
  }
}
