import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const kafkaBrokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter(Boolean);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: process.env.KAFKA_CLIENT_ID ?? 'vehicle-processor',
        brokers: kafkaBrokers,
      },
      consumer: {
        groupId: process.env.KAFKA_GROUP_ID ?? 'vehicle-processor-group',
      },
    },
  });

  await app.listen();
  // eslint-disable-next-line no-console
  console.log('Vehicle processor microservice is running and listening to Kafka events');
}
bootstrap();
