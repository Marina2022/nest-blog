import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  SetMetadata,
  UseInterceptors,
} from '@nestjs/common';
import { CreateUserDto } from './dtos/createUser.dto';
import { GetUserParamDto } from './dtos/get-user-param.dto';
import { PatchUserDto } from './dtos/patch-user.dto';
import { UsersService } from './providers/users.service';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateUsersDto } from './dtos/createUsers.dto';
import { Auth } from '../auth/decorator/auth/auth.decorator';
import { AuthType } from '../auth/enums/auth-type.enum';
import { DataResponseInterceptor } from '../commotn/interceptors/data-response/data-response.interceptor';

@Controller('users')
@ApiTags('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('{/:id}')
  @ApiOperation({ summary: 'Fetches users' })
  @ApiResponse({
    status: 200,
    description: 'Users fetched successfully',
  })
  @ApiResponse({ status: 400, description: 'Что-то не прошло валидацию' })
  @ApiQuery({
    name: 'limit',
    type: 'number',
    required: false,
    description: 'The number users per page',
    example: '10',
  })
  @ApiQuery({
    name: 'page',
    type: 'number',
    required: false,
    description: 'The page number',
    example: '1',
  })
  @UseInterceptors(ClassSerializerInterceptor)
  // @UseInterceptors(DataResponseInterceptor)
  @Auth([AuthType.None])
  public getUsers(
    @Param() getUserParamDto: GetUserParamDto,
    @Query('page', ParseIntPipe, new DefaultValuePipe(1)) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    console.log("get users in controller");

    if (getUserParamDto.id) {
      return this.usersService.findById(getUserParamDto.id);
    } else {
      return this.usersService.findAll(getUserParamDto, page, limit);
    }
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Auth([AuthType.None])
  @Post()
  public createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.createUser(createUserDto);
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/create-many')
  public createManyUsers(@Body() createUsersDto: CreateUsersDto) {
    return this.usersService.createMany(createUsersDto);
  }

  @Patch()
  public patchUser(@Body() patchUserDto: PatchUserDto) {
    return 'All good';
  }
}
