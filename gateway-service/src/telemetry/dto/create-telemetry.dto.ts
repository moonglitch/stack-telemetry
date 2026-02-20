import { IsNumber, IsString } from 'class-validator';

export class CreateTelemetryDto {
  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsNumber()
  speed: number;

  @IsNumber()
  fuel: number;

  @IsString()
  machine_id: string;

  @IsNumber()
  timestamp: number;
}
