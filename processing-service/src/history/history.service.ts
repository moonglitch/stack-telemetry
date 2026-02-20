/* eslint-disable */
import { Injectable } from '@nestjs/common';
import { InfluxDB } from '@influxdata/influxdb-client';

@Injectable()
export class HistoryService {
  private queryApi;

  constructor() {
    const influx = new InfluxDB({
      url: process.env.INFLUX_URL!,
      token: process.env.INFLUX_TOKEN,
    });

    this.queryApi = influx.getQueryApi(process.env.INFLUX_ORG!);
  }

  async getDailyAverage(machineId: string) {
    const fluxQuery = `
      from(bucket: "${process.env.INFLUX_BUCKET}")
        |> range(start: today())
        |> filter(fn: (r) => r._measurement == "telemetry")
        |> filter(fn: (r) => r.machine_id == "${machineId}")
        |> filter(fn: (r) => r._field == "speed")
        |> mean()
    `;
    // - Query no Padrão do InfluxDB para a coleta dos logs armazenados (filtrando por measurement, machine_id e speed)

    return new Promise((resolve, reject) => {
      let result = null;

      this.queryApi.queryRows(fluxQuery, {
        next: (row, tableMeta) => {
          const o = tableMeta.toObject(row);
          result = o._value;
        },
        error: reject,
        complete: () => resolve(result),
      });
    });
  }
}