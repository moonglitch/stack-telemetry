/* eslint-disable */
import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Controller()
export class StatusController {
  constructor(private readonly redisService: RedisService) {}

  @Get('/status/:machine_id')
  async getStatus(@Param('machine_id') machineId: string) {
    const data = await this.redisService.getMachineStatus(machineId);

    if (!data) {
      throw new NotFoundException('Machine not found');
    }

    return data;
  }
}
