import { Component, signal } from '@angular/core';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { OrdersComponent } from './features/orders/orders.component';
import { PlansComponent } from './features/plans/plans.component';
import { ResearchComponent } from './features/research/research.component';
import { SafetyComponent } from './features/safety/safety.component';
import { ScorecardComponent } from './features/scorecard/scorecard.component';
import { WatcherComponent } from './features/watcher/watcher.component';
import { TradeDeskDataService } from './services/trade-desk-data.service';

type DeskView = 'dashboard' | 'plans' | 'watcher' | 'orders' | 'scorecard' | 'research' | 'safety';

@Component({
  selector: 'app-root',
  imports: [
    DashboardComponent,
    OrdersComponent,
    PlansComponent,
    ResearchComponent,
    SafetyComponent,
    ScorecardComponent,
    WatcherComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly activeView = signal<DeskView>('dashboard');
  readonly mobileNavOpen = signal(false);
  readonly emergencyConfirmationOpen = signal(false);
  readonly closePositionsOnStop = signal(false);

  constructor(readonly desk: TradeDeskDataService) {}

  navigate(view: DeskView): void {
    this.activeView.set(view);
    this.mobileNavOpen.set(false);
  }

  toggleMobileNav(): void {
    this.mobileNavOpen.update(open => !open);
  }

  confirmEmergencyStop(): void {
    this.desk.activateEmergencyStop(this.closePositionsOnStop());
    this.emergencyConfirmationOpen.set(false);
    this.closePositionsOnStop.set(false);
  }
}
