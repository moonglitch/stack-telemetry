/* eslint-disable */
import { Injectable } from '@nestjs/common';
import { InfluxDB, Point, WriteApi } from '@influxdata/influxdb-client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class InfluxService {
  private writeApi: WriteApi;

  constructor(private readonly configService: ConfigService) {
    // - pega variaveis do .env
    const url = this.configService.get<string>('INFLUX_URL')!;
    const token = this.configService.get<string>('INFLUX_TOKEN')!;
    const org = this.configService.get<string>('INFLUX_ORG')!;
    const bucket = this.configService.get<string>('INFLUX_BUCKET')!;

    const influxDB = new InfluxDB({ url, token });
    this.writeApi = influxDB.getWriteApi(org, bucket);
  }

  async writeTelemetry(data): Promise<void> {
    try {
      const point = new Point('telemetry')
        .tag('machine_id', data.machine_id)
        .floatField('lat', data.lat)
        .floatField('lng', data.lng)
        .floatField('speed', data.speed)
        .floatField('fuel', data.fuel)
        .timestamp(new Date());

      this.writeApi.writePoint(point);
      await this.writeApi.flush();

      console.log('(influxDB) resultado: ', point);
    } catch (error) {
      console.error('(influxdb) erro:', error);
    }
  }
}