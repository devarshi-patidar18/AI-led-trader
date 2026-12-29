import { Injectable, computed, signal } from '@angular/core';

export type TradeMode = 'Real' | 'Practice';
export type PlanStage = 'LIVE' | 'READY' | 'PRACTICE' | 'DRAFT';
export type CheckStatus = 'PASS' | 'PENDING' | 'FAIL';

export interface Position {
  stock: string;
  mode: TradeMode;
  plan: string;
  qty: number;
  entry: number;
  live: number;
  pnl: number;
}

export interface QualificationRule {
  label: string;
  detail: string;
  status: CheckStatus;
}

export interface TradingPlan {
  id: string;
  name: string;
  stocks?: string[];
  stage: PlanStage;
  active: boolean;
  trades: number;
  winRate: number;
  maxDip: number;
  profit: number;
  rules: QualificationRule[];
}

export interface TriggerSetup {
  time: string;
  stock: string;
  plan: string;
  status: 'TRIGGERED' | 'WATCHING' | 'SKIPPED';
  reason: string;
}

export interface Order {
  time: string;
  day: 'TODAY' | 'PAST';
  stock: string;
  side: 'BUY' | 'SELL';
  qty: number;
  price: string;
  mode: TradeMode;
  status: 'Completed' | 'Waiting' | 'Blocked';
  notes: string;
}

export interface DeskToast {
  message: string;
  type: 'success' | 'info' | 'danger';
}

const qualificationRules = (trades: string, winRate: string, dip: string, profit: string): QualificationRule[] => [
  { label: 'Minimum 30 completed practice trades', detail: trades, status: trades.startsWith('Actual: 3') || trades.startsWith('Actual: 4') ? 'PASS' : 'PENDING' },
  { label: 'Win rate of 52% or higher', detail: winRate, status: winRate.includes('56') || winRate.includes('60') ? 'PASS' : 'FAIL' },
  { label: 'Maximum temporary dip of 8% or less', detail: dip, status: 'PASS' },
  { label: 'Positive profit after estimated charges', detail: profit, status: profit.includes('-') ? 'FAIL' : 'PASS' },
  { label: 'Zero safety-rule violations (last 14 days)', detail: 'Actual: 0', status: 'PASS' }
];

@Injectable({ providedIn: 'root' })
export class TradeDeskDataService {
  readonly positions = signal<Position[]>([
    { stock: 'WIPRO', mode: 'Real', plan: 'Morning Trend', qty: 20, entry: 250, live: 255.5, pnl: 110 },
    { stock: 'INFY', mode: 'Practice', plan: 'Dip Buyer', qty: 10, entry: 1800, live: 1790, pnl: -100 },
    { stock: 'TCS', mode: 'Practice', plan: 'Evening Pullback', qty: 5, entry: 4100, live: 4130, pnl: 150 },
    { stock: 'SBIN', mode: 'Real', plan: 'Morning Trend', qty: 15, entry: 812, live: 818, pnl: 90 },
    { stock: 'RELIANCE', mode: 'Practice', plan: 'Range Bound', qty: 4, entry: 1290, live: 1285, pnl: -20 }
  ]);

  readonly plans = signal<TradingPlan[]>([
    { id: 'plan-1', name: 'Morning Trend', stage: 'LIVE', active: true, trades: 45, winRate: 60, maxDip: 4.1, profit: 11610, rules: qualificationRules('Actual: 45', 'Actual: 60.0%', 'Actual: 4.1%', 'Actual: +₹11,610') },
    { id: 'plan-2', name: 'Evening Pullback', stage: 'READY', active: true, trades: 32, winRate: 56.2, maxDip: 5.8, profit: 6840, rules: qualificationRules('Actual: 32', 'Actual: 56.2%', 'Actual: 5.8%', 'Actual: +₹6,840') },
    { id: 'plan-3', name: 'Dip Buyer', stage: 'PRACTICE', active: true, trades: 14, winRate: 50, maxDip: 6.2, profit: 1420, rules: qualificationRules('Actual: 14 (16 more needed)', 'Actual: 50.0%', 'Actual: 6.2%', 'Actual: +₹1,420') },
    { id: 'plan-4', name: 'Range Bound', stage: 'PRACTICE', active: false, trades: 6, winRate: 33.3, maxDip: 3.1, profit: -320, rules: qualificationRules('Actual: 6', 'Actual: 33.3%', 'Actual: 3.1%', 'Actual: -₹320') },
    { id: 'plan-5', name: 'Momentum Draft', stage: 'DRAFT', active: false, trades: 0, winRate: 0, maxDip: 0, profit: 0, rules: qualificationRules('Not started', 'Not started', 'Not started', 'Not started') }
  ]);

  readonly triggers = signal<TriggerSetup[]>([
    { time: '10:14 AM', stock: 'WIPRO', plan: 'Morning Trend', status: 'TRIGGERED', reason: 'Qty: 20 sent' },
    { time: '10:18 AM', stock: 'SBIN', plan: 'Dip Buyer', status: 'WATCHING', reason: '0.4% away from entry price' },
    { time: '10:20 AM', stock: 'RELIANCE', plan: 'Morning Trend', status: 'SKIPPED', reason: 'Budget full for this plan' },
    { time: '10:32 AM', stock: 'TCS', plan: 'Evening Pullback', status: 'WATCHING', reason: 'Waiting for steady volume confirmation' },
    { time: '10:45 AM', stock: 'INFY', plan: 'Dip Buyer', status: 'TRIGGERED', reason: 'Qty: 10 sent (Practice Mode)' }
  ]);

  readonly orders = signal<Order[]>([
    { time: '10:15 AM', day: 'TODAY', stock: 'WIPRO', side: 'BUY', qty: 20, price: '₹250.00', mode: 'Real', status: 'Completed', notes: 'Auto-triggered by Morning Trend' },
    { time: '10:20 AM', day: 'TODAY', stock: 'RELIANCE', side: 'BUY', qty: 5, price: '₹1,290.00', mode: 'Practice', status: 'Blocked', notes: 'Maximum trade budget reached for today.' },
    { time: '10:45 AM', day: 'TODAY', stock: 'TCS', side: 'BUY', qty: 5, price: '₹4,100.00', mode: 'Practice', status: 'Completed', notes: 'Auto-triggered by Evening Pullback' },
    { time: '11:05 AM', day: 'TODAY', stock: 'INFY', side: 'SELL', qty: 10, price: '₹1,790.00', mode: 'Practice', status: 'Waiting', notes: 'Target exit price waiting' },
    { time: 'Yesterday', day: 'PAST', stock: 'SBIN', side: 'BUY', qty: 15, price: '₹812.00', mode: 'Real', status: 'Completed', notes: 'Auto-triggered by Morning Trend' }
  ]);

  readonly watcherActive = signal(true);
  readonly emergencyStop = signal(false);
  readonly toast = signal<DeskToast | null>(null);
  readonly readyPlanCount = computed(() => this.plans().filter(plan => plan.stage === 'READY').length);
  private toastTimer?: ReturnType<typeof setTimeout>;

  togglePlan(id: string): void {
    if (this.emergencyStop()) {
      this.notify('Reset the emergency stop before re-enabling a plan.', 'danger');
      return;
    }
    this.plans.update(plans => plans.map(plan => plan.id === id ? { ...plan, active: !plan.active } : plan));
    const plan = this.plans().find(item => item.id === id);
    if (plan) this.notify(`"${plan.name}" is now ${plan.active ? 'ON' : 'PAUSED'}.`, 'info');
  }

  addPlan(name: string, stocks: string): void {
    const rules = qualificationRules('Actual: 0', 'Pending trades', 'Pending trades', 'Pending trades');
    this.plans.update(plans => [{
      id: `plan-${Date.now()}`, name, stocks: stocks.split(',').map(stock => stock.trim().toUpperCase()).filter(Boolean), stage: 'PRACTICE', active: true,
      trades: 0, winRate: 0, maxDip: 0, profit: 0, rules
    }, ...plans]);
    this.notify(`"${name}" created and started in Practice Mode.`, 'success');
  }

  activatePlan(id: string): void {
    const plan = this.plans().find(item => item.id === id);
    if (!plan) return;
    if (this.emergencyStop() || !plan.rules.every(rule => rule.status === 'PASS')) {
      this.notify('This plan cannot be activated until the emergency stop is reset and all qualification rules pass.', 'danger');
      return;
    }
    this.plans.update(plans => plans.map(item => item.id === id ? { ...item, stage: 'LIVE', active: true } : item));
    this.notify(`"${plan.name}" is now LIVE and active.`, 'success');
  }

  setWatcherActive(active: boolean): void {
    if (this.emergencyStop() && active) {
      this.notify('Reset the emergency stop before resuming automatic triggers.', 'danger');
      return;
    }
    this.watcherActive.set(active);
    this.notify(active ? 'Automatic triggers resumed.' : 'All automatic triggers paused.', 'info');
  }

  activateEmergencyStop(closePositions: boolean): void {
    this.emergencyStop.set(true);
    this.watcherActive.set(false);
    this.plans.update(plans => plans.map(plan => ({ ...plan, active: false })));
    if (closePositions) this.positions.set([]);
    this.notify(
      closePositions
        ? 'Emergency stop active. Plans paused and open positions marked for closing.'
        : 'Emergency stop active. Plans paused and new orders are blocked.',
      'danger'
    );
  }

  resetEmergencyStop(): void {
    this.emergencyStop.set(false);
    this.notify('Normal mode restored. Re-enable plans individually.', 'info');
  }

  saveSafetySettings(): void {
    this.notify('Global safety limits saved successfully.', 'success');
  }

  notify(message: string, type: DeskToast['type'] = 'success'): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set({ message, type });
    this.toastTimer = setTimeout(() => this.toast.set(null), 3200);
  }
}
