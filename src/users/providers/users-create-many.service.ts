import {
  ConflictException,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import User from '../user.entity';
import { DataSource } from 'typeorm';
import { CreateUsersDto } from '../dtos/createUsers.dto';

@Injectable()
export class UsersCreateManyService {
  constructor(private readonly dataSource: DataSource) {}

  public async createManyUsers(createUsersDto: CreateUsersDto) {
    const newUsers: User[] = [];

    const queryRunner = this.dataSource.createQueryRunner();

    try {
      await queryRunner.connect();
      await queryRunner.startTransaction();
    } catch (err) {
      throw new RequestTimeoutException("Not able to connect to the database");
    }

    // дальше все - уже часть транзакции (до комита или unroll)

    try {
      for (const user of createUsersDto.users) {
        let newUser = queryRunner.manager.create(User, user);
        const result = await queryRunner.manager.save(newUser);
        newUsers.push(result);
      }
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();

      throw new ConflictException("Could not complete a transaction", {
        description: String(err),
      });

    } finally {
      try {
        await queryRunner.release();
      } catch (err) {
        throw  new RequestTimeoutException("Could not release the connection", {
          description: String(err),
        });
      }
    }

    return newUsers;
  }
}
