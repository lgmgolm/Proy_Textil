import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SeguimientoAdminComponent } from './seguimiento-admin.component';

describe('SeguimientoAdminComponent', () => {
  let component: SeguimientoAdminComponent;
  let fixture: ComponentFixture<SeguimientoAdminComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SeguimientoAdminComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SeguimientoAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
