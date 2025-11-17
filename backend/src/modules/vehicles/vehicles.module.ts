import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaModule } from '../kafka/kafka.module';
import { VehiclesController } from './controllers/vehicles.controller';
import { Vehicle } from './entities/vehicle.entity';
import { VehiclesSeedService } from './services/vehicles-seed.service';
import { VehiclesService } from './services/vehicles.service';

@Module({
  imports: [TypeOrmModule.forFeature([Vehicle]), KafkaModule],
  controllers: [VehiclesController],
  providers: [VehiclesService, VehiclesSeedService],
  exports: [VehiclesService],
})
export class VehiclesModule {}
