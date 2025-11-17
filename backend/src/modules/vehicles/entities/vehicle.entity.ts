import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'vehicles' })
@Unique('UQ_vehicle_plate', ['plate'])
@Unique('UQ_vehicle_chassis', ['chassis'])
@Unique('UQ_vehicle_renavam', ['renavam'])
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 7 })
  plate: string;

  @Column({ length: 17 })
  chassis: string;

  @Column({ length: 11 })
  renavam: string;

  @Column({ length: 80 })
  model: string;

  @Column({ length: 80 })
  brand: string;

  @Column({ type: 'int' })
  year: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
