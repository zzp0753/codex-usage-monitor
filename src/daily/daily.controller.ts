import { Controller, Get, Query } from '@nestjs/common';
import { DailyService, DailyUsageStat } from './daily.service';

@Controller('/api/daily')
export class DailyController {
  constructor(private readonly dailyService: DailyService) {}

  @Get()
  async getDaily(@Query('days') days?: string): Promise<DailyUsageStat[]> {
    const parsedDays = days ? Number.parseInt(days, 10) : undefined;
    const normalizedDays =
      Number.isFinite(parsedDays) && parsedDays && parsedDays > 0
        ? parsedDays
        : undefined;
    return this.dailyService.getDailyUsage(normalizedDays);
  }
}
