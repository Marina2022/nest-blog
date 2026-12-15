import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { SignInDto } from '../dtos/signin.dto';
import { SingInProvider } from './sing-in.provider';
import { RefreshTokensProvider } from './refresh-tokens.provider';
import { RefreshTokenDTO } from '../dtos/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => SingInProvider))
    private readonly signingProvider: SingInProvider,
    private readonly refreshTokensProvider: RefreshTokensProvider,
  ) {}

  public signIn(signInDto: SignInDto) {
    return this.signingProvider.signIn(signInDto);
  }

  public async refreshTokens(refreshTokenDTO: RefreshTokenDTO) {
    return this.refreshTokensProvider.refreshTokens(refreshTokenDTO);
  }

  public isAuth() {
    return true;
  }
}
