import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class CreateToDo {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @IsNotEmpty()
  @IsDateString()
  endDate: string;
}
