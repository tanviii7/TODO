import { describe, expect, it } from 'vitest';
import {
  getCalendarDays,
  getCurrentPeriodKey,
  getMonthKey,
  getWeekStartKey,
  shiftPeriodKey
} from '../dates';
import {
  createInitialState,
  createTask,
  deleteTask,
  mergeSettings,
  updateTask
} from '../plannerStore';

describe('dates helpers', () => {
  it('computes daily, weekly (Monday start), and monthly keys consistently', () => {
    const wed = new Date(2026, 11, 9); // Wed Dec 9, 2026
    expect(getCurrentPeriodKey('daily', wed)).toBe('2026-12-09');
    expect(getWeekStartKey(wed)).toBe('2026-12-07'); // Mon Dec 7
    expect(getMonthKey(wed)).toBe('2026-12');
  });

  it('shifts period keys forward and backward', () => {
    expect(shiftPeriodKey('daily', '2026-12-08', 1)).toBe('2026-12-09');
    expect(shiftPeriodKey('daily', '2026-12-08', -1)).toBe('2026-12-07');
    expect(shiftPeriodKey('weekly', '2026-12-07', 1)).toBe('2026-12-14');
    expect(shiftPeriodKey('monthly', '2026-12', 1)).toBe('2027-01');
  });

  it('returns 42 calendar cells starting on Monday', () => {
    const cells = getCalendarDays(2026, 11); // December 2026
    expect(cells).toHaveLength(42);
    expect(cells[0].date.getDay()).toBe(1); // Monday
  });
});

describe('plannerStore mutations', () => {
  it('starts with an empty task list for new users', () => {
    const initial = createInitialState();
    expect(initial.tasks).toEqual([]);
  });

  it('creates, updates checkbox/status in sync, and deletes tasks', () => {
    let state = createInitialState();
    const initialCount = state.tasks.length;

    state = createTask(state, {
      title: 'Sketch cover page',
      period: 'daily',
      dateKey: '2026-12-08',
      status: 'started'
    });
    expect(state.tasks).toHaveLength(initialCount + 1);
    const created = state.tasks[0];
    expect(created.completed).toBe(false);
    expect(created.status).toBe('started');

    // Checking the checkbox sets status to 'done'
    state = updateTask(state, { id: created.id, completed: true });
    expect(state.tasks[0].completed).toBe(true);
    expect(state.tasks[0].status).toBe('done');

    // Unchecking restores previous active status ('started')
    state = updateTask(state, { id: created.id, completed: false });
    expect(state.tasks[0].completed).toBe(false);
    expect(state.tasks[0].status).toBe('started');

    // Setting status directly to 'done' checks the box
    state = updateTask(state, { id: created.id, status: 'done' });
    expect(state.tasks[0].completed).toBe(true);
    expect(state.tasks[0].status).toBe('done');

    // Delete removes the task
    state = deleteTask(state, created.id);
    expect(state.tasks).toHaveLength(initialCount);
  });

  it('merges widget settings without clobbering sibling bounds fields', () => {
    const state = createInitialState();
    const updated = mergeSettings(state, {
      palette: 'matcha_oat',
      widget: {
        selectedPeriod: 'weekly',
        bounds: { x: 100 }
      }
    });
    expect(updated.settings.palette).toBe('matcha_oat');
    expect(updated.settings.widget.selectedPeriod).toBe('weekly');
    expect(updated.settings.widget.bounds.x).toBe(100);
    expect(updated.settings.widget.bounds.width).toBe(state.settings.widget.bounds.width);
  });
});
