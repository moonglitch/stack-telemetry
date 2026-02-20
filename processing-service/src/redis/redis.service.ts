/* eslint-disable */
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      // - local, usa localhost
      // - via Docker, usa redis
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
    });

    this.client.on('connect', () => {
      console.log('(redis) conectado');
    });

    this.client.on('error', (err) => {
      console.error('(redis) erro:', err);
    });
  }

  async setMachineStatus(machineId: string, data: any) {
    const result = await this.client.set(
      `machine:${machineId}`,
      JSON.stringify(data),
    );

    console.log('(redis) resultado:', result);
  }

  async getMachineStatus(machineId: string) {
    const data = await this.client.get(`machine:${machineId}`);
    return data ? JSON.parse(data) : null;
  }
}