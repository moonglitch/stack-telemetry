/* eslint-disable */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KafkaProducer implements OnModuleInit {
  private producer;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const kafka = new Kafka({
      clientId: 'gateway',
      brokers: [this.configService.get<string>('KAFKA_BROKER')!],
      retry: {
        retries: 5,
      },
    });

    this.producer = kafka.producer();
    await this.producer.connect();
  }

  async publish(topic, message) {
    await this.producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
  }
}
