import { faker } from '@faker-js/faker';
import { CreateUserDto } from '../../src/users/dtos/createUser.dto';

export const completeUser: CreateUserDto = {
  name: faker.person.firstName(),
  lastName: faker.person.lastName(),
  password: "sdf2345ddd",
  email: faker.internet.email()
}

export const userMissingFirstName = {
  lastName: faker.person.lastName(),
  password: 'sdf2345ddd',
  email: faker.internet.email(),
};

export const userMissingPassword = {
  name: faker.person.firstName(),
  lastName: faker.person.lastName(),
  email: faker.internet.email(),
};

export const userMissingEmail = {
  name: faker.person.firstName(),
  lastName: faker.person.lastName(),
  password: 'sdf2345ddd',
};