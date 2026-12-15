import {
  forwardRef,
  Inject,
  Injectable,
  OnModuleInit,
  RequestTimeoutException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginTicket, OAuth2Client } from 'google-auth-library';
import jwtConfig from '../../config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { GoogleTokenDTO } from '../dtos/google-token.dto';
import { UsersService } from '../../../users/providers/users.service';
import { GenerateTokensProvider } from '../../providers/generate-tokens.provider';

@Injectable()
export class GoogleAuthService implements OnModuleInit {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,

    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly generateTokensProvider: GenerateTokensProvider,
  ) {}

  private oAuth2Client: OAuth2Client;

  onModuleInit(): any {
    // создали гугл-клиента
    const googleId = this.jwtConfiguration.googleClientId;
    const googleSecret = this.jwtConfiguration.googleClientSecret;
    this.oAuth2Client = new OAuth2Client(googleId, googleSecret);
  }

  public async authenticate(googleTokenDto: GoogleTokenDTO) {
    // verify google token
    // extract the payload (email, google_id...)
    // find the user in db by google_id
    // if exists - generate tokens
    // if not - create new user

    const loginTicket: LoginTicket = await this.oAuth2Client.verifyIdToken({
      idToken: googleTokenDto.token,
    });

    const payload = loginTicket.getPayload();

    let email, googleId;
    if (payload) {
      email = payload.email;
      googleId = payload.sub;
    }

    if (!googleId)
      throw new UnauthorizedException('Не нашелся googleId в google-токене');

    const user = await this.usersService.getUserByGoogleId(googleId);

    if (user) {
      return await this.generateTokensProvider.generateTokens(user);
    } else {
      if (!payload)
        throw new UnauthorizedException('Payload в google-токене не вернулся');

      const newUser = await this.usersService.createGoogleUser({
        email: payload.email || '',
        lastName: payload.given_name,
        name: payload.family_name || '',
        google_id: googleId,
      });

      if (!newUser) throw new Error('Not able to create user');

      return await this.generateTokensProvider.generateTokens(newUser);
    }
  }
}
