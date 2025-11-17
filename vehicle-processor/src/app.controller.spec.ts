import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('vehicle events', () => {
    it('should delegate processing to service', async () => {
      const spy = jest.spyOn(appService, 'processVehicleEvent').mockResolvedValue();
      const payload = { type: 'vehicle.created', data: { id: '1' } };

      await appController.handleVehicleEvent(payload);

      expect(spy).toHaveBeenCalledWith(payload);
    });
  });
});
