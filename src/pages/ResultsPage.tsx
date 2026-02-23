import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ChevronRight, MapPin, Users, Briefcase, DollarSign,
  X, AlertCircle,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getSimulation, updateFocusGroup, getAgentsByGroup } from '../services/api';
import type {
  Simulation, FocusGroup, Agent, SegmentBreakdownItem, UpdateFocusGroupRequest,
} from '../types';
import { cn, avatarColor, initials } from '../lib/utils';

const OCCUPATIONS = [
  'All Occupations', 'Healthcare Workers', 'Agricultural Workers', 'Tech & Software',
  'Retail & Service', 'Education', 'Construction', 'Transportation', 'Manufacturing',
  'Gig Economy Workers', 'Small Business Owners',
];

type ModalState =
  | { type: 'edit'; group: FocusGroup }
  | { type: 'segment'; group: FocusGroup; segment: 'region' | 'demographic' | 'occupation' | 'income' }
  | { type: 'agents'; group: FocusGroup; agents: Agent[]; total: number }
  | null;

export default function ResultsPage() {
  const { simulationId } = useParams<{ simulationId: string }>();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);

  // Edit modal state
  const [editAgents, setEditAgents] = useState<Agent[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!simulationId) return;
    getSimulation(simulationId).then(sim => {
      setSimulation(sim);
      setLoading(false);
    });
  }, [simulationId]);

  const openEditModal = useCallback((group: FocusGroup) => {
    setEditAgents(group.agents.map(a => ({ ...a })));
    setModal({ type: 'edit', group });
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!simulationId || modal?.type !== 'edit') return;
    setSaving(true);
    const req: UpdateFocusGroupRequest = {
      agents: editAgents.map(a => ({
        agent_id: a.agent_id,
        age: a.age,
        income_bracket: a.income_bracket,
        occupation: a.occupation,
        ethnicity: a.ethnicity,
        location: a.location,
      })),
    };
    const updatedGroup = await updateFocusGroup(simulationId, modal.group.group_id, req);
    setSimulation(prev =>
      prev
        ? {
            ...prev,
            focus_groups: prev.focus_groups.map(g =>
              g.group_id === updatedGroup.group_id ? updatedGroup : g
            ),
          }
        : prev
    );
    setSaving(false);
    setModal(null);
  }, [simulationId, modal, editAgents]);

  const openAllAgents = useCallback(async (group: FocusGroup) => {
    const result = await getAgentsByGroup(simulationId!, group.group_id);
    setModal({ type: 'agents', group, agents: result.agents, total: result.total });
  }, [simulationId]);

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

  const chipLabels = [
    `${simulation.aggregated.total_personas} Total Personas`,
    `${simulation.focus_groups.length} Focus Groups`,
    simulation.occupation_focus,
    `State: ${simulation.state}`,
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-fade-up">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
          Simulations <span className="text-slate-200">/</span>{' '}
          {simulation.policy_text.length > 60
            ? simulation.policy_text.slice(0, 60) + '...'
            : simulation.policy_text}
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">{simulation.policy_text}</h1>
        <p className="text-slate-500 font-medium">
          Policy Impact Comparison · {simulation.state} · Simulated{' '}
          {new Date(simulation.created_at).toLocaleDateString('en-US', {
            month: 'long', day: 'numeric', year: 'numeric',
          })}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {chipLabels.map(chip => (
            <div
              key={chip}
              className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider"
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Focus Group Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {simulation.focus_groups.map(group => (
          <FocusGroupCard
            key={group.group_id}
            group={group}
            simulationId={simulationId!}
            onEditPersonas={() => openEditModal(group)}
            onSegmentClick={segment => setModal({ type: 'segment', group, segment })}
            onAgentClick={agent => navigate(`/results/${simulationId}/chat/${agent.agent_id}`)}
            onViewAllAgents={() => openAllAgents(group)}
          />
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
        <button
          onClick={() => navigate('/simulate')}
          className="px-8 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Run New Simulation
        </button>
        <button
          onClick={() => navigate(`/results/${simulationId}/dashboard`)}
          className="px-8 py-3 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 transition-all flex items-center gap-2 shadow-lg shadow-blue-100"
        >
          View Aggregated Insights
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Modals */}
      {modal && (
        <Modal onClose={() => setModal(null)}>
          {modal.type === 'edit' && (
            <EditPersonasModal
              group={modal.group}
              editAgents={editAgents}
              setEditAgents={setEditAgents}
              onSave={handleSaveEdit}
              saving={saving}
            />
          )}
          {modal.type === 'segment' && (
            <SegmentModal group={modal.group} segment={modal.segment} />
          )}
          {modal.type === 'agents' && (
            <AllAgentsModal
              group={modal.group}
              agents={modal.agents}
              total={modal.total}
              simulationId={simulationId!}
              onAgentClick={agent => {
                setModal(null);
                navigate(`/results/${simulationId}/chat/${agent.agent_id}`);
              }}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

// ─── Focus Group Card ──────────────────────────────────────────────────────────

function FocusGroupCard({
  group,
  simulationId: _simulationId,
  onEditPersonas,
  onSegmentClick,
  onAgentClick,
  onViewAllAgents,
}: {
  group: FocusGroup;
  simulationId: string;
  onEditPersonas: () => void;
  onSegmentClick: (segment: 'region' | 'demographic' | 'occupation' | 'income') => void;
  onAgentClick: (agent: Agent) => void;
  onViewAllAgents: () => void;
}) {
  const segmentTiles = [
    { label: 'Region', icon: MapPin, key: 'region' as const },
    { label: 'Demographic', icon: Users, key: 'demographic' as const },
    { label: 'Occupation', icon: Briefcase, key: 'occupation' as const },
    { label: 'Income Group', icon: DollarSign, key: 'income' as const },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex relative">
      <div
        className="w-1.5 absolute left-0 top-0 bottom-0"
        style={{ backgroundColor: group.accent_color }}
      />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold text-slate-900">{group.label}</h3>
          <div
            className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: `${group.accent_color}15`, color: group.accent_color }}
          >
            {group.count} People
          </div>
        </div>

        <div className="space-y-8">
          {/* Persona Profile */}
          <div className="pt-6 border-t border-slate-100">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Persona Profile
            </label>
            <p className="text-lg font-bold text-slate-800 mb-2">{group.name}</p>
            <p className="text-sm text-slate-500 leading-relaxed">{group.description}</p>
            <button
              onClick={onEditPersonas}
              className="w-full mt-4 py-3 rounded-xl border-2 font-bold text-sm transition-all hover:bg-slate-50"
              style={{ borderColor: group.accent_color, color: group.accent_color }}
            >
              Edit Personas
            </button>
          </div>

          {/* Segment Tiles */}
          <div className="pt-6 border-t border-slate-100">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Explore Impact by Segment
            </label>
            <div className="grid grid-cols-2 gap-3">
              {segmentTiles.map(tile => (
                <button
                  key={tile.key}
                  onClick={() => onSegmentClick(tile.key)}
                  className="flex flex-col items-center justify-center p-5 bg-white border border-slate-200 rounded-xl gap-2 hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <tile.icon className="w-5 h-5 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">{tile.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sentiment */}
          <div className="pt-6 border-t border-slate-100">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Sentiment Analysis
            </label>
            <div className="w-full h-2.5 bg-slate-100 rounded-full flex overflow-hidden mb-6">
              <div className="h-full bg-green-600" style={{ width: `${group.sentiment.positive}%` }} />
              <div className="h-full bg-amber-500" style={{ width: `${group.sentiment.neutral}%` }} />
              <div className="h-full bg-red-600" style={{ width: `${group.sentiment.negative}%` }} />
            </div>
            <div className="flex gap-3">
              {[
                { label: 'Positive', val: group.sentiment.positive, color: '#16A34A', bg: '#F0FDF4' },
                { label: 'Neutral', val: group.sentiment.neutral, color: '#D97706', bg: '#FFFBEB' },
                { label: 'Negative', val: group.sentiment.negative, color: '#DC2626', bg: '#FEF2F2' },
              ].map(stat => (
                <div
                  key={stat.label}
                  className="flex-1 text-center p-3 rounded-xl"
                  style={{ backgroundColor: stat.bg }}
                >
                  <div className="text-xl font-bold mb-0.5" style={{ color: stat.color }}>
                    {stat.val}%
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Agents */}
          <div className="pt-6 border-t border-slate-100">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Chat with Individual Agents
            </label>
            <div className="space-y-1">
              {group.agents.slice(0, 4).map(agent => (
                <div
                  key={agent.agent_id}
                  onClick={() => onAgentClick(agent)}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: avatarColor(agent.name) }}
                  >
                    {initials(agent.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-slate-800">{agent.name}</div>
                    <div className="text-[11px] text-slate-400 font-medium truncate">
                      Age {agent.age} · {agent.occupation} · {agent.location} · {agent.ethnicity}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-all" />
                </div>
              ))}
            </div>
            {group.count > 4 && (
              <button
                onClick={onViewAllAgents}
                className="mt-4 text-xs font-bold text-sky-600 hover:text-sky-800 transition-all"
              >
                + View all {group.count} agents
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Wrapper ─────────────────────────────────────────────────────────────

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-fade-up">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 transition-all text-slate-400 z-10"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

// ─── Edit Personas Modal ───────────────────────────────────────────────────────

function EditPersonasModal({
  group,
  editAgents,
  setEditAgents,
  onSave,
  saving,
}: {
  group: FocusGroup;
  editAgents: Agent[];
  setEditAgents: React.Dispatch<React.SetStateAction<Agent[]>>;
  onSave: () => void;
  saving: boolean;
}) {
  function updateAgent(agentId: string, field: keyof Agent, value: unknown) {
    setEditAgents(prev =>
      prev.map(a => (a.agent_id === agentId ? { ...a, [field]: value } : a))
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">
        Edit Personas — {group.label}
      </h2>
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-8 flex gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs font-bold text-amber-700 uppercase tracking-widest leading-relaxed">
          These are synthetic approximations — not real voices. For supplementary research use only.
        </p>
      </div>

      <div className="space-y-4">
        {editAgents.map(agent => (
          <div key={agent.agent_id} className="p-5 border border-slate-100 rounded-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: avatarColor(agent.name) }}
              >
                {initials(agent.name)}
              </div>
              <div className="text-sm font-bold text-slate-800">{agent.name}</div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Age</label>
                <input
                  type="number"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-medium"
                  value={agent.age}
                  onChange={e => updateAgent(agent.agent_id, 'age', Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Income Bracket</label>
                <select
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-medium"
                  value={agent.income_bracket}
                  onChange={e => updateAgent(agent.agent_id, 'income_bracket', e.target.value)}
                >
                  {['<$30K', '$30K–$60K', '$60K–$100K', '>$100K'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Occupation</label>
                <select
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-medium"
                  value={agent.occupation}
                  onChange={e => updateAgent(agent.agent_id, 'occupation', e.target.value)}
                >
                  {OCCUPATIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Race/Ethnicity</label>
                <select
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-medium"
                  value={agent.ethnicity}
                  onChange={e => updateAgent(agent.agent_id, 'ethnicity', e.target.value)}
                >
                  {['White', 'Hispanic', 'Black', 'Asian', 'Native American', 'Other'].map(eth => (
                    <option key={eth} value={eth}>{eth}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Location</label>
                <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                  {(['Urban', 'Suburban', 'Rural'] as const).map(loc => (
                    <button
                      key={loc}
                      onClick={() => updateAgent(agent.agent_id, 'location', loc)}
                      className={cn(
                        'flex-1 py-2 text-[10px] font-bold transition-all',
                        agent.location === loc
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-400 hover:bg-slate-50'
                      )}
                    >
                      {loc.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sentiment</label>
                <div
                  className={cn(
                    'py-2 text-center rounded-lg text-[10px] font-bold uppercase tracking-widest',
                    agent.policy_sentiment === 'positive' && 'bg-green-50 text-green-700',
                    agent.policy_sentiment === 'neutral' && 'bg-amber-50 text-amber-700',
                    agent.policy_sentiment === 'negative' && 'bg-red-50 text-red-700',
                  )}
                >
                  {agent.policy_sentiment}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onSave}
        disabled={saving}
        className="w-full mt-8 h-14 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-100 disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

// ─── Segment Modal ─────────────────────────────────────────────────────────────

function SegmentModal({
  group,
  segment,
}: {
  group: FocusGroup;
  segment: 'region' | 'demographic' | 'occupation' | 'income';
}) {
  const data: SegmentBreakdownItem[] = group.segment_breakdown[segment];
  const narrative = group.segment_narrative[segment];
  const segmentLabel = { region: 'Region', demographic: 'Demographic', occupation: 'Occupation', income: 'Income Group' }[segment];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Impact by {segmentLabel}
      </h2>
      <p className="text-xs text-slate-400 font-medium mb-8">{group.label} — {group.name}</p>

      <div className="h-[240px] w-full mb-8">
        <ResponsiveContainer width="100%" height="100%">
          {segment === 'demographic' ? (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="support_pct"
                nameKey="name"
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color ?? '#1D4ED8'} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [`${value}% support`, '']}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          ) : (
            <BarChart
              layout="vertical"
              data={data}
              margin={{ left: 20, right: 20 }}
            >
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fontWeight: 600 }}
                width={120}
              />
              <Bar dataKey="support_pct" fill="#1D4ED8" radius={[0, 4, 4, 0]} barSize={24} />
              <Tooltip
                formatter={(value: number) => [`${value}% support`, '']}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {segment === 'demographic' && (
        <div className="flex flex-wrap gap-3 mb-6">
          {data.map(item => (
            <div key={item.name} className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}: {item.support_pct}%
            </div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border-l-4 border-blue-700 rounded-r-xl p-6">
        <p className="text-sm text-slate-700 leading-relaxed">{narrative}</p>
      </div>
    </div>
  );
}

// ─── All Agents Modal ──────────────────────────────────────────────────────────

function AllAgentsModal({
  group,
  agents,
  total,
  simulationId: _simulationId,
  onAgentClick,
}: {
  group: FocusGroup;
  agents: Agent[];
  total: number;
  simulationId: string;
  onAgentClick: (agent: Agent) => void;
}) {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        All Agents — {group.label}
      </h2>
      <p className="text-xs text-slate-400 font-medium mb-6">
        Showing {agents.length} of {total} synthetic personas
      </p>
      <div className="space-y-1">
        {agents.map(agent => (
          <div
            key={agent.agent_id}
            onClick={() => onAgentClick(agent)}
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-all group"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: avatarColor(agent.name) }}
            >
              {initials(agent.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-slate-800">{agent.name}</div>
              <div className="text-[11px] text-slate-400 font-medium truncate">
                Age {agent.age} · {agent.occupation} · {agent.location} · {agent.ethnicity}
              </div>
            </div>
            <div
              className={cn(
                'text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider',
                agent.policy_sentiment === 'positive' && 'bg-green-50 text-green-700',
                agent.policy_sentiment === 'neutral' && 'bg-amber-50 text-amber-700',
                agent.policy_sentiment === 'negative' && 'bg-red-50 text-red-700',
              )}
            >
              {agent.policy_sentiment}
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-all" />
          </div>
        ))}
      </div>
    </div>
  );
}
