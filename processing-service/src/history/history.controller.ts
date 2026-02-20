import { Controller, Get, Param } from '@nestjs/common';
import { HistoryService } from './history.service';

@Controller()
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get('/history/:machine_id')
  async getHistory(@Param('machine_id') machineId: string) {
    const avg = await this.historyService.getDailyAverage(machineId);

    return {
      machine_id: machineId,
      average_speed_today: avg ?? 0,
    };
  }
}
