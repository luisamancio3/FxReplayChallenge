import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TradeOrderService } from '../../../core/services/trade-order.service';
import { CreateTradeOrderRequest } from '../../../shared/models/trade-order.model';

function maxDecimalPlaces(max: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value == null || control.value === '') return null;
    const parts = String(control.value).split('.');
    if (parts.length === 2 && parts[1].length > max) {
      return { maxDecimals: { max, actual: parts[1].length } };
    }
    return null;
  };
}

@Component({
  selector: 'app-trade-create',
  templateUrl: './trade-create.component.html',
  styleUrls: ['./trade-create.component.scss'],
})
export class TradeCreateComponent {
  form: FormGroup;
  submitting = false;

  sides = [
    { value: 'buy', label: 'Buy' },
    { value: 'sell', label: 'Sell' },
  ];

  types = [
    { value: 'limit', label: 'Limit' },
    { value: 'market', label: 'Market' },
    { value: 'stop', label: 'Stop' },
  ];

  pairs = [
    { value: 'BTCUSD', label: 'BTC/USD' },
    { value: 'EURUSD', label: 'EUR/USD' },
    { value: 'ETHUSD', label: 'ETH/USD' },
  ];

  statuses = [
    { value: 'open', label: 'Open' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'executed', label: 'Executed' },
  ];

  constructor(
    private fb: FormBuilder,
    private tradeOrderService: TradeOrderService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      side: ['', Validators.required],
      type: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01), maxDecimalPlaces(2)]],
      price: [null, [Validators.required, Validators.min(0.00001), maxDecimalPlaces(5)]],
      pair: ['', Validators.required],
      status: ['open'],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const request: CreateTradeOrderRequest = this.form.value;

    this.tradeOrderService.create(request).subscribe({
      next: () => {
        this.snackBar.open('Trade order created successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/trades']);
      },
      error: (err) => {
        const message = err?.error?.error || 'Failed to create trade order';
        this.snackBar.open(message, 'Close', { duration: 5000 });
        this.submitting = false;
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/trades']);
  }
}
