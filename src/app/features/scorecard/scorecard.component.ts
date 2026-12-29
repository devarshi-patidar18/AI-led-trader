import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TradeDeskDataService } from '../../services/trade-desk-data.service';

@Component({
  selector: 'app-scorecard',
  imports: [DecimalPipe],
  templateUrl: './scorecard.component.html'
})
export class ScorecardComponent {
  constructor(readonly desk: TradeDeskDataService) {}
}
