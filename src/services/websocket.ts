import type { Simulation, SimulationProgressEvent } from '../types';
import { buildMockSimulationForWS } from './mockSimulationBuilder';

const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL ?? 'ws://localhost:8000';
const IS_MOCK = import.meta.env.VITE_MOCK_API === 'true' || import.meta.env.VITE_MOCK_API === true;

const LOADING_STEPS = [
  'Analyzing policy proposal...',
  'Seeding from US Census demographic data...',
  'Generating Focus Group A — Urban Dwellers (45 personas)...',
  'Generating Focus Group B — Rural Community (62 personas)...',
  'Running policy simulations across all personas...',
  'Aggregating sentiment and behavioral responses...',
];

/**
 * Connect to the simulation progress WebSocket stream.
 *
 * In mock mode, fires 6 step events at 700ms intervals then emits
 * simulation_complete with a fully formed Simulation object.
 *
 * In real mode, opens a native WebSocket connection to the backend.
 *
 * @returns A cleanup function to disconnect / cancel the mock timers.
 */
export function connectSimulationProgress(
  simulationId: string,
  onEvent: (event: SimulationProgressEvent) => void,
  onError: (err: string) => void
): () => void {
  if (IS_MOCK) {
    return mockProgressStream(simulationId, onEvent);
  }

  const ws = new WebSocket(`${WS_BASE_URL}/ws/v1/simulations/${simulationId}/progress`);

  ws.onmessage = event => {
    try {
      const data: SimulationProgressEvent = JSON.parse(event.data as string);
      onEvent(data);
    } catch {
      onError('Failed to parse WebSocket message');
    }
  };

  ws.onerror = () => {
    onError('WebSocket connection error');
  };

  return () => {
    ws.close();
  };
}

function mockProgressStream(
  simulationId: string,
  onEvent: (event: SimulationProgressEvent) => void
): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const STEP_DELAY_MS = 700;

  LOADING_STEPS.forEach((label, idx) => {
    // step_started
    timers.push(
      setTimeout(() => {
        onEvent({
          type: 'step_started',
          step_index: idx,
          total_steps: LOADING_STEPS.length,
          step_label: label,
          progress_pct: Math.round((idx / LOADING_STEPS.length) * 100),
        });
      }, idx * STEP_DELAY_MS)
    );

    // step_completed (halfway through each step's window)
    timers.push(
      setTimeout(() => {
        onEvent({
          type: 'step_completed',
          step_index: idx,
          total_steps: LOADING_STEPS.length,
          step_label: label,
          progress_pct: Math.round(((idx + 1) / LOADING_STEPS.length) * 100),
        });
      }, idx * STEP_DELAY_MS + STEP_DELAY_MS * 0.8)
    );
  });

  // simulation_complete after all steps
  timers.push(
    setTimeout(() => {
      const result: Simulation = buildMockSimulationForWS(simulationId);
      onEvent({
        type: 'simulation_complete',
        step_index: LOADING_STEPS.length - 1,
        total_steps: LOADING_STEPS.length,
        step_label: LOADING_STEPS[LOADING_STEPS.length - 1],
        progress_pct: 100,
        result,
      });
    }, LOADING_STEPS.length * STEP_DELAY_MS + 200)
  );

  return () => {
    timers.forEach(clearTimeout);
  };
}
