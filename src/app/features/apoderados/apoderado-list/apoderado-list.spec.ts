import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApoderadoList } from './apoderado-list';

describe('ApoderadoList', () => {
  let component: ApoderadoList;
  let fixture: ComponentFixture<ApoderadoList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApoderadoList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ApoderadoList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
