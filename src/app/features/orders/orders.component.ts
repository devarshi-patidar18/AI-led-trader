import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Order, TradeDeskDataService, TradeMode } from '../../services/trade-desk-data.service';

@Component({
  selector: 'app-orders',
  imports: [FormsModule],
  templateUrl: './orders.component.html'
})
export class OrdersComponent {
  timeFilter: 'ALL' | 'TODAY' = 'ALL';
  modeFilter: 'ALL' | TradeMode = 'ALL';
  statusFilter: 'ALL' | Order['status'] = 'ALL';
  search = '';

  constructor(readonly desk: TradeDeskDataService) {}

  visibleOrders(): Order[] {
    const query = this.search.trim().toUpperCase();
    return this.desk.orders().filter(order =>
      (this.timeFilter === 'ALL' || order.day === this.timeFilter) &&
      (this.modeFilter === 'ALL' || order.mode === this.modeFilter) &&
      (this.statusFilter === 'ALL' || order.status === this.statusFilter) &&
      (!query || order.stock.includes(query))
    );
  }

  exportOrders(): void {
    const rows = [['Time', 'Stock', 'Side', 'Quantity', 'Price', 'Mode', 'Status', 'Notes'],
      ...this.visibleOrders().map(order => [order.time, order.stock, order.side, String(order.qty), order.price, order.mode, order.status, order.notes])];
    const csv = rows.map(row => row.map(value => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tradedesk-orders.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.desk.notify('Order history exported as CSV.', 'success');
  }
}
