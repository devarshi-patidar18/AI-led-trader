import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlanStage, TradeDeskDataService, TradingPlan } from '../../services/trade-desk-data.service';

type PlanFilter = 'ALL' | PlanStage;

@Component({
  selector: 'app-plans',
  imports: [DecimalPipe, FormsModule],
  templateUrl: './plans.component.html'
})
export class PlansComponent {
  readonly filters: { label: string; value: PlanFilter }[] = [
    { label: 'All plans', value: 'ALL' },
    { label: 'Live', value: 'LIVE' },
    { label: 'Ready for live', value: 'READY' },
    { label: 'Practice', value: 'PRACTICE' },
    { label: 'Draft', value: 'DRAFT' }
  ];
  readonly activeFilter = signal<PlanFilter>('ALL');
  readonly createDialogOpen = signal(false);
  readonly selectedPlan = signal<TradingPlan | null>(null);
  readonly approvalConfirmed = signal(false);
  newPlanName = '';
  newPlanStocks = '';

  constructor(readonly desk: TradeDeskDataService) {}

  visiblePlans(): TradingPlan[] {
    return this.desk.plans().filter(plan => this.activeFilter() === 'ALL' || plan.stage === this.activeFilter());
  }

  openChecklist(plan: TradingPlan): void {
    this.selectedPlan.set(plan);
    this.approvalConfirmed.set(false);
  }

  canApprove(): boolean {
    const plan = this.selectedPlan();
    return !!plan && !this.desk.emergencyStop() && plan.rules.every(rule => rule.status === 'PASS') && this.approvalConfirmed();
  }

  allRulesPass(plan: TradingPlan): boolean {
    return plan.rules.every(rule => rule.status === 'PASS');
  }

  approvePlan(): void {
    const plan = this.selectedPlan();
    if (!plan || !this.canApprove()) return;
    this.desk.activatePlan(plan.id);
    this.selectedPlan.set(null);
  }

  createPlan(): void {
    const name = this.newPlanName.trim();
    if (!name || !this.newPlanStocks.trim()) return;
    this.desk.addPlan(name, this.newPlanStocks.trim());
    this.newPlanName = '';
    this.newPlanStocks = '';
    this.createDialogOpen.set(false);
  }
}
