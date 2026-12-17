import {
  IsString,
  IsNotEmpty,
  MinLength,
  Matches,
} from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @Matches(/^[a-f0-9]{64}$/)
  token: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}