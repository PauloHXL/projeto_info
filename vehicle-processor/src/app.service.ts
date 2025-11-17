import { Injectable, Logger } from '@nestjs/common';

export interface VehicleKafkaMessage {
  type: string;
  data: Record<string, any>;
  sentAt?: string;
  processedAt?: string;
}

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private readonly processedEvents: VehicleKafkaMessage[] = [];

  async processVehicleEvent(message: VehicleKafkaMessage) {
    this.processedEvents.push({
      ...message,
      processedAt: new Date().toISOString(),
    });
    this.logger.log(
      `Processed ${message.type} event for vehicle ${message.data?.id ?? message.data?.plate ?? 'unknown'}`,
    );
  }

  getStats() {
    return {
      totalEvents: this.processedEvents.length,
      lastEvent: this.processedEvents.at(-1) ?? null,
    };
  }
}
