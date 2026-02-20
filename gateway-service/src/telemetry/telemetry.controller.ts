import { Body, Controller, Post } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';

@Controller('v1/telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post()
  async receive(@Body() body: CreateTelemetryDto) {
    return this.telemetryService.handleTelemetry(body);
  }
}
