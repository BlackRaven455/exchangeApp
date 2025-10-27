import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {catchError, map, Observable, of, tap} from 'rxjs';
import {EXCHANGE_API_KEY, EXCHANGE_API_URL} from '../const';


export interface SupportCodeResponseRaw {
  supported_codes: [string, string][];
}

export interface SupportCode {
  code: string;
  fullName: string;
}

export interface ConversionRatesResponse {
  result?: string;
  base_code: string;
  conversion_rates: Record<string, number>;
}

@Injectable({
  providedIn: 'root'
})
export class ExchangeService {
  private ratesCache = new Map<string, { ts: number; rates: Record<string, number> }>();
  private readonly CACHE_TTL = 5 * 60 * 1000;

  constructor(private http: HttpClient) {
  }

  getSupportCode(): Observable<SupportCode[]> {
    return this.http
      .get<SupportCodeResponseRaw>(`${EXCHANGE_API_URL}/${EXCHANGE_API_KEY}/codes`)
      .pipe(map(res => (res?.supported_codes || []).map(([code, fullName]) => ({code, fullName}))));
  }

  getConversionRates(currency: string): Observable<Record<string, number>> {
    const cache = this.ratesCache.get(currency);
    const now = Date.now();
    if (cache && now - cache.ts < this.CACHE_TTL) {
      return of(cache.rates);
    }

    const url = `${EXCHANGE_API_URL}/${EXCHANGE_API_KEY}/latestgti /${currency}`;
    return this.http.get<ConversionRatesResponse>(url).pipe(
      map(res => {
        return res?.conversion_rates ?? {};
      }),
      tap(rates => this.ratesCache.set(currency, {ts: Date.now(), rates})),
      catchError(err => {
        console.error('getConversionRates error', err);
        return of({} as Record<string, number>);
      })
    );
  }
}
