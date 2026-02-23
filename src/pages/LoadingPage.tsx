import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { connectSimulationProgress } from '../services/websocket';
import { storeSimulationInSession } from '../services/api';
import type { SimulationProgressEvent } from '../types';
import { cn } from '../lib/utils';

const LOADING_STEPS = [
  'Analyzing policy proposal...',
  'Seeding from US Census demographic data...',
  'Generating Focus Group A — Urban Dwellers (45 personas)...',
  'Generating Focus Group B — Rural Community (62 personas)...',
  'Running policy simulations across all personas...',
  'Aggregating sentiment and behavioral responses...',
];

export default function LoadingPage() {
  const { simulationId } = useParams<{ simulationId: string }>();
  const navigate = useNavigate();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const disconnectRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!simulationId) return;

    const disconnect = connectSimulationProgress(
      simulationId,
      (event: SimulationProgressEvent) => {
        if (event.type === 'step_started') {
          setActiveStep(event.step_index);
        } else if (event.type === 'step_completed') {
          setCompletedSteps(prev => [...prev, event.step_index]);
          setProgress(event.progress_pct);
        } else if (event.type === 'simulation_complete') {
          setProgress(100);
          if (event.result) {
            storeSimulationInSession(event.result);
          }
          setTimeout(() => navigate(`/results/${simulationId}`), 400);
        } else if (event.type === 'simulation_failed') {
          setError(event.error ?? 'Simulation failed. Please try again.');
        }
      },
      (err: string) => {
        setError(err);
      }
    );

    disconnectRef.current = disconnect;
    return () => disconnect();
  }, [simulationId, navigate]);

  if (error) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-10 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Simulation Failed</h2>
          <p className="text-slate-500 mb-8">{error}</p>
          <button
            onClick={() => navigate('/simulate')}
            className="px-8 py-3 rounded-xl bg-blue-700 text-white font-bold hover:bg-blue-800 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 animate-fade-up">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-10 text-center">
        <div className="w-12 h-12 bg-blue-700 rotate-45 flex items-center justify-center mx-auto mb-6 animate-spin-slow">
          <div className="w-4 h-4 bg-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Generating Synthetic Personas...</h2>
        <p className="text-sm text-slate-500 mb-8">
          This takes a moment. We're seeding personas from real demographic data.
        </p>

        <div className="space-y-4 text-left mb-8">
          {LOADING_STEPS.map((step, idx) => {
            const isCompleted = completedSteps.includes(idx);
            const isActive = activeStep === idx && !isCompleted;
            const isPending = !isCompleted && !isActive;
            return (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-3 transition-opacity duration-300',
                  isPending && completedSteps.length < idx ? 'opacity-30' : 'opacity-100'
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                ) : isActive ? (
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse-slow" />
                  </div>
                ) : (
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 bg-slate-300 rounded-full" />
                  </div>
                )}
                <span
                  className={cn(
                    'text-sm font-medium',
                    isActive ? 'text-blue-700' : 'text-slate-600'
                  )}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>

        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700 transition-all duration-500 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
