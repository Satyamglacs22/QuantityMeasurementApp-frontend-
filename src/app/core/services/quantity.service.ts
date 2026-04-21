import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ArithmeticRequest, ConvertRequest, QuantityInputRequest,
  QuantityMeasurementResponse
} from '../models/quantity.model';

@Injectable({ providedIn: 'root' })
export class QuantityService {
  private readonly baseUrl = `${environment.apiBaseUrl}/quantities`;

  constructor(private http: HttpClient) {}

  // ── Operations ──

  compare(payload: QuantityInputRequest): Observable<QuantityMeasurementResponse> {
    return this.http.post<QuantityMeasurementResponse>(`${this.baseUrl}/compare`, payload);
  }

  convert(payload: ConvertRequest): Observable<QuantityMeasurementResponse> {
    return this.http.post<QuantityMeasurementResponse>(`${this.baseUrl}/convert`, payload);
  }

  add(payload: ArithmeticRequest): Observable<QuantityMeasurementResponse> {
    return this.http.post<QuantityMeasurementResponse>(`${this.baseUrl}/add`, payload);
  }

  subtract(payload: ArithmeticRequest): Observable<QuantityMeasurementResponse> {
    return this.http.post<QuantityMeasurementResponse>(`${this.baseUrl}/subtract`, payload);
  }

  divide(payload: QuantityInputRequest): Observable<QuantityMeasurementResponse> {
    return this.http.post<QuantityMeasurementResponse>(`${this.baseUrl}/divide`, payload);
  }

  // ── History ──

  getHistoryByOperation(operation: string): Observable<QuantityMeasurementResponse[]> {
    return this.http.get<QuantityMeasurementResponse[]>(`${this.baseUrl}/history/operation/${operation}`);
  }

  getHistoryByType(type: string): Observable<QuantityMeasurementResponse[]> {
    return this.http.get<QuantityMeasurementResponse[]>(`${this.baseUrl}/history/type/${type}`);
  }

  getErrorHistory(): Observable<QuantityMeasurementResponse[]> {
    return this.http.get<QuantityMeasurementResponse[]>(`${this.baseUrl}/history/errored`);
  }

  getOperationCount(operation: string): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count/${operation}`);
  }
}
