import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service';
import type { VehicleKafkaMessage } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @EventPattern('vehicle.events')
  async handleVehicleEvent(@Payload() payload: VehicleKafkaMessage) {
    await this.appService.processVehicleEvent(payload);
    return true;
  }
}
