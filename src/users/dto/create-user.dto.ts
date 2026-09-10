import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail({}, { message: 'email debe ser un correo valido' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'password debe tener al menos 6 caracteres' })
  password: string;

  @IsOptional()
  @IsBoolean()
  isNotificationEnabled?: boolean;
}
