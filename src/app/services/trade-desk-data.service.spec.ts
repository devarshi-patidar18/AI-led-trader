import { fakeAsync, tick } from '@angular/core/testing';
import { TradeDeskDataService } from './trade-desk-data.service';

describe('TradeDeskDataService', () => {
  let desk: TradeDeskDataService;

  beforeEach(() => {
    desk = new TradeDeskDataService();
  });

  it('only activates a plan after all qualification rules pass', fakeAsync(() => {
    desk.activatePlan('plan-3');
    expect(desk.plans().find(plan => plan.id === 'plan-3')?.stage).toBe('PRACTICE');

    desk.activatePlan('plan-2');
    expect(desk.plans().find(plan => plan.id === 'plan-2')?.stage).toBe('LIVE');
    tick(3200);
  }));

  it('keeps plans and triggers paused during an emergency stop', fakeAsync(() => {
    desk.activateEmergencyStop(false);
    desk.togglePlan('plan-1');
    desk.activatePlan('plan-2');
    desk.setWatcherActive(true);

    expect(desk.plans().every(plan => !plan.active)).toBeTrue();
    expect(desk.plans().find(plan => plan.id === 'plan-2')?.stage).toBe('READY');
    expect(desk.watcherActive()).toBeFalse();
    tick(3200);
  }));
});
