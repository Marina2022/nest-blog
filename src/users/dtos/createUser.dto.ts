import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(96)
  name: string;

  @IsString()
  @MinLength(3)
  @MaxLength(96)
  @IsOptional()
  lastName?: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(96)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(96)
  @Matches(/^[a-zA-Z0-9]+$/, {
    message: 'Иди учи албанский',
  }) // регулярка для пароля, у ГПТ спроси
  password: string;

  @IsString()
  @IsOptional()
  googleId?: string;
}
