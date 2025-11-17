import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { CreateVehiclePayload, Vehicle } from '../vehicle.model';
import { VehiclesService } from '../vehicles.service';

@Component({
  selector: 'app-vehicle-list',
  templateUrl: './vehicle-list.component.html',
  styleUrls: ['./vehicle-list.component.scss'],
})
export class VehicleListComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  vehicles: Vehicle[] = [];
  filteredVehicles: Vehicle[] = [];
  loading = false;
  submitting = false;
  deletingId?: string;
  error?: string;
  success?: string;
  formMode: 'create' | 'edit' = 'create';
  private editingVehicleId?: string;

  readonly vehicleForm = this.fb.nonNullable.group({
    plate: ['', [Validators.required, Validators.pattern(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/i)]],
    chassis: ['', [Validators.required, Validators.pattern(/^[A-HJ-NPR-Z0-9]{17}$/i)]],
    renavam: ['', [Validators.required, Validators.pattern(/^[0-9]{9,11}$/)]],
    model: ['', [Validators.required]],
    brand: ['', [Validators.required]],
    year: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(1900), Validators.max(2100)],
    ],
  });

  readonly filterControl = this.fb.nonNullable.control('');

  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.filterControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilter());
    this.refresh();
  }

  refresh(): void {
    this.loading = true;
    this.vehiclesService
      .getVehicles()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
        }),
      )
      .subscribe({
        next: (vehicles) => {
          this.setVehicles(vehicles);
          this.error = undefined;
        },
        error: () => {
          this.error = 'Nao foi possivel carregar os veiculos. Tente novamente.';
        },
      });
  }

  submitVehicle(): void {
    if (this.vehicleForm.invalid) {
      this.vehicleForm.markAllAsTouched();
      return;
    }

    const payload = this.vehicleForm.getRawValue() as CreateVehiclePayload;
    this.submitting = true;
    this.success = undefined;

    const save$ =
      this.formMode === 'create' || !this.editingVehicleId
        ? this.vehiclesService.createVehicle(payload)
        : this.vehiclesService.updateVehicle(this.editingVehicleId, payload);

    save$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.submitting = false;
        }),
      )
      .subscribe({
        next: (vehicle) => {
          this.error = undefined;
          if (this.formMode === 'create') {
            this.success = 'Veiculo cadastrado com sucesso.';
            this.setVehicles([vehicle, ...this.vehicles]);
          } else {
            this.success = 'Veiculo atualizado com sucesso.';
            this.setVehicles(this.vehicles.map((item) => (item.id === vehicle.id ? vehicle : item)));
          }
          this.resetFormState();
        },
        error: () => {
          const action = this.formMode === 'create' ? 'cadastrar' : 'atualizar';
          this.error = `Nao foi possivel ${action} o veiculo. Verifique os dados e tente novamente.`;
        },
      });
  }

  startEdit(vehicle: Vehicle): void {
    this.formMode = 'edit';
    this.editingVehicleId = vehicle.id;
    this.vehicleForm.setValue({
      plate: vehicle.plate,
      chassis: vehicle.chassis,
      renavam: vehicle.renavam,
      model: vehicle.model,
      brand: vehicle.brand,
      year: vehicle.year,
    });
    this.vehicleForm.markAsPristine();
    this.success = undefined;
    this.error = undefined;
  }

  cancelEdit(): void {
    this.resetFormState();
  }

  deleteVehicle(vehicle: Vehicle): void {
    const confirmed = window.confirm(`Deseja realmente remover o veiculo ${vehicle.plate}?`);
    if (!confirmed) {
      return;
    }

    this.deletingId = vehicle.id;
    this.vehiclesService
      .deleteVehicle(vehicle.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.deletingId = undefined;
        }),
      )
      .subscribe({
        next: () => {
          this.success = `Veiculo ${vehicle.plate} removido.`;
          this.setVehicles(this.vehicles.filter((item) => item.id !== vehicle.id));
          if (this.editingVehicleId === vehicle.id) {
            this.resetFormState();
          }
        },
        error: () => {
          this.error = 'Nao foi possivel remover o veiculo. Tente novamente.';
        },
      });
  }

  trackByVehicleId(_: number, vehicle: Vehicle): string {
    return vehicle.id;
  }

  private setVehicles(vehicles: Vehicle[]): void {
    this.vehicles = vehicles;
    this.applyFilter();
  }

  private applyFilter(): void {
    const query = this.filterControl.value.trim().toLowerCase();
    if (!query) {
      this.filteredVehicles = [...this.vehicles];
      return;
    }

    this.filteredVehicles = this.vehicles.filter((vehicle) => {
      const haystack = [
        vehicle.plate,
        vehicle.model,
        vehicle.brand,
        vehicle.renavam,
        vehicle.chassis,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  private resetFormState(): void {
    this.formMode = 'create';
    this.editingVehicleId = undefined;
    this.vehicleForm.reset({
      plate: '',
      chassis: '',
      renavam: '',
      model: '',
      brand: '',
      year: new Date().getFullYear(),
    });
    this.vehicleForm.markAsPristine();
  }
}
