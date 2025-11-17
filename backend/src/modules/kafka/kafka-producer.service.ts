import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerService.name);
  private readonly kafka: Kafka;
  private readonly producer: Producer;
  private readonly topic: string;

  constructor(private readonly configService: ConfigService) {
    const brokersConfig = this.configService.get<string>('KAFKA_BROKERS');
    const brokers = (brokersConfig ?? 'localhost:9092')
      .split(',')
      .map((broker) => broker.trim())
      .filter(Boolean);

    this.kafka = new Kafka({
      clientId: this.configService.get<string>('KAFKA_CLIENT_ID', 'vehicle-backend'),
      brokers,
    });

    this.producer = this.kafka.producer();
    this.topic = this.configService.get<string>('KAFKA_VEHICLE_TOPIC', 'vehicle.events');
  }

  async onModuleInit() {
    try {
      await this.producer.connect();
      this.logger.log(`Kafka producer connected. Topic: ${this.topic}`);
    } catch (error) {
      this.logger.error('Failed to connect Kafka producer', error instanceof Error ? error.stack : String(error));
    }
  }

  async emitVehicleEvent(eventType: string, payload: unknown) {
    try {
      await this.producer.send({
        topic: this.topic,
        messages: [
          {
            value: JSON.stringify({
              type: eventType,
              data: payload,
              sentAt: new Date().toISOString(),
            }),
          },
        ],
      });
    } catch (error) {
      this.logger.error('Failed to emit Kafka message', error instanceof Error ? error.stack : String(error));
    }
  }

  async onModuleDestroy() {
    await this.producer.disconnect();
  }
}
