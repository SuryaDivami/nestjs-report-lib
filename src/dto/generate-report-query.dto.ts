import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GenerateReportQueryDto {
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @Min(1)
  page: number = 1;

  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @Min(0)
  limit: number = 10;

  @IsOptional()
  @IsString()
  sort?: string;
}
