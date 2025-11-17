export interface Vehicle {
  id: string;
  plate: string;
  chassis: string;
  renavam: string;
  model: string;
  brand: string;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehiclePayload {
  plate: string;
  chassis: string;
  renavam: string;
  model: string;
  brand: string;
  year: number;
}

export type UpdateVehiclePayload = Partial<CreateVehiclePayload>;
