import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TradeOrderService } from '../../../core/services/trade-order.service';
import { TradeOrder, UpdateTradeOrderRequest } from '../../../shared/models/trade-order.model';

export interface TradeDetailDialogData {
  tradeId: string;
}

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
  selector: 'app-trade-detail-dialog',
  template: `
    <h2 mat-dialog-title>Trade Order Details</h2>
    <mat-dialog-content>
      <div *ngIf="loading" class="flex justify-center py-8">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="error" class="text-red-500 text-center py-8">{{ error }}</div>

      <!-- View mode -->
      <div *ngIf="trade && !loading && !editing" class="grid grid-cols-2 gap-4">
        <div class="text-gray-500 text-sm">ID</div>
        <div class="text-sm font-mono">{{ trade.id }}</div>

        <div class="text-gray-500 text-sm">Pair</div>
        <div class="font-medium">{{ trade.pair }}</div>

        <div class="text-gray-500 text-sm">Side</div>
        <div>
          <span [class]="trade.side === 'buy' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'">
            {{ trade.side | uppercase }}
          </span>
        </div>

        <div class="text-gray-500 text-sm">Type</div>
        <div>{{ trade.type | uppercase }}</div>

        <div class="text-gray-500 text-sm">Amount</div>
        <div>{{ trade.amount | number:'1.2-2' }}</div>

        <div class="text-gray-500 text-sm">Price</div>
        <div>{{ trade.price | number:'1.2-5' }}</div>

        <div class="text-gray-500 text-sm">Status</div>
        <div>
          <span class="px-2 py-1 rounded text-xs font-medium"
            [ngClass]="{
              'bg-green-100 text-green-800': trade.status === 'open',
              'bg-gray-100 text-gray-800': trade.status === 'cancelled',
              'bg-blue-100 text-blue-800': trade.status === 'executed'
            }">
            {{ trade.status | uppercase }}
          </span>
        </div>

        <div class="text-gray-500 text-sm">Category</div>
        <div>{{ trade.category }}</div>

        <div class="text-gray-500 text-sm">Created At</div>
        <div>{{ trade.createdAt | date:'medium' }}</div>

        <div class="text-gray-500 text-sm">Updated At</div>
        <div>{{ trade.updatedAt | date:'medium' }}</div>
      </div>

      <!-- Edit mode -->
      <form *ngIf="trade && !loading && editing" [formGroup]="editForm" class="flex flex-col gap-4">
        <div class="text-gray-500 text-sm mb-1">ID: <span class="font-mono">{{ trade.id }}</span></div>

        <mat-form-field appearance="outline">
          <mat-label>Pair</mat-label>
          <mat-select formControlName="pair">
            <mat-option *ngFor="let p of pairs" [value]="p.value">{{ p.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Side</mat-label>
          <mat-select formControlName="side">
            <mat-option *ngFor="let s of sides" [value]="s.value">{{ s.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Type</mat-label>
          <mat-select formControlName="type">
            <mat-option *ngFor="let t of types" [value]="t.value">{{ t.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Amount</mat-label>
          <input matInput type="number" formControlName="amount">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Price</mat-label>
          <input matInput type="number" formControlName="price">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option *ngFor="let st of statuses" [value]="st.value">{{ st.label }}</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <ng-container *ngIf="!editing">
        <button mat-button mat-dialog-close>Close</button>
        <button mat-raised-button color="warn" *ngIf="trade && !loading" [disabled]="deleting" (click)="onDelete()">
          {{ deleting ? 'Deleting...' : 'Delete' }}
        </button>
        <button mat-raised-button color="primary" *ngIf="trade && !loading" [disabled]="deleting" (click)="onEdit()">Edit</button>
      </ng-container>
      <ng-container *ngIf="editing">
        <button mat-button (click)="onCancelEdit()">Cancel</button>
        <button mat-raised-button color="primary" [disabled]="saving || editForm.invalid" (click)="onSave()">
          {{ saving ? 'Saving...' : 'Save' }}
        </button>
      </ng-container>
    </mat-dialog-actions>
  `,
})
export class TradeDetailDialogComponent implements OnInit {
  trade: TradeOrder | null = null;
  loading = false;
  error = '';
  editing = false;
  saving = false;
  deleting = false;
  updated = false;

  editForm!: FormGroup;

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
    private dialogRef: MatDialogRef<TradeDetailDialogComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) private data: TradeDetailDialogData,
  ) {
    this.editForm = this.fb.group({
      side: ['', Validators.required],
      type: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01), maxDecimalPlaces(2)]],
      price: [null, [Validators.required, Validators.min(0.00001), maxDecimalPlaces(5)]],
      pair: ['', Validators.required],
      status: ['', Validators.required],
    });

    this.dialogRef.beforeClosed().subscribe(() => {
      if (this.updated) {
        this.dialogRef.close(true);
      }
    });
  }

  ngOnInit(): void {
    this.loading = true;
    this.tradeOrderService.getById(this.data.tradeId).subscribe({
      next: (trade) => {
        this.trade = trade;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.error || 'Failed to load trade order';
        this.loading = false;
      },
    });
  }

  onEdit(): void {
    if (!this.trade) return;
    this.editForm.patchValue({
      side: this.trade.side,
      type: this.trade.type,
      amount: this.trade.amount,
      price: this.trade.price,
      pair: this.trade.pair,
      status: this.trade.status,
    });
    this.editing = true;
  }

  onCancelEdit(): void {
    this.editing = false;
  }

  onSave(): void {
    if (this.editForm.invalid || !this.trade) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const body: UpdateTradeOrderRequest = this.editForm.value;

    this.tradeOrderService.update(this.trade.id, body).subscribe({
      next: (updatedTrade) => {
        this.trade = updatedTrade;
        this.editing = false;
        this.saving = false;
        this.updated = true;
      },
      error: (err) => {
        this.error = err?.error?.error || 'Failed to update trade order';
        this.saving = false;
      },
    });
  }

  onDelete(): void {
    if (!this.trade || !confirm('Are you sure you want to delete this trade order?')) return;

    this.deleting = true;
    this.tradeOrderService.delete(this.trade.id).subscribe({
      next: () => {
        this.snackBar.open('Trade order deleted', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.error = err?.error?.error || 'Failed to delete trade order';
        this.deleting = false;
      },
    });
  }
}
