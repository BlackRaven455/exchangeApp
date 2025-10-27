import {Component, OnInit} from '@angular/core';
import {ExchangeService, SupportCode} from '../services/exchange-service';
import {BehaviorSubject, combineLatest, map, Observable, switchMap} from 'rxjs';
import {AsyncPipe, DecimalPipe, NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  imports: [
    AsyncPipe,
    NgForOf,
    FormsModule,
    NgIf,
    DecimalPipe
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  supportCode$!: Observable<SupportCode[]>;


  from = 'USD';
  to = 'EUR';
  amount = 1;

  converted$!: Observable<{ rate: number; converted: number }>;

  private from$ = new BehaviorSubject<string>(this.from);
  private to$ = new BehaviorSubject<string>(this.to);
  private amount$ = new BehaviorSubject<number>(this.amount);

  constructor(private exchangeService: ExchangeService) {
  }

  ngOnInit(): void {
    this.supportCode$ = this.exchangeService.getSupportCode();

    this.converted$ = combineLatest([this.from$, this.to$, this.amount$]).pipe(
      switchMap(([from, to, amount]) =>
        this.exchangeService.getConversionRates(from).pipe(
          map(rates => {

            const rate = rates?.[to] ?? 0;
            const converted = +(rate * (amount || 0));
            return {rate, converted};
          })
        )
      )
    );
  }


  trackByCode(_index: number, item: SupportCode) {
    return item.code;
  }


  onFromChange(value: string) {
    this.from = value;
    this.from$.next(value);
  }

  onToChange(value: string) {
    this.to = value;
    this.to$.next(value);
  }

  onAmountChange(value: number) {
    this.amount = Number(value);
    this.amount$.next(this.amount);
  }

  swap() {
    const prevFrom = this.from;
    this.from = this.to;
    this.to = prevFrom;
    this.onFromChange(this.from);
    this.onToChange(this.to);
  }
}
