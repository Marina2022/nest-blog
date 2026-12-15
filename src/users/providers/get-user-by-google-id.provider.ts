import {
  BadRequestException,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import User from '../user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class GetUserByGoogleIdProvider {
  constructor(
    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  public async findByGoogleId(google_id: string) {

    console.log('google_id = ', google_id);

    let user;
    try {
      user = await this.usersRepository.findOne({ where: { google_id } });
      console.log("user Хороший", user);
    } catch (err) {
      throw new RequestTimeoutException(
        'Не нашелся user по google_id',
        {
          description: 'database connection error',
        },
      );
    }

    return user;
  }
}
