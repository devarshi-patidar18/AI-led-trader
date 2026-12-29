import { DecimalPipe } from '@angular/common';
import { Component, output, signal } from '@angular/core';
import { TradeDeskDataService, TradeMode } from '../../services/trade-desk-data.service';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  readonly navigate = output<'plans' | 'research'>();
  readonly positionFilter = signal<'All' | TradeMode>('All');

  constructor(readonly desk: TradeDeskDataService) {}

  visiblePositions() {
    return this.desk.positions().filter(position =>
      this.positionFilter() === 'All' || position.mode === this.positionFilter()
    );
  }

  money(value: number): string {
    return `${value >= 0 ? '+' : '-'}₹${Math.abs(value).toLocaleString('en-IN')}`;
  }
}
