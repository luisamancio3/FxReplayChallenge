import { Component, OnInit } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { TradeOrderService } from '../../../core/services/trade-order.service';
import { TradeOrder } from '../../../shared/models/trade-order.model';
import { TradeDetailDialogComponent } from '../trade-detail-dialog/trade-detail-dialog.component';

@Component({
  selector: 'app-trade-list',
  templateUrl: './trade-list.component.html',
  styleUrls: ['./trade-list.component.scss'],
})
export class TradeListComponent implements OnInit {
  displayedColumns: string[] = [
    'pair',
    'side',
    'type',
    'amount',
    'price',
    'status',
    'category',
    'createdAt',
  ];

  trades: TradeOrder[] = [];
  totalItems = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  sortBy = 'createdAt';
  sortOrder: 'asc' | 'desc' = 'desc';

  loading = false;
  error = '';

  constructor(
    private tradeOrderService: TradeOrderService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.loadTrades();
  }

  loadTrades(): void {
    this.loading = true;
    this.error = '';
    this.tradeOrderService
      .getAll({
        page: this.pageIndex + 1,
        limit: this.pageSize,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder,
      })
      .subscribe({
        next: (response) => {
          this.trades = response.data;
          this.totalItems = response.total;
          this.loading = false;
        },
        error: (err) => {
          this.error = err?.error?.error || 'Failed to load trades';
          this.loading = false;
        },
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadTrades();
  }

  onSortChange(event: Sort): void {
    this.sortBy = event.active || 'createdAt';
    this.sortOrder = event.direction === 'asc' ? 'asc' : 'desc';
    this.pageIndex = 0;
    this.loadTrades();
  }

  onRowClick(trade: TradeOrder): void {
    const dialogRef = this.dialog.open(TradeDetailDialogComponent, {
      data: { tradeId: trade.id },
      width: '500px',
    });

    dialogRef.afterClosed().subscribe((updated) => {
      if (updated) {
        this.loadTrades();
      }
    });
  }
}
