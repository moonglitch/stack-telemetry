/* eslint-disable */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { KafkaConsumer } from './kafka/kafka.consumer';
import { InfluxService } from './influx/influx.service';
import { RedisService } from './redis/redis.service';
import { HistoryService } from './history/history.service';

import { NotificationsModule } from './notification/notification.module';
import { StatusController } from './status/status.controller';
import { HistoryController } from './history/history.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URI'),
      }),
    }),
    //- Aplication Modules:
    NotificationsModule
  ],
  providers: [
    KafkaConsumer,
    InfluxService,
    RedisService,
    HistoryService
  ],
  controllers: [
    //- Application controllers:
    StatusController,
    HistoryController
  ]
})
export class AppModule {}
