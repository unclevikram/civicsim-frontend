// ─── REQUESTS ────────────────────────────────────────────────────────────────

export interface CreateSimulationRequest {
  policy_text: string;
  state: string;
  occupation_focus: string;
  target_stakeholders?: string;
}

export interface UpdateFocusGroupRequest {
  agents: Array<{
    agent_id: string;
    age?: number;
    income_bracket?: string;
    occupation?: string;
    ethnicity?: string;
    location?: 'Urban' | 'Rural' | 'Suburban';
  }>;
}

export interface ChatMessageRequest {
  message: string;
  simulation_id: string;
}

// ─── CORE ENTITIES ───────────────────────────────────────────────────────────

export interface Agent {
  agent_id: string;
  name: string;
  age: number;
  income_annual: number;
  income_bracket: string;
  occupation: string;
  ethnicity: string;
  location: 'Urban' | 'Rural' | 'Suburban';
  family_status: string;
  values: string[];
  policy_sentiment: 'positive' | 'neutral' | 'negative';
  scores: {
    economic_impact: number;
    social_equity: number;
    behavioral_change: number;
    trust_in_gov: number;
  };
}

export interface SegmentBreakdownItem {
  name: string;
  count: number;
  support_pct: number;
  color?: string;
}

export interface FocusGroup {
  group_id: string;
  label: string;
  accent_color: string;
  name: string;
  description: string;
  count: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  agents: Agent[];
  segment_breakdown: {
    region: SegmentBreakdownItem[];
    demographic: SegmentBreakdownItem[];
    occupation: SegmentBreakdownItem[];
    income: SegmentBreakdownItem[];
  };
  segment_narrative: {
    region: string;
    demographic: string;
    occupation: string;
    income: string;
  };
}

export interface AggregatedInsights {
  total_personas: number;
  sentiment_distribution: Array<{
    name: 'Positive' | 'Neutral' | 'Negative';
    value: number;
    color: string;
  }>;
  group_comparison: Array<{
    dimension: string;
    group_a_score: number;
    group_b_score: number;
  }>;
  support_differential: Array<{
    segment: string;
    delta: number;
  }>;
  narrative_summary: string;
  key_findings: string[];
  confidence_score: number;
  equity_impact: 'Low' | 'Medium' | 'High';
  business_risk: 'Low' | 'Medium' | 'High';
}

export interface Simulation {
  simulation_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  policy_text: string;
  state: string;
  occupation_focus: string;
  target_stakeholders?: string;
  created_at: string;
  completed_at?: string;
  focus_groups: FocusGroup[];
  aggregated: AggregatedInsights;
}

export interface SimulationSummary {
  simulation_id: string;
  policy_text: string;
  state: string;
  created_at: string;
  status: Simulation['status'];
  total_personas: number;
  avg_support_pct: number;
}

// ─── CHAT ─────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  message_id: string;
  role: 'user' | 'agent';
  text: string;
  created_at: string;
}

export interface ChatThread {
  agent_id: string;
  simulation_id: string;
  messages: ChatMessage[];
}

export interface ChatMessageResponse {
  message_id: string;
  reply: string;
  agent_id: string;
  latency_ms: number;
}

// ─── WEBSOCKET ────────────────────────────────────────────────────────────────

export interface SimulationProgressEvent {
  type: 'step_started' | 'step_completed' | 'simulation_complete' | 'simulation_failed';
  step_index: number;
  total_steps: number;
  step_label: string;
  progress_pct: number;
  result?: Simulation;
  error?: string;
}

// ─── EXPORT / SHARE ──────────────────────────────────────────────────────────

export interface ShareResponse {
  share_url: string;
  expires_at: string;
}

// ─── PAGINATION ──────────────────────────────────────────────────────────────

export interface PaginatedAgents {
  agents: Agent[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}
