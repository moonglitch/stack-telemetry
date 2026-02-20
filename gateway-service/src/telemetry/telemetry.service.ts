import { Injectable } from '@nestjs/common';
import { KafkaProducer } from '../kafka/kafka.producer';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';

@Injectable()
export class TelemetryService {
  constructor(private readonly kafkaProducer: KafkaProducer) {}

  async handleTelemetry(data: CreateTelemetryDto) {
    await this.kafkaProducer.publish('telemetry.raw', data);
    return { status: 'published' };
  }
}
