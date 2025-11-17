import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KafkaProducerService } from '../../kafka/kafka-producer.service';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { Vehicle } from '../entities/vehicle.entity';
import { VehiclesService } from './vehicles.service';

const createDto: CreateVehicleDto = {
  plate: 'abc1d23',
  chassis: '9BWZZZ377VT004251',
  renavam: '12345678901',
  brand: 'VW',
  model: 'Gol',
  year: 2024,
};

describe('VehiclesService', () => {
  let service: VehiclesService;
  let repository: jest.Mocked<Repository<Vehicle>>;
  let kafka: KafkaProducerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        {
          provide: getRepositoryToken(Vehicle),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: KafkaProducerService,
          useValue: {
            emitVehicleEvent: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
    repository = module.get(getRepositoryToken(Vehicle));
    kafka = module.get(KafkaProducerService);
  });

  it('should create a vehicle and emit event', async () => {
    const savedVehicle = { id: '1', ...createDto, plate: 'ABC1D23' } as Vehicle;
    repository.create.mockReturnValue(savedVehicle);
    repository.save.mockResolvedValue(savedVehicle);

    const result = await service.create(createDto);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ plate: 'ABC1D23', chassis: '9BWZZZ377VT004251' }),
    );
    expect(result).toEqual(savedVehicle);
    expect(kafka.emitVehicleEvent).toHaveBeenCalledWith('vehicle.created', savedVehicle);
  });

  it('should throw conflict exception on duplicate vehicle', async () => {
    repository.create.mockReturnValue(createDto as unknown as Vehicle);
    repository.save.mockRejectedValue({ driverError: { code: '23505' } });

    await expect(service.create(createDto)).rejects.toThrow(ConflictException);
  });

  it('should find one vehicle', async () => {
    const vehicle = { id: '1' } as Vehicle;
    repository.findOne.mockResolvedValue(vehicle);

    await expect(service.findOne('1')).resolves.toEqual(vehicle);
  });

  it('should throw when vehicle not found', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
  });

  it('should update vehicle and emit event', async () => {
    const vehicle = {
      id: '1',
      plate: 'ABC1D23',
      chassis: '9BWZZZ377VT004251',
      renavam: '123',
      brand: 'VW',
      model: 'Gol',
      year: 2024,
    } as Vehicle;
    const updateDto: UpdateVehicleDto = {
      model: 'T-Cross',
    };
    repository.findOne.mockResolvedValue(vehicle);
    repository.save.mockResolvedValue({ ...vehicle, ...updateDto });

    const result = await service.update('1', updateDto);

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ model: 'T-Cross' }));
    expect(result.model).toEqual('T-Cross');
    expect(kafka.emitVehicleEvent).toHaveBeenCalledWith('vehicle.updated', expect.any(Object));
  });

  it('should remove vehicle and emit delete event', async () => {
    const vehicle = { id: '1', plate: 'ABC1D23' } as Vehicle;
    repository.findOne.mockResolvedValue(vehicle);

    await service.remove('1');

    expect(repository.remove).toHaveBeenCalledWith(vehicle);
    expect(kafka.emitVehicleEvent).toHaveBeenCalledWith('vehicle.deleted', expect.objectContaining({ id: '1' }));
  });
});
