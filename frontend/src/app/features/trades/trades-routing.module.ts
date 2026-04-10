import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TradeListComponent } from './trade-list/trade-list.component';
import { TradeCreateComponent } from './trade-create/trade-create.component';

const routes: Routes = [
  { path: '', component: TradeListComponent },
  { path: 'new', component: TradeCreateComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TradesRoutingModule {}
