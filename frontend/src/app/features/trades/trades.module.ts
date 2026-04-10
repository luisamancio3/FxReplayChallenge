import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { TradesRoutingModule } from './trades-routing.module';
import { TradeListComponent } from './trade-list/trade-list.component';
import { TradeCreateComponent } from './trade-create/trade-create.component';
import { TradeDetailDialogComponent } from './trade-detail-dialog/trade-detail-dialog.component';
import { TradeOrderService } from '../../core/services/trade-order.service';

@NgModule({
  declarations: [TradeListComponent, TradeCreateComponent, TradeDetailDialogComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TradesRoutingModule,
    MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatPaginatorModule,
    MatDialogModule,
    MatProgressSpinnerModule,
  ],
  providers: [TradeOrderService],
})
export class TradesModule {}
