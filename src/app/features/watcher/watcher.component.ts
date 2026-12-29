import { Component } from '@angular/core';
import { TradeDeskDataService } from '../../services/trade-desk-data.service';

@Component({
  selector: 'app-watcher',
  templateUrl: './watcher.component.html'
})
export class WatcherComponent {
  constructor(readonly desk: TradeDeskDataService) {}
}
