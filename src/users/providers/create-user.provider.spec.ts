import { Test, TestingModule } from '@nestjs/testing';
import { CreateUserProvider } from './create-user.provider';
import { DataSource, ObjectLiteral, Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import User from '../user.entity';
import { MailService } from '../../mail/providers/mail.service';
import { HashingProvider } from '../../auth/providers/hashing.provider';
import { BadRequestException } from '@nestjs/common';

describe('CreateUserProvider', () => {
  let provider: CreateUserProvider;

  type MockRepository<T extends ObjectLiteral> = Partial<
    Record<keyof Repository<T>, jest.Mock>
  >;

  const createMockRepository = <
    T extends ObjectLiteral = any,
  >(): MockRepository<T> => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
  });

  let usersRepository: MockRepository<User>;

  const user = {
    name: 'John',
    lastName: 'Doe',
    password: '123456',
    email: 'sss@sdf.ru',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserProvider,
        {
          provide: MailService,
          useValue: {
            sendUserWelcome: jest.fn((user: User) => Promise.resolve()),
          },
        },
        {
          provide: HashingProvider,
          useValue: {
            hashPassword: jest.fn(() => Promise.resolve('hashed-password')),
          },
        },
        {
          provide: DataSource,
          useValue: {},
        },
        {
          provide: getRepositoryToken(User),
          useValue: createMockRepository<User>(),
        },
      ],
    }).compile();

    provider = module.get<CreateUserProvider>(CreateUserProvider);
    usersRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });

  describe('createUser', () => {
    describe('when the user does not exist', () => {
      it('Should create a new user', async () => {
        usersRepository.findOne?.mockReturnValue(null);
        usersRepository.create?.mockReturnValue({ ...user, password: 'hashed-password' });
        usersRepository.save?.mockReturnValue(user);

        const newUser = await provider.createUser(user);
        expect(usersRepository.findOne).toHaveBeenCalledWith({
          where: {
            email: user.email,
          }
        });

        expect(usersRepository.create).toHaveBeenCalledWith({
          ...user,
          password: 'hashed-password',
        });

        expect(usersRepository.save).toHaveBeenCalledWith({
          ...user,
          password: 'hashed-password',
        });

      });
    });

    describe('when the user does exist',  () => {
      it('throw BadRequestException', async () => {
        usersRepository.findOne?.mockReturnValue(user);

        try {
          const newUser = await provider.createUser(user);
        } catch(err) {
          expect(err).toBeInstanceOf(BadRequestException);

        }

        // expect(() => provider.createUser(user)).toThrow();
      });
    });
  });
});
