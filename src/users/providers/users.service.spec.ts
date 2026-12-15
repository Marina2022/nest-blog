import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { CreateGoogleUserProvider } from './create-google-user.provider';
import { UsersCreateManyService } from './users-create-many.service';
import { CreateUserProvider } from './create-user.provider';
import { GetUserByGoogleIdProvider } from './get-user-by-google-id.provider';
import { DataSource } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import User from '../user.entity';
import { CreateUserDto } from '../dtos/createUser.dto';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    // partial, потому что только один метод будем использовать
    const mockCreateUserProvider: Partial<CreateUserProvider> = {
      createUser: (createUserDto: CreateUserDto) =>
        Promise.resolve({
          id: 12,
          name: createUserDto.name,
          lastName: createUserDto.lastName || '',
          email: createUserDto.email,
          password: createUserDto.password,
        }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,

        {
          provide: CreateUserProvider,
          useValue: mockCreateUserProvider,
        },

        {
          provide: CreateGoogleUserProvider,
          useValue: {},
        },
        {
          provide: UsersCreateManyService,
          useValue: {},
        },
        {
          provide: GetUserByGoogleIdProvider,
          useValue: {},
        },
        {
          provide: DataSource,
          useValue: {},
        },
        {
          provide: getRepositoryToken(User),
          useValue: {},
        },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createUser method', () => {
    it('createUser should be defined', async () => {
      expect(service.createUser).toBeDefined();
    });

    it('should call createUser on CreateUserProvider', async () => {
      const user = await service.createUser({
        email: 'sss',
        name: 'mnama',
        password: '123456',
        lastName: 'dsfsdf',
      });
      expect(user.name).toEqual('mnama');
    });
  });
});
