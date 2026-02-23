import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, Share2, X } from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  getSimulation, listSimulations, exportSimulationPdf, shareSimulation,
} from '../services/api';
import type { Simulation, SimulationSummary } from '../types';
import { cn, formatDate } from '../lib/utils';

export default function DashboardPage() {
  const { simulationId } = useParams<{ simulationId: string }>();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [history, setHistory] = useState<SimulationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!simulationId) return;
    Promise.all([getSimulation(simulationId), listSimulations()]).then(([sim, sims]) => {
      setSimulation(sim);
      setHistory(sims);
      setLoading(false);
    });
  }, [simulationId]);

  async function handleExportPdf() {
    if (!simulationId) return;
    setExporting(true);
    try {
      const blob = await exportSimulationPdf(simulationId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `civicsim-report-${simulationId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleShare() {
    if (!simulationId) return;
    setSharing(true);
    try {
      const res = await shareSimulation(simulationId);
      setShareUrl(res.share_url);
    } finally {
      setSharing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-8 h-8 bg-blue-700 rotate-45 animate-spin-slow" />
      </div>
    );
  }

  if (!simulation) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <p className="text-slate-500">Simulation not found.</p>
      </div>
    );
  }

  const { aggregated } = simulation;
  const groupA = simulation.focus_groups[0];
  const groupB = simulation.focus_groups[1];

  const barData = aggregated.group_comparison.map(item => ({
    dimension: item.dimension,
    [groupA?.name ?? 'Group A']: item.group_a_score,
    [groupB?.name ?? 'Group B']: item.group_b_score,
  }));

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-fade-up">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Aggregated Insights</h1>
        <p className="text-slate-500 font-medium">
          {simulation.policy_text.length > 80
            ? simulation.policy_text.slice(0, 80) + '...'
            : simulation.policy_text}{' '}
          · {simulation.state} ·{' '}
          {formatDate(simulation.created_at)}
        </p>
        <div className="flex gap-3 mt-6">
          {['Policy Type ▾', 'Demographics ▾', 'Geography ▾'].map(filter => (
            <button
              key={filter}
              className="px-4 py-2 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-8">

          {/* Sentiment Breakdown */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Sentiment Breakdown</h3>
              <p className="text-xs text-slate-400 font-medium">
                Distribution of sentiment across all {aggregated.total_personas} personas
              </p>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative w-full max-w-[240px] h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={aggregated.sentiment_distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      dataKey="value"
                      isAnimationActive
                    >
                      {aggregated.sentiment_distribution.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-bold text-slate-800">{aggregated.total_personas}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Personas</span>
                </div>
              </div>
              <div className="flex-1 w-full space-y-4">
                {aggregated.sentiment_distribution.map(item => (
                  <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-bold text-slate-600">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Group Comparison */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Group Comparison</h3>
              <p className="text-xs text-slate-400 font-medium">
                Policy support differential between focus groups
              </p>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis
                    dataKey="dimension"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fontWeight: 600, fill: '#94A3B8' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fontWeight: 600, fill: '#94A3B8' }}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    cursor={{ fill: '#F8FAFC' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 600 }}
                  />
                  <Bar
                    dataKey={groupA?.name ?? 'Group A'}
                    fill={groupA?.accent_color ?? '#1D4ED8'}
                    radius={[4, 4, 0, 0]}
                    barSize={32}
                  />
                  <Bar
                    dataKey={groupB?.name ?? 'Group B'}
                    fill={groupB?.accent_color ?? '#0891B2'}
                    radius={[4, 4, 0, 0]}
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Support Differential */}
            <div className="mt-10 space-y-4">
              {aggregated.support_differential.map(diff => (
                <div key={diff.segment} className="flex items-center gap-4">
                  <div className="w-44 text-xs font-bold text-slate-500 uppercase tracking-wider truncate">
                    {diff.segment}
                  </div>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-1000',
                        diff.delta > 0 ? 'bg-green-600' : 'bg-red-600'
                      )}
                      style={{ width: `${(Math.abs(diff.delta) / 25) * 100}%` }}
                    />
                  </div>
                  <div
                    className={cn(
                      'w-24 text-right text-xs font-bold',
                      diff.delta > 0 ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {diff.delta > 0 ? '+' : ''}{diff.delta}% support
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Narrative Summary */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Narrative Summary</h3>
              <p className="text-xs text-slate-400 font-medium">AI-generated key takeaways from the simulation</p>
            </div>
            <div className="bg-blue-50 border-l-4 border-blue-700 rounded-r-xl p-6 mb-6">
              <p className="text-slate-700 leading-relaxed">{aggregated.narrative_summary}</p>
            </div>
            {aggregated.key_findings.length > 0 && (
              <ul className="space-y-2 mb-6">
                {aggregated.key_findings.map((finding, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-blue-600 font-bold mt-0.5">·</span>
                    {finding}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3">
              <div className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-700" />
                Equity Impact: {aggregated.equity_impact}
              </div>
              <div className={cn(
                'px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5',
                aggregated.business_risk === 'Low' && 'bg-green-100 text-green-700',
                aggregated.business_risk === 'Medium' && 'bg-amber-100 text-amber-700',
                aggregated.business_risk === 'High' && 'bg-red-100 text-red-700',
              )}>
                <div className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  aggregated.business_risk === 'Low' && 'bg-green-700',
                  aggregated.business_risk === 'Medium' && 'bg-amber-700',
                  aggregated.business_risk === 'High' && 'bg-red-700',
                )} />
                Business Risk: {aggregated.business_risk}
              </div>
              <div className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                Confidence: {aggregated.confidence_score}%
              </div>
            </div>
          </div>

          {/* Simulation History */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Simulation History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">#</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Policy</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">State</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Personas</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avg. Support</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {history.map((sim, idx) => (
                    <tr
                      key={sim.simulation_id}
                      onClick={() => navigate(`/results/${sim.simulation_id}`)}
                      className="group hover:bg-slate-50 cursor-pointer transition-all"
                    >
                      <td className="py-4 font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-4 font-bold text-slate-800 max-w-[200px] truncate">
                        {sim.policy_text}
                      </td>
                      <td className="py-4 font-medium text-slate-500">{sim.state}</td>
                      <td className="py-4 font-medium text-slate-500">{formatDate(sim.created_at)}</td>
                      <td className="py-4 font-medium text-slate-500">{sim.total_personas}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'w-2 h-2 rounded-full',
                              sim.avg_support_pct > 50 ? 'bg-green-600' :
                              sim.avg_support_pct > 30 ? 'bg-amber-500' : 'bg-red-600'
                            )}
                          />
                          <span className="font-bold text-slate-800">{sim.avg_support_pct}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Export Options */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-6">Export Options</h3>
            <div className="space-y-3">
              <button
                onClick={handleExportPdf}
                disabled={exporting}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {exporting ? 'Exporting...' : 'Download Report (PDF)'}
              </button>
              <button
                onClick={handleShare}
                disabled={sharing}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-60"
              >
                <Share2 className="w-4 h-4" />
                {sharing ? 'Generating link...' : 'Share Scenario'}
              </button>
              {shareUrl && (
                <div className="relative mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setShareUrl(null)}
                    className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Share URL</p>
                  <p
                    className="text-xs text-blue-600 font-medium break-all cursor-pointer hover:underline"
                    onClick={() => navigator.clipboard.writeText(shareUrl)}
                  >
                    {shareUrl}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">Click to copy</p>
                </div>
              )}
            </div>
          </div>

          {/* Simulation Details */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-6">Simulation Details</h3>
            <div className="space-y-4">
              {[
                { label: 'Policy', val: simulation.policy_text.length > 40 ? simulation.policy_text.slice(0, 40) + '...' : simulation.policy_text },
                { label: 'State', val: simulation.state },
                { label: 'Occupation Focus', val: simulation.occupation_focus },
                { label: 'Date Run', val: formatDate(simulation.created_at) },
                { label: 'Total Personas', val: String(aggregated.total_personas) },
                { label: 'Focus Groups', val: String(simulation.focus_groups.length) },
                { label: 'Confidence', val: `${aggregated.confidence_score}%` },
                { label: 'Model', val: 'CivicSim v0.1-beta' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-start py-2 border-b border-slate-50 last:border-0 gap-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">{item.label}</span>
                  <span className="text-xs font-bold text-slate-700 text-right">{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
