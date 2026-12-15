import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Auth } from '../../decorator/auth/auth.decorator';
import { AuthType } from '../../enums/auth-type.enum';
import { AccessTokenGuard } from '../access-token/access-token.guard';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  private static readonly defaultAuthType = [AuthType.Bearer];

  private readonly authTypeGuardMap: Record<
    AuthType,
    CanActivate | CanActivate[]
  >;

  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokenGuard: AccessTokenGuard,
  ) {
    this.authTypeGuardMap = {
      [AuthType.Bearer]: this.accessTokenGuard,
      [AuthType.None]: { canActivate: () => true },
    };
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // authTypes - мы можем несколько типов авторизации задать - может типа так - ['Bearer', 'Admin'] - @Auth(AuthType.None, AuthType.Bearer) - так задаются
    // если хоть один из них none - то он и будет считаться главным и route станет public
    const authTypes =
      this.reflector.getAllAndOverride(Auth, [
        context.getHandler(),
        context.getClass(),
      ]) ?? AuthenticationGuard.defaultAuthType; // Это static поле задали дефолтное (AuthType.Bearer)

    if (authTypes.includes(AuthType.None)) return true;

    const guards = authTypes
      .map((type: AuthType) => this.authTypeGuardMap[type])
      .flat();

    for (const guard of guards) {
      try {
        const canActivate = await guard.canActivate(context);

        if (canActivate) {
          return true; // логика странная - если хотя бы один из гардов пропустит юзера дальше, он и будет главным
          // ['None', 'Bearer'] - если оба будут, то авторизация не требуется, пользователь проходит
        }
      } catch (error) {
        throw error;
      }
    }

    throw new UnauthorizedException("Ни один Гард не пропустил пользователя к запросу")

  }
}
