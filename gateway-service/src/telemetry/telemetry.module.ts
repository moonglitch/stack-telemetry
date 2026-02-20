import { Module } from '@nestjs/common';
import { TelemetryController } from './telemetry.controller';
import { TelemetryService } from './telemetry.service';
import { KafkaProducer } from '../kafka/kafka.producer';

@Module({
  controllers: [TelemetryController],
  providers: [TelemetryService, KafkaProducer],
})
export class TelemetryModule {}
