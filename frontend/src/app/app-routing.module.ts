import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: 'trades', pathMatch: 'full' },
  {
    path: 'trades',
    loadChildren: () =>
      import('./features/trades/trades.module').then((m) => m.TradesModule),
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
