import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { VehicleListComponent } from './vehicle-list.component';
import { VehiclesService } from '../vehicles.service';

describe('VehicleListComponent', () => {
  let component: VehicleListComponent;
  let fixture: ComponentFixture<VehicleListComponent>;
  let vehiclesService: jasmine.SpyObj<VehiclesService>;

  beforeEach(async () => {
    vehiclesService = jasmine.createSpyObj<VehiclesService>('VehiclesService', [
      'getVehicles',
      'createVehicle',
      'updateVehicle',
      'deleteVehicle',
    ]);
    vehiclesService.getVehicles.and.returnValue(of([]));
    vehiclesService.createVehicle.and.returnValue(of(mockVehicle()));
    vehiclesService.updateVehicle.and.callFake((id: string, payload) =>
      of({
        ...mockVehicle(),
        id,
        ...payload,
      }),
    );
    vehiclesService.deleteVehicle.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      declarations: [VehicleListComponent],
      imports: [ReactiveFormsModule],
      providers: [{ provide: VehiclesService, useValue: vehiclesService }],
    }).compileComponents();

    spyOn(window, 'confirm').and.returnValue(true);

    fixture = TestBed.createComponent(VehicleListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request vehicles on init', () => {
    expect(vehiclesService.getVehicles).toHaveBeenCalled();
  });

  it('should create a new vehicle when form is valid', () => {
    component.vehicleForm.setValue({
      plate: 'ABC1D23',
      chassis: '9BWZZZ377VT004251',
      renavam: '12345678901',
      model: 'Gol',
      brand: 'VW',
      year: 2024,
    });

    component.submitVehicle();

    expect(vehiclesService.createVehicle).toHaveBeenCalled();
    expect(component.vehicles.length).toBe(1);
  });

  it('should update a vehicle when editing', () => {
    const existing = {
      ...mockVehicle(),
      id: 'abc',
      model: 'Original',
    };
    (component as any).setVehicles([existing]);

    component.startEdit(existing);
    component.vehicleForm.patchValue({ model: 'Atualizado' });
    component.submitVehicle();

    expect(vehiclesService.updateVehicle).toHaveBeenCalledWith('abc', jasmine.objectContaining({ model: 'Atualizado' }));
    expect(component.vehicles[0].model).toBe('Atualizado');
  });

  it('should delete a vehicle after confirmation', () => {
    const existing = {
      ...mockVehicle(),
      id: 'to-delete',
    };
    (component as any).setVehicles([existing]);

    component.deleteVehicle(existing);

    expect(vehiclesService.deleteVehicle).toHaveBeenCalledWith('to-delete');
    expect(component.vehicles.length).toBe(0);
  });
});

function mockVehicle() {
  return {
    id: '1',
    plate: 'ABC1D23',
    chassis: '9BWZZZ377VT004251',
    renavam: '12345678901',
    model: 'Gol',
    brand: 'VW',
    year: 2024,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
