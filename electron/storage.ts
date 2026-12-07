import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { createInitialState, normalizeState } from '../src/shared/plannerStore';
import type { PlannerState } from '../src/shared/types';

function getDataFilePath(): string {
  return path.join(app.getPath('userData'), 'todo-data.json');
}

export function loadPlannerState(): PlannerState {
  const filePath = getDataFilePath();
  try {
    if (!fs.existsSync(filePath)) {
      const initial = createInitialState();
      savePlannerState(initial);
      return initial;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch (err) {
    console.error('Failed to read planner data, falling back to initial state:', err);
    return createInitialState();
  }
}

export function savePlannerState(state: PlannerState): void {
  const filePath = getDataFilePath();
  const dir = path.dirname(filePath);
  const tmpPath = `${filePath}.tmp`;
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf-8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    console.error('Failed to persist planner data:', err);
  }
}
