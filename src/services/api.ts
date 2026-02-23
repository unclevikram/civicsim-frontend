import type {
  Agent,
  ChatMessageRequest,
  ChatMessageResponse,
  ChatThread,
  CreateSimulationRequest,
  FocusGroup,
  PaginatedAgents,
  ShareResponse,
  Simulation,
  SimulationSummary,
  UpdateFocusGroupRequest,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
const IS_MOCK = import.meta.env.VITE_MOCK_API === 'true' || import.meta.env.VITE_MOCK_API === true;

// ─── MOCK DATA GENERATORS ─────────────────────────────────────────────────────

function buildMockSimulation(
  simulationId: string,
  req: Partial<CreateSimulationRequest> = {}
): Simulation {
  const policyText = req.policy_text ?? 'A universal basic income of $1,200/month for all residents earning under $100k.';
  const state = req.state ?? 'California';
  const occupationFocus = req.occupation_focus ?? 'All Occupations';
  const targetStakeholders = req.target_stakeholders;
  const now = new Date().toISOString();

  return {
    simulation_id: simulationId,
    status: 'completed',
    policy_text: policyText,
    state,
    occupation_focus: occupationFocus,
    target_stakeholders: targetStakeholders,
    created_at: now,
    completed_at: now,
    focus_groups: [
      {
        group_id: 'group-a',
        label: 'Focus Group A',
        accent_color: '#1D4ED8',
        name: 'Urban Dwellers',
        description:
          'Residents of major metropolitan areas with diverse income levels, including renters, service workers, and young professionals navigating high cost-of-living environments.',
        count: 45,
        sentiment: { positive: 40, neutral: 35, negative: 25 },
        agents: [
          {
            agent_id: 'agt_a001',
            name: 'Sarah',
            age: 35,
            income_annual: 60000,
            income_bracket: '$30K–$60K',
            occupation: 'Retail Worker',
            ethnicity: 'Hispanic',
            location: 'Urban',
            family_status: 'Single parent',
            values: ['economic security', 'family', 'equity'],
            policy_sentiment: 'positive',
            scores: { economic_impact: 72, social_equity: 80, behavioral_change: 55, trust_in_gov: 48 },
          },
          {
            agent_id: 'agt_a002',
            name: 'David',
            age: 42,
            income_annual: 75000,
            income_bracket: '$60K–$100K',
            occupation: 'Software Engineer',
            ethnicity: 'White',
            location: 'Urban',
            family_status: 'Married, no kids',
            values: ['innovation', 'financial independence', 'meritocracy'],
            policy_sentiment: 'neutral',
            scores: { economic_impact: 50, social_equity: 60, behavioral_change: 40, trust_in_gov: 52 },
          },
          {
            agent_id: 'agt_a003',
            name: 'Aisha',
            age: 28,
            income_annual: 38000,
            income_bracket: '$30K–$60K',
            occupation: 'Gig Economy Worker',
            ethnicity: 'Black',
            location: 'Urban',
            family_status: 'Single',
            values: ['flexibility', 'equity', 'economic security'],
            policy_sentiment: 'positive',
            scores: { economic_impact: 85, social_equity: 78, behavioral_change: 70, trust_in_gov: 42 },
          },
          {
            agent_id: 'agt_a004',
            name: 'Marco',
            age: 31,
            income_annual: 52000,
            income_bracket: '$30K–$60K',
            occupation: 'Healthcare Worker',
            ethnicity: 'Hispanic',
            location: 'Urban',
            family_status: 'Married, 1 kid',
            values: ['community health', 'fairness', 'family'],
            policy_sentiment: 'positive',
            scores: { economic_impact: 68, social_equity: 82, behavioral_change: 50, trust_in_gov: 55 },
          },
        ],
        segment_breakdown: {
          region: [
            { name: 'Urban', count: 28, support_pct: 75 },
            { name: 'Suburban', count: 12, support_pct: 55 },
            { name: 'Rural', count: 5, support_pct: 35 },
          ],
          demographic: [
            { name: 'White', count: 18, support_pct: 52, color: '#1D4ED8' },
            { name: 'Hispanic', count: 14, support_pct: 68, color: '#0891B2' },
            { name: 'Black', count: 9, support_pct: 71, color: '#7C3AED' },
            { name: 'Asian', count: 4, support_pct: 60, color: '#B45309' },
          ],
          occupation: [
            { name: 'Retail & Service', count: 15, support_pct: 78 },
            { name: 'Tech & Software', count: 10, support_pct: 42 },
            { name: 'Healthcare', count: 8, support_pct: 65 },
            { name: 'Gig Economy', count: 7, support_pct: 80 },
            { name: 'Other', count: 5, support_pct: 55 },
          ],
          income: [
            { name: '<$30K', count: 12, support_pct: 88 },
            { name: '$30K–$60K', count: 18, support_pct: 70 },
            { name: '$60K–$100K', count: 10, support_pct: 45 },
            { name: '>$100K', count: 5, support_pct: 22 },
          ],
        },
        segment_narrative: {
          region:
            'Urban residents show significantly higher support (75%) compared to rural counterparts (35%). This is primarily driven by high cost-of-living pressures in metropolitan areas where $1,200/month provides more immediate relief for rent and transportation.',
          demographic:
            'Hispanic and Black communities show the highest support rates (68% and 71%), reflecting greater economic vulnerability and disproportionate benefit from direct income supplements.',
          occupation:
            'Gig economy workers lead support at 80%, citing income instability as their primary motivator. Tech workers are the most skeptical at 42%, concerned about inflation and long-term fiscal impact.',
          income:
            'Support drops sharply above $60K/year, reflecting diminishing marginal utility. The lowest income bracket shows 88% support — the policy\'s direct beneficiaries.',
        },
      },
      {
        group_id: 'group-b',
        label: 'Focus Group B',
        accent_color: '#0891B2',
        name: 'Rural Community',
        description:
          'Individuals from small towns and agricultural areas, including farmers, local business owners, and long-time homeowners with strong ties to land and tradition.',
        count: 62,
        sentiment: { positive: 20, neutral: 55, negative: 25 },
        agents: [
          {
            agent_id: 'agt_b001',
            name: 'Michael',
            age: 55,
            income_annual: 48000,
            income_bracket: '$30K–$60K',
            occupation: 'Farmer',
            ethnicity: 'White',
            location: 'Rural',
            family_status: 'Married, 2 kids',
            values: ['self-reliance', 'tradition', 'community'],
            policy_sentiment: 'negative',
            scores: { economic_impact: 38, social_equity: 45, behavioral_change: 42, trust_in_gov: 30 },
          },
          {
            agent_id: 'agt_b002',
            name: 'Linda',
            age: 61,
            income_annual: 34000,
            income_bracket: '<$30K',
            occupation: 'Small Business Owner',
            ethnicity: 'White',
            location: 'Rural',
            family_status: 'Widowed',
            values: ['local economy', 'independence', 'fiscal conservatism'],
            policy_sentiment: 'neutral',
            scores: { economic_impact: 42, social_equity: 40, behavioral_change: 35, trust_in_gov: 28 },
          },
          {
            agent_id: 'agt_b003',
            name: 'Carlos',
            age: 44,
            income_annual: 31000,
            income_bracket: '<$30K',
            occupation: 'Agricultural Worker',
            ethnicity: 'Hispanic',
            location: 'Rural',
            family_status: 'Married, 3 kids',
            values: ['family', 'hard work', 'community'],
            policy_sentiment: 'positive',
            scores: { economic_impact: 65, social_equity: 72, behavioral_change: 58, trust_in_gov: 35 },
          },
          {
            agent_id: 'agt_b004',
            name: 'Ruth',
            age: 67,
            income_annual: 28000,
            income_bracket: '<$30K',
            occupation: 'Retired',
            ethnicity: 'White',
            location: 'Rural',
            family_status: 'Married',
            values: ['security', 'tradition', 'self-sufficiency'],
            policy_sentiment: 'neutral',
            scores: { economic_impact: 48, social_equity: 38, behavioral_change: 25, trust_in_gov: 32 },
          },
        ],
        segment_breakdown: {
          region: [
            { name: 'Rural', count: 48, support_pct: 22 },
            { name: 'Small Town', count: 10, support_pct: 38 },
            { name: 'Suburban', count: 4, support_pct: 50 },
          ],
          demographic: [
            { name: 'White', count: 45, support_pct: 20, color: '#1D4ED8' },
            { name: 'Hispanic', count: 10, support_pct: 55, color: '#0891B2' },
            { name: 'Black', count: 5, support_pct: 48, color: '#7C3AED' },
            { name: 'Other', count: 2, support_pct: 35, color: '#B45309' },
          ],
          occupation: [
            { name: 'Agricultural Workers', count: 22, support_pct: 18 },
            { name: 'Small Business Owners', count: 18, support_pct: 25 },
            { name: 'Transportation', count: 10, support_pct: 38 },
            { name: 'Construction', count: 8, support_pct: 30 },
            { name: 'Other', count: 4, support_pct: 42 },
          ],
          income: [
            { name: '<$30K', count: 15, support_pct: 55 },
            { name: '$30K–$60K', count: 32, support_pct: 22 },
            { name: '$60K–$100K', count: 12, support_pct: 12 },
            { name: '>$100K', count: 3, support_pct: 8 },
          ],
        },
        segment_narrative: {
          region:
            'Deep rural residents show the lowest support at 22%, with concerns about government dependency and farm labor supply disruption. Small-town residents are more receptive at 38%.',
          demographic:
            'White rural residents show the strongest opposition (20% support), while Hispanic agricultural workers are significantly more favorable (55%) due to seasonal income insecurity.',
          occupation:
            'Agricultural workers show the lowest support (18%) — many fear it will reduce available farmhand labor. Small business owners worry about wage pressure from reduced labor supply.',
          income:
            'Low-income rural residents are less enthusiastic (55%) than their urban counterparts (88%), reflecting cultural skepticism of government transfers over earned income.',
        },
      },
    ],
    aggregated: {
      total_personas: 107,
      sentiment_distribution: [
        { name: 'Positive', value: 45, color: '#16A34A' },
        { name: 'Neutral', value: 40, color: '#D97706' },
        { name: 'Negative', value: 15, color: '#DC2626' },
      ],
      group_comparison: [
        { dimension: 'Economic Impact', group_a_score: 65, group_b_score: 38 },
        { dimension: 'Social Equity', group_a_score: 72, group_b_score: 45 },
        { dimension: 'Behavioral Change', group_a_score: 55, group_b_score: 42 },
        { dimension: 'Trust in Gov.', group_a_score: 48, group_b_score: 30 },
      ],
      support_differential: [
        { segment: 'Urban renters', delta: 20 },
        { segment: 'Gig economy workers', delta: 18 },
        { segment: 'Suburban families', delta: 5 },
        { segment: 'Small business owners', delta: -10 },
        { segment: 'Rural farmers', delta: -15 },
      ],
      narrative_summary: `Overall, low-income urban workers show strong optimism about this policy in ${state}, citing relief from cost-of-living pressure. Rural small business owners express significant concern about increased operational costs and reduced labor supply. Suburban families show a slight positive shift, anticipating indirect economic benefits. The policy demonstrates strong equity benefits for the lowest income quartile but creates economic tension for rural employers.`,
      key_findings: [
        'Gig economy workers are the strongest supporters at 80% approval — income instability is the primary driver.',
        'Rural agricultural workers show the highest opposition (18% support), fearing labor supply disruption.',
        'The policy reduces simulated financial stress by 34% for personas earning under $30K/year.',
        'Trust in government scores remain low across all groups, suggesting the policy needs transparency measures.',
        'Behavioral change scores suggest 22% of personas would reduce secondary employment hours.',
      ],
      confidence_score: 78,
      equity_impact: 'High',
      business_risk: 'Medium',
    },
  };
}

const MOCK_SIMULATIONS: SimulationSummary[] = [
  {
    simulation_id: 'sim_1740221400000',
    policy_text: 'Universal Basic Income of $1,200/month',
    state: 'California',
    created_at: '2026-02-22T10:30:00Z',
    status: 'completed',
    total_personas: 107,
    avg_support_pct: 45,
  },
  {
    simulation_id: 'sim_1740000000001',
    policy_text: 'Minimum Wage Increase to $20/hr',
    state: 'New York',
    created_at: '2026-02-18T14:22:00Z',
    status: 'completed',
    total_personas: 89,
    avg_support_pct: 62,
  },
  {
    simulation_id: 'sim_1739800000002',
    policy_text: 'Housing Rent Control — 5% annual cap',
    state: 'Texas',
    created_at: '2026-02-14T09:10:00Z',
    status: 'completed',
    total_personas: 134,
    avg_support_pct: 31,
  },
];

// In-memory store for simulations created during this session
const sessionSimulations = new Map<string, Simulation>();

function generateSimulationId(): string {
  return `sim_${Date.now()}`;
}

// ─── API FUNCTIONS ────────────────────────────────────────────────────────────

// Store the last form request so WS mock can use it to generate realistic data
export const pendingRequests = new Map<string, CreateSimulationRequest>();

export async function createSimulation(
  req: CreateSimulationRequest
): Promise<{ simulation_id: string; status: string }> {
  if (IS_MOCK) {
    const simulation_id = generateSimulationId();
    pendingRequests.set(simulation_id, req);
    await delay(300);
    return { simulation_id, status: 'queued' };
  }

  const res = await fetch(`${BASE_URL}/api/v1/simulations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Failed to create simulation: ${res.status}`);
  return res.json();
}

export async function getSimulation(simulationId: string): Promise<Simulation> {
  if (IS_MOCK) {
    // Check session store first (for newly created simulations)
    const sessionSim = sessionSimulations.get(simulationId);
    if (sessionSim) return sessionSim;
    // Fall back to mock static data
    const req = pendingRequests.get(simulationId);
    await delay(200);
    return buildMockSimulation(simulationId, req);
  }

  const res = await fetch(`${BASE_URL}/api/v1/simulations/${simulationId}`);
  if (!res.ok) throw new Error(`Failed to fetch simulation: ${res.status}`);
  return res.json();
}

export function storeSimulationInSession(sim: Simulation): void {
  sessionSimulations.set(sim.simulation_id, sim);
}

export async function listSimulations(): Promise<SimulationSummary[]> {
  if (IS_MOCK) {
    await delay(150);
    // Append any session simulations to the mock list
    const sessionEntries: SimulationSummary[] = Array.from(sessionSimulations.values()).map(sim => ({
      simulation_id: sim.simulation_id,
      policy_text: sim.policy_text,
      state: sim.state,
      created_at: sim.created_at,
      status: sim.status,
      total_personas: sim.aggregated.total_personas,
      avg_support_pct: sim.aggregated.sentiment_distribution.find(s => s.name === 'Positive')?.value ?? 0,
    }));
    return [...sessionEntries, ...MOCK_SIMULATIONS];
  }

  const res = await fetch(`${BASE_URL}/api/v1/simulations`);
  if (!res.ok) throw new Error(`Failed to list simulations: ${res.status}`);
  return res.json();
}

export async function getAgentsByGroup(
  simulationId: string,
  groupId: string,
  page = 1,
  perPage = 20
): Promise<PaginatedAgents> {
  if (IS_MOCK) {
    const sim = await getSimulation(simulationId);
    const group = sim.focus_groups.find(g => g.group_id === groupId);
    const agents = group?.agents ?? [];
    await delay(150);
    return {
      agents,
      total: group?.count ?? agents.length,
      page,
      per_page: perPage,
      has_more: agents.length > perPage,
    };
  }

  const res = await fetch(
    `${BASE_URL}/api/v1/simulations/${simulationId}/focus-groups/${groupId}/agents?page=${page}&per_page=${perPage}`
  );
  if (!res.ok) throw new Error(`Failed to fetch agents: ${res.status}`);
  return res.json();
}

export async function updateFocusGroup(
  simulationId: string,
  groupId: string,
  req: UpdateFocusGroupRequest
): Promise<FocusGroup> {
  if (IS_MOCK) {
    const sim = await getSimulation(simulationId);
    const group = sim.focus_groups.find(g => g.group_id === groupId)!;
    // Apply edits to the in-memory group agents
    const updatedAgents = group.agents.map(agent => {
      const edit = req.agents.find(e => e.agent_id === agent.agent_id);
      if (!edit) return agent;
      return {
        ...agent,
        ...(edit.age !== undefined && { age: edit.age }),
        ...(edit.income_bracket !== undefined && { income_bracket: edit.income_bracket }),
        ...(edit.occupation !== undefined && { occupation: edit.occupation }),
        ...(edit.ethnicity !== undefined && { ethnicity: edit.ethnicity }),
        ...(edit.location !== undefined && { location: edit.location }),
      };
    });
    const updatedGroup = { ...group, agents: updatedAgents };
    // Persist to session store
    const updatedSim: Simulation = {
      ...sim,
      focus_groups: sim.focus_groups.map(g => (g.group_id === groupId ? updatedGroup : g)),
    };
    sessionSimulations.set(simulationId, updatedSim);
    await delay(300);
    return updatedGroup;
  }

  const res = await fetch(
    `${BASE_URL}/api/v1/simulations/${simulationId}/focus-groups/${groupId}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }
  );
  if (!res.ok) throw new Error(`Failed to update focus group: ${res.status}`);
  return res.json();
}

export async function getAgent(agentId: string): Promise<Agent> {
  if (IS_MOCK) {
    // Search all session simulations, then fall back to mock
    for (const sim of sessionSimulations.values()) {
      for (const group of sim.focus_groups) {
        const agent = group.agents.find(a => a.agent_id === agentId);
        if (agent) return agent;
      }
    }
    const mockSim = buildMockSimulation('lookup');
    for (const group of mockSim.focus_groups) {
      const agent = group.agents.find(a => a.agent_id === agentId);
      if (agent) { await delay(100); return agent; }
    }
    throw new Error(`Agent ${agentId} not found`);
  }

  const res = await fetch(`${BASE_URL}/api/v1/agents/${agentId}`);
  if (!res.ok) throw new Error(`Failed to fetch agent: ${res.status}`);
  return res.json();
}

export async function getChatHistory(
  agentId: string,
  simulationId: string
): Promise<ChatThread> {
  if (IS_MOCK) {
    await delay(100);
    return {
      agent_id: agentId,
      simulation_id: simulationId,
      messages: [
        {
          message_id: 'msg_init_001',
          role: 'user',
          text: "Hi, I'd like to understand how this policy would affect your daily life.",
          created_at: new Date(Date.now() - 60000).toISOString(),
        },
        {
          message_id: 'msg_init_002',
          role: 'agent',
          text: "Hi. Honestly, it would be a relief. Some months are really tight after rent and basic bills. An extra $1,200 would mean I could stop working double shifts just to cover basics. It would let me spend more time with my family and maybe take a course to move into a better field.",
          created_at: new Date(Date.now() - 59000).toISOString(),
        },
        {
          message_id: 'msg_init_003',
          role: 'user',
          text: 'Are you worried it might affect your current employment or wages?',
          created_at: new Date(Date.now() - 30000).toISOString(),
        },
        {
          message_id: 'msg_init_004',
          role: 'agent',
          text: "That's fair. I don't think it would make me quit — my job doesn't pay enough on its own even with this supplement. But I worry some employers would use it as an excuse not to raise wages. That concerns me more than losing motivation to work.",
          created_at: new Date(Date.now() - 29000).toISOString(),
        },
      ],
    };
  }

  const res = await fetch(
    `${BASE_URL}/api/v1/agents/${agentId}/chat?simulation_id=${simulationId}`
  );
  if (!res.ok) throw new Error(`Failed to fetch chat history: ${res.status}`);
  return res.json();
}

const MOCK_REPLIES = [
  "That's a complicated question for me. On one hand, it would give me breathing room. On the other, I worry about what happens to people who depend on employer benefits if companies shift their behavior in response.",
  "Honestly, I hadn't thought about it that way. But you're right — the ripple effects matter. I'd want the policy to have guardrails so it doesn't just benefit those of us who are already somewhat stable.",
  "I think the biggest thing for me is dignity. Not having to choose between groceries and medicine. That's what this kind of supplement actually means at my income level.",
  "My main concern is whether this would actually last. Policies come and go. I'd need to see real long-term commitment before I change how I live or work based on it.",
  "The way I see it, it depends entirely on how it's funded. If it means cuts to other programs I rely on, then I'm not sure it's a net positive for people like me.",
];

let mockReplyIndex = 0;

export async function sendChatMessage(
  agentId: string,
  req: ChatMessageRequest
): Promise<ChatMessageResponse> {
  if (IS_MOCK) {
    await delay(1200);
    const reply = MOCK_REPLIES[mockReplyIndex % MOCK_REPLIES.length];
    mockReplyIndex++;
    return {
      message_id: `msg_${Date.now()}`,
      reply,
      agent_id: agentId,
      latency_ms: 1200,
    };
  }

  const res = await fetch(`${BASE_URL}/api/v1/agents/${agentId}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Failed to send chat message: ${res.status}`);
  return res.json();
}

export async function exportSimulationPdf(simulationId: string): Promise<Blob> {
  if (IS_MOCK) {
    await delay(800);
    // Return a minimal valid PDF blob as placeholder
    const pdfContent = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF`;
    return new Blob([pdfContent], { type: 'application/pdf' });
  }

  const res = await fetch(`${BASE_URL}/api/v1/simulations/${simulationId}/export/pdf`);
  if (!res.ok) throw new Error(`Failed to export PDF: ${res.status}`);
  return res.blob();
}

export async function shareSimulation(simulationId: string): Promise<ShareResponse> {
  if (IS_MOCK) {
    await delay(400);
    return {
      share_url: `${window.location.origin}/shared/${simulationId}?token=mock_${Date.now()}`,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  const res = await fetch(`${BASE_URL}/api/v1/simulations/${simulationId}/share`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Failed to share simulation: ${res.status}`);
  return res.json();
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
