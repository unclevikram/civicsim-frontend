import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, ChevronDown, HelpCircle } from 'lucide-react';
import { createSimulation } from '../services/api';
import type { CreateSimulationRequest } from '../types';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming',
];

const OCCUPATIONS = [
  'All Occupations', 'Healthcare Workers', 'Agricultural Workers', 'Tech & Software',
  'Retail & Service', 'Education', 'Construction', 'Transportation', 'Manufacturing',
  'Gig Economy Workers', 'Small Business Owners',
];

export default function SimulatePage() {
  const navigate = useNavigate();
  const [policyText, setPolicyText] = useState('');
  const [occupation, setOccupation] = useState('All Occupations');
  const [state, setState] = useState('California');
  const [stakeholders, setStakeholders] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!policyText.trim()) {
      setError('Please describe a policy before running the simulation.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const req: CreateSimulationRequest = {
        policy_text: policyText.trim(),
        state,
        occupation_focus: occupation,
        target_stakeholders: stakeholders.trim() || undefined,
      };
      const { simulation_id } = await createSimulation(req);
      navigate(`/simulate/${simulation_id}/loading`);
    } catch (err) {
      setError('Failed to start simulation. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-6 py-12 animate-fade-up">
      <div className="text-center mb-10 max-w-2xl">
        <div className="inline-flex items-center px-3 py-1 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider mb-4">
          Synthetic Persona Engine · Beta
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          Synthetic Persona Policy Explorer
        </h1>
        <p className="text-lg text-slate-500">
          Simulate how real communities experience your policy — before it becomes law.
        </p>
      </div>

      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="space-y-6">

          {/* Policy Input */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-bold text-slate-700">Policy Input</label>
              <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
            </div>
            <textarea
              className="w-full min-h-[144px] p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-slate-800 placeholder:text-slate-400"
              placeholder="Describe the policy proposal in plain language... e.g., A universal basic income of $1,200 per month for all residents earning under $100k."
              value={policyText}
              onChange={e => setPolicyText(e.target.value)}
            />
            <div className="mt-2 p-3 border-2 border-dashed border-slate-100 rounded-xl flex items-center justify-center gap-2 text-slate-400 cursor-pointer hover:bg-slate-50 transition-all">
              <Rocket className="w-4 h-4" />
              <span className="text-xs font-medium">or drag & drop a policy document (PDF, DOCX)</span>
            </div>
          </div>

          {/* Occupation + State */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Occupation Focus</label>
              <div className="relative">
                <select
                  className="w-full p-3 rounded-xl border border-slate-200 appearance-none outline-none focus:ring-2 focus:ring-blue-600 bg-white text-slate-800"
                  value={occupation}
                  onChange={e => setOccupation(e.target.value)}
                >
                  {OCCUPATIONS.map(occ => (
                    <option key={occ} value={occ}>{occ}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">State</label>
              <div className="relative">
                <select
                  className="w-full p-3 rounded-xl border border-slate-200 appearance-none outline-none focus:ring-2 focus:ring-blue-600 bg-white text-slate-800"
                  value={state}
                  onChange={e => setState(e.target.value)}
                >
                  {US_STATES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Target Stakeholders */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-bold text-slate-700">Target Stakeholders</label>
              <span className="text-xs text-slate-400 font-medium">(optional)</span>
            </div>
            <input
              type="text"
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none text-slate-800 placeholder:text-slate-400"
              placeholder="e.g., Low-wage workers, Small business owners, Gig economy contractors"
              value={stakeholders}
              onChange={e => setStakeholders(e.target.value)}
            />
            <p className="mt-2 text-[11px] text-slate-400 font-medium">
              Describe groups most affected. This helps generate more targeted focus groups.
            </p>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600 font-medium">{error}</p>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full h-14 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Rocket className="w-5 h-5" />
            {isSubmitting ? 'Starting Simulation...' : 'Run Simulation'}
          </button>
        </div>
      </div>
    </div>
  );
}
