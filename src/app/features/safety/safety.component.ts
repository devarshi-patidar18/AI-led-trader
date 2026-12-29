import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TradeDeskDataService } from '../../services/trade-desk-data.service';

@Component({
  selector: 'app-safety',
  imports: [FormsModule],
  templateUrl: './safety.component.html'
})
export class SafetyComponent {
  maxDailyLoss = 5000;
  maxInvestment = 15000;
  maxOpenTrades = 5;
  blockDuplicateOrders = true;
  pauseAfterLosses = true;
  syncedAt = 'Last synced just now';

  constructor(private readonly desk: TradeDeskDataService) {}

  refreshConnection(): void {
    this.syncedAt = `Last synced at ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    this.desk.notify('Groww account connection refreshed.', 'success');
  }

  saveSettings(): void {
    this.desk.saveSafetySettings();
  }
}
