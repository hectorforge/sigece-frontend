import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DerivacionList } from './derivacion-list';

describe('DerivacionList', () => {
  let component: DerivacionList;
  let fixture: ComponentFixture<DerivacionList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DerivacionList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DerivacionList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
