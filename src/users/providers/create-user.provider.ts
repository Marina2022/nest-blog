import { BadRequestException, forwardRef, Inject, Injectable, RequestTimeoutException, } from '@nestjs/common';
import { CreateUserDto } from '../dtos/createUser.dto';
import { InjectRepository } from '@nestjs/typeorm';
import User from '../user.entity';
import { Repository } from 'typeorm';
import { HashingProvider } from '../../auth/providers/hashing.provider';
import { MailService } from '../../mail/providers/mail.service';

@Injectable()
export class CreateUserProvider {
  constructor(
    @Inject(forwardRef(() => HashingProvider))
    private readonly hashingProvider: HashingProvider,

    private readonly mailService: MailService,

    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  public async createUser(createUserDto: CreateUserDto) {
    // check if the user with this email exists
    // handle exceptions
    let existingUser;
    try {
      existingUser = await this.usersRepository.findOne({
        where: { email: createUserDto.email },
      });
    } catch (err) {
      // здесь на проде можно сохранить в БД или в лог-файл ошибку, чтобы потом понимать, где у нас все падает
      // можно даже название файла №строки кода посылать (юзеру или в бд), только ведь эта вещь не постоянная.. хм
      throw new RequestTimeoutException(
        'Unable to process your request at the moment',
        {
          description: 'database connection error',
        },
      );
    }

    if (existingUser)
      throw new BadRequestException(
        'The user already exists, please check your email',
        {
          description: 'The user already exists',
        },
      );

    // create the user

    let newUser = this.usersRepository.create({
      ...createUserDto,
      password: await this.hashingProvider.hashPassword(createUserDto.password), });

    try {
      newUser = await this.usersRepository.save(newUser);
    } catch (err) {
      throw new RequestTimeoutException(
        'Unable to process your request at the moment',
        {
          description: 'database connection error',
        },
      );
    }

    try {
      await this.mailService.sendUserWelcome(newUser);
    } catch (err) {
      console.log(err);
      //throw new RequestTimeoutException('Письмо не отправилось');
    }

    return newUser;
  }
}
