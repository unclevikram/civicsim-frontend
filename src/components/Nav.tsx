import React from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ simulationId?: string }>();

  const simulationId = params.simulationId;

  const isSimulationFlow = location.pathname.startsWith('/simulate') || location.pathname.startsWith('/results');
  const isDashboard = location.pathname.includes('/dashboard');

  function handleDashboardClick() {
    if (simulationId) {
      navigate(`/results/${simulationId}/dashboard`);
    } else {
      navigate('/simulate');
    }
  }

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 flex items-center justify-between px-6">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => navigate('/simulate')}
      >
        <div className="w-6 h-6 bg-blue-700 rotate-45 flex items-center justify-center">
          <div className="w-2 h-2 bg-white" />
        </div>
        <span className="font-serif text-xl font-bold tracking-tight">CivicSim</span>
      </div>

      <div className="flex items-center gap-8">
        <button
          onClick={handleDashboardClick}
          className={cn(
            'text-sm font-medium transition-all py-5 border-b-2',
            isDashboard
              ? 'text-blue-700 border-blue-700'
              : 'text-slate-500 border-transparent hover:text-slate-800'
          )}
        >
          Dashboard
        </button>
        <button
          onClick={() => navigate('/simulate')}
          className={cn(
            'text-sm font-medium transition-all py-5 border-b-2',
            isSimulationFlow && !isDashboard
              ? 'text-blue-700 border-blue-700'
              : 'text-slate-500 border-transparent hover:text-slate-800'
          )}
        >
          Simulations
        </button>
        <button className="text-sm font-medium text-slate-500 hover:text-slate-800 py-5 border-b-2 border-transparent">
          Documentation
        </button>
      </div>

      <div className="flex items-center gap-4">
        <HelpCircle className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600" />
        <div className="w-9 h-9 rounded-full bg-teal-900 flex items-center justify-center text-white text-xs font-bold cursor-pointer">
          JP
        </div>
      </div>
    </nav>
  );
}
