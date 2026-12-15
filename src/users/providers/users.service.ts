import {
  BadRequestException,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { GetUserParamDto } from '../dtos/get-user-param.dto';
import { AuthService } from '../../auth/providers/auth.service';
import { InjectRepository } from '@nestjs/typeorm';
import User from '../user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../dtos/createUser.dto';
import { type ConfigType } from '@nestjs/config';
import profileConfig from '../config/profile.config';
import { UsersCreateManyService } from './users-create-many.service';
import { CreateUsersDto } from '../dtos/createUsers.dto';
import { CreateUserProvider } from './create-user.provider';
import { GetUserByGoogleIdProvider } from './get-user-by-google-id.provider';
import { CreateGoogleUserProvider } from './create-google-user.provider';

import { GoogleUser } from '../interfaces/googleUser.interface';

@Injectable()
export class UsersService {
  constructor(
    private readonly createGoogleUserProvider: CreateGoogleUserProvider,
    private readonly getUserByGoogleIdProvider: GetUserByGoogleIdProvider,
    private readonly usersCreateManyService: UsersCreateManyService,
    private readonly createUserProvider: CreateUserProvider,

    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  public getUserByGoogleId(googleId: string) {
    return this.getUserByGoogleIdProvider.findByGoogleId(googleId);
  }

  public findAll(
    getUserParamDto: GetUserParamDto,
    limit: number,
    page: number,
  ) {
    throw new HttpException(
      {
        status: HttpStatus.MOVED_PERMANENTLY,
        error: "This API endpoint doesn\'t exist",
        marinaIsGood: true,
      },
      HttpStatus.MOVED_PERMANENTLY,
      {
        cause: new Error(),
        description: 'Occured because the endpoint was moved permanently',
      },
    );
  }

  public async findById(id: number) {
    let user;
    try {
      user = await this.usersRepository.findOne({ where: { id } });
    } catch (err) {
      throw new RequestTimeoutException(
        'Unable to process your request at the moment',
        {
          description: 'database connection error',
        },
      );
    }

    if (!user) {
      throw new BadRequestException('User not found');
    }
    return user;
  }

  public async findByEmail(email: string) {
    let user;
    try {
      user = await this.usersRepository.findOne({ where: { email } });
    } catch (err) {
      throw new RequestTimeoutException(
        'Unable to process your request at the moment',
        {
          description: 'database connection error',
        },
      );
    }

    if (!user) {
      throw new BadRequestException('User not found');
    }
    return user;
  }

  public createUser(createUserDto: CreateUserDto) {
    return this.createUserProvider.createUser(createUserDto);
  }

  public createGoogleUser(createGoogleUserDto: GoogleUser) {
    return this.createGoogleUserProvider.createUser(createGoogleUserDto);
  }

  public createMany(createUsersDto: CreateUsersDto) {
    return this.usersCreateManyService.createManyUsers(createUsersDto);
  }
}
