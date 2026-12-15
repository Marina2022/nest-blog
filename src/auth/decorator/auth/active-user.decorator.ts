import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ActiveUserInterface } from '../../interfaces/active-user.interface';
import { REQUEST_USER_KEY } from '../../consts/auth.consts';

export const ActiveUser = createParamDecorator(
  (field: keyof ActiveUserInterface | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    if (!field) {
      return request[REQUEST_USER_KEY];
    } else {
      console.log("field = ", field);

      return request[REQUEST_USER_KEY][field];
    }
  },
);

