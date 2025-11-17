import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/i, {
    message: 'plate must follow Mercosul format (e.g., ABC1D23)',
  })
  plate: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-HJ-NPR-Z0-9]{17}$/i, {
    message: 'chassis must contain 17 alphanumeric characters',
  })
  chassis: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9]{9,11}$/)
  renavam: string;

  @IsString()
  @IsNotEmpty()
  model: string;

  @IsString()
  @IsNotEmpty()
  brand: string;

  @IsInt()
  @Min(MIN_YEAR)
  @Max(MAX_YEAR)
  year: number;
}
