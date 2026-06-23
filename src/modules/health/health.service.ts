import { HealthRepository } from './health.repository.js';

export type HealthStatus = {
  status: 'ok';
  timestamp: string;
  uptimeSeconds: number;
  database: 'connected' | 'unavailable';
};

export class HealthService {
  constructor(private readonly healthRepository = new HealthRepository()) {}

  async getHealth(): Promise<HealthStatus> {
    let database: HealthStatus['database'] = 'connected';

    try {
      await this.healthRepository.checkDatabase();
    } catch {
      database = 'unavailable';
    }

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database,
    };
  }
}
