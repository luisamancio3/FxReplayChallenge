import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  TradeOrder,
  CreateTradeOrderRequest,
  UpdateTradeOrderRequest,
  TradeOrderListResponse,
  TradeOrderQueryParams,
} from '../../shared/models/trade-order.model';

@Injectable()
export class TradeOrderService {
  private readonly baseUrl = `${environment.apiUrl}/trade_orders`;

  constructor(private http: HttpClient) {}

  getAll(params?: Partial<TradeOrderQueryParams>): Observable<TradeOrderListResponse> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page != null) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit != null) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    }
    return this.http.get<TradeOrderListResponse>(this.baseUrl, { params: httpParams });
  }

  getById(id: string): Observable<TradeOrder> {
    return this.http.get<TradeOrder>(`${this.baseUrl}/${id}`);
  }

  create(order: CreateTradeOrderRequest): Observable<TradeOrder> {
    return this.http.post<TradeOrder>(this.baseUrl, order);
  }

  update(id: string, body: UpdateTradeOrderRequest): Observable<TradeOrder> {
    return this.http.patch<TradeOrder>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: string): Observable<TradeOrder> {
    return this.http.delete<TradeOrder>(`${this.baseUrl}/${id}`);
  }
}
