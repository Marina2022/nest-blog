import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { CreateUserDto } from '../dtos/createUser.dto';
import { InjectRepository } from '@nestjs/typeorm';
import User from '../user.entity';
import { Repository } from 'typeorm';
import { HashingProvider } from '../../auth/providers/hashing.provider';
import { CreateGoogleUserDto } from '../dtos/createGoogleUser.dto';
import { GoogleUser } from '../interfaces/googleUser.interface';

type PasswordOrGoogleId = {
  password?: string;
  googleId?: string;
};

@Injectable()
export class CreateGoogleUserProvider {
  constructor(
    @Inject(forwardRef(() => HashingProvider))
    private readonly hashingProvider: HashingProvider,

    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  public async createUser(createGoogleUserDto: GoogleUser) {
    // create the user
    let newUser = this.usersRepository.create(createGoogleUserDto);
    console.log('hello ----------');
    try {
      newUser = await this.usersRepository.save(newUser);
      console.log('newUser ----------', newUser);
    } catch (err) {
      console.log('err = ', err);
      throw new RequestTimeoutException('database - unable to create user', {
        description: 'database connection error',
      });
    }

    return newUser;
  }
}
