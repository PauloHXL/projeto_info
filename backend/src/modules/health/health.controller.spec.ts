import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  it('should return health payload', () => {
    const response = controller.getHealth();
    expect(response.status).toBe('ok');
    expect(response.timestamp).toBeDefined();
    expect(Number.isNaN(Date.parse(response.timestamp))).toBe(false);
  });
});
