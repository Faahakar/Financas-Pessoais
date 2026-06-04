import { IsString, IsEnum, IsOptional } from 'class-validator';
import { TransactionType } from '../../common/transaction-type.enum';

export class CreateCategoryDto {
  @IsString()
  name: string;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  icon?: string;
}
