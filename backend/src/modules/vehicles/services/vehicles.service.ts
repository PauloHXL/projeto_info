import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KafkaProducerService } from '../../kafka/kafka-producer.service';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { Vehicle } from '../entities/vehicle.entity';

@Injectable()
export class VehiclesService {
  private readonly logger = new Logger(VehiclesService.name);

  constructor(
    @InjectRepository(Vehicle)
    private readonly vehiclesRepository: Repository<Vehicle>,
    private readonly kafkaProducer: KafkaProducerService,
  ) {}

  async create(createVehicleDto: CreateVehicleDto) {
    const vehicle = this.vehiclesRepository.create(this.normalizeInput(createVehicleDto));
    try {
      const savedVehicle = await this.vehiclesRepository.save(vehicle);
      await this.kafkaProducer.emitVehicleEvent('vehicle.created', savedVehicle);
      return savedVehicle;
    } catch (error) {
      this.handlePersistenceError(error);
    }
  }

  findAll() {
    return this.vehiclesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const vehicle = await this.vehiclesRepository.findOne({ where: { id } });
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with id ${id} not found`);
    }
    return vehicle;
  }

  async update(id: string, updateVehicleDto: UpdateVehicleDto) {
    const vehicle = await this.findOne(id);
    const updatedPayload = this.normalizeInput(updateVehicleDto);
    Object.assign(vehicle, updatedPayload);

    try {
      const savedVehicle = await this.vehiclesRepository.save(vehicle);
      await this.kafkaProducer.emitVehicleEvent('vehicle.updated', savedVehicle);
      return savedVehicle;
    } catch (error) {
      this.handlePersistenceError(error);
    }
  }

  async remove(id: string) {
    const vehicle = await this.findOne(id);
    await this.vehiclesRepository.remove(vehicle);
    await this.kafkaProducer.emitVehicleEvent('vehicle.deleted', {
      id: vehicle.id,
      plate: vehicle.plate,
    });
    this.logger.log(`Vehicle ${id} removed`);
  }

  private normalizeInput(input: Partial<CreateVehicleDto>): Partial<Vehicle> {
    const payload: Partial<Vehicle> = { ...input };
    if (payload.plate) {
      payload.plate = payload.plate.toUpperCase();
    }
    if (payload.chassis) {
      payload.chassis = payload.chassis.toUpperCase();
    }
    return payload;
  }

  private handlePersistenceError(error: unknown): never {
    const duplicateErrorCode = '23505';
    if (
      typeof error === 'object' &&
      error &&
      'driverError' in error &&
      (error as any).driverError?.code === duplicateErrorCode
    ) {
      throw new ConflictException('Vehicle with same identifiers already exists');
    }

    const normalizedError = error instanceof Error ? error : new Error(String(error));
    this.logger.error('Unexpected database error while persisting vehicle', normalizedError.stack);
    throw normalizedError;
  }
}
