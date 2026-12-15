import {
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { HashingProvider } from './hashing.provider';
import { SignInDto } from '../dtos/signin.dto';
import { UsersService } from '../../users/providers/users.service';
import { GenerateTokensProvider } from './generate-tokens.provider';

@Injectable()
export class SingInProvider {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private readonly userService: UsersService,
    private readonly hashingProvider: HashingProvider,
    private readonly generateTokens: GenerateTokensProvider,
  ) {}

  public async signIn(signInDto: SignInDto) {
    const user = await this.userService.findByEmail(signInDto.email);

    let isEqual = false;

    isEqual = await this.hashingProvider.comparePassword(
      signInDto.password,
      user.password as string,
    );

    if (!isEqual)
      throw new UnauthorizedException('Incorrect email or password');

    return await this.generateTokens.generateTokens(user);
  }
}
