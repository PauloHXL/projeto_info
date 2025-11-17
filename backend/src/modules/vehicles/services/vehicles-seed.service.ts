import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../entities/vehicle.entity';

type SeedVehicle = Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>;

@Injectable()
export class VehiclesSeedService implements OnModuleInit {
  private readonly logger = new Logger(VehiclesSeedService.name);

  constructor(
    @InjectRepository(Vehicle)
    private readonly vehiclesRepository: Repository<Vehicle>,
  ) {}

  async onModuleInit() {
    const existingVehicles = await this.vehiclesRepository.count();
    if (existingVehicles > 0) {
      return;
    }

    const seedVehicles: SeedVehicle[] = [
      {
        plate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        model: 'Gol 1.6',
        brand: 'Volkswagen',
        year: 2022,
      },
      {
        plate: 'BRA2E11',
        chassis: '8AFZZZ377VT004252',
        renavam: '22345678901',
        model: 'Onix LT',
        brand: 'Chevrolet',
        year: 2023,
      },
      {
        plate: 'CAR3F45',
        chassis: '9BDZZZ377VT004253',
        renavam: '32345678901',
        model: 'HB20 Vision',
        brand: 'Hyundai',
        year: 2021,
      },
      {
        plate: 'SUV4G67',
        chassis: '9BGZZZ377VT004254',
        renavam: '42345678901',
        model: 'Compass Limited',
        brand: 'Jeep',
        year: 2024,
      },
      {
        plate: 'LUX5H89',
        chassis: '9BRZZZ377VT004255',
        renavam: '52345678901',
        model: 'Corolla Altis',
        brand: 'Toyota',
        year: 2020,
      },
      {
        plate: 'URB6J10',
        chassis: '9BMZZZ377VT004256',
        renavam: '62345678901',
        model: 'Civic Touring',
        brand: 'Honda',
        year: 2019,
      },
      {
        plate: 'PIC7K32',
        chassis: '9BPZZZ377VT004257',
        renavam: '72345678901',
        model: 'Strada Volcano',
        brand: 'Fiat',
        year: 2022,
      },
      {
        plate: 'ELC8L54',
        chassis: '9BSZZZ377VT004258',
        renavam: '82345678901',
        model: 'Bolt EUV',
        brand: 'Chevrolet',
        year: 2021,
      },
      {
        plate: 'HBR9M76',
        chassis: '9BTZZZ377VT004259',
        renavam: '92345678901',
        model: 'iX3',
        brand: 'BMW',
        year: 2023,
      },
      {
        plate: 'TRK0N98',
        chassis: '9BUZZZ377VT004260',
        renavam: '10345678901',
        model: 'Hilux SRX',
        brand: 'Toyota',
        year: 2022,
      },
    ];

    const entities = seedVehicles.map((vehicle) =>
      this.vehiclesRepository.create({
        ...vehicle,
        plate: vehicle.plate.toUpperCase(),
        chassis: vehicle.chassis.toUpperCase(),
      }),
    );

    await this.vehiclesRepository.save(entities);
    this.logger.log(`Seeded ${entities.length} vehicles for initial data set`);
  }
}
