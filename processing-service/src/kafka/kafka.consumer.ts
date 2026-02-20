/* eslint-disable */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka } from 'kafkajs';

import { InfluxService } from '../influx/influx.service';
import { RedisService } from 'src/redis/redis.service';
import { NotificationService } from 'src/notification/notification.service';

@Injectable()
export class KafkaConsumer implements OnModuleInit {

  constructor(
    private readonly configService: ConfigService,
    private readonly influxService: InfluxService,
    private readonly redisService: RedisService,
    private readonly notificationsService: NotificationService,
  ) {}

  async onModuleInit(): Promise<void> {
    const kafka = new Kafka({
      clientId: 'processing-service',
      brokers: [this.configService.get<string>('KAFKA_BROKER')!],
    });

    const consumer = kafka.consumer({
      groupId: this.configService.get<string>('KAFKA_GROUP_ID')!,
    });

    await consumer.connect();
    await consumer.subscribe({
      topic: this.configService.get<string>('KAFKA_TOPIC')!,
      fromBeginning: true,
    });

    await consumer.run({
      eachMessage: async ({ message }) => {
        const value = message.value?.toString();
        if (!value) return;

        const parsed = JSON.parse(value);
        // - envio para InfluxDB
        await this.influxService.writeTelemetry(parsed);
        // - envio para Redis
        await this.redisService.setMachineStatus(parsed.machine_id, parsed);
        // - notificação logada no mongoDB (SE speed passar de 80)
        if (parsed.speed > 80) {
          await this.notificationsService.createAlert(parsed);
          console.log('🚨 Alerta salvo no Mongo');
        }
        console.log('dado enviado para o InfluxDB', parsed);
      },
    });
  }
}