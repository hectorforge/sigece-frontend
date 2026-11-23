import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GravedadChip } from './gravedad-chip';

describe('GravedadChip', () => {
  let component: GravedadChip;
  let fixture: ComponentFixture<GravedadChip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [GravedadChip] }).compileComponents();

    fixture = TestBed.createComponent(GravedadChip);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('valor', 'LEVE');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
