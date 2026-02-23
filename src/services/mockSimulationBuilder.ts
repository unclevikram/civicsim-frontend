import type { Simulation } from '../types';
import { pendingRequests, storeSimulationInSession } from './api';

/**
 * Called by the WebSocket mock when simulation_complete fires.
 * Uses the original form request (stored in pendingRequests) to build a
 * realistic simulation result that reflects the user's actual input.
 */
export function buildMockSimulationForWS(simulationId: string): Simulation {
  const req = pendingRequests.get(simulationId);
  const state = req?.state ?? 'California';
  const policyText = req?.policy_text ?? 'A universal basic income of $1,200/month for all residents earning under $100k.';
  const occupationFocus = req?.occupation_focus ?? 'All Occupations';
  const targetStakeholders = req?.target_stakeholders;
  const now = new Date().toISOString();

  const sim: Simulation = {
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
          region: `Urban residents in ${state} show significantly higher support (75%) compared to rural counterparts (35%). High cost-of-living pressures mean $1,200/month provides more immediate relief for rent and transportation.`,
          demographic: 'Hispanic and Black communities show the highest support rates (68% and 71%), reflecting greater economic vulnerability and disproportionate benefit from direct income supplements.',
          occupation: 'Gig economy workers lead support at 80%, citing income instability as their primary motivator. Tech workers are the most skeptical at 42%, concerned about inflation and long-term fiscal impact.',
          income: 'Support drops sharply above $60K/year, reflecting diminishing marginal utility. The lowest income bracket shows 88% support — the policy\'s direct beneficiaries.',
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
          region: 'Deep rural residents show the lowest support at 22%, with concerns about government dependency and farm labor supply disruption. Small-town residents are more receptive at 38%.',
          demographic: `White rural residents in ${state} show the strongest opposition (20% support), while Hispanic agricultural workers are significantly more favorable (55%) due to seasonal income insecurity.`,
          occupation: 'Agricultural workers show the lowest support (18%) — many fear it will reduce available farmhand labor. Small business owners worry about wage pressure from reduced labor supply.',
          income: 'Low-income rural residents are less enthusiastic (55%) than their urban counterparts (88%), reflecting cultural skepticism of government transfers over earned income.',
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

  // Persist to session so getSimulation() can retrieve it by ID
  storeSimulationInSession(sim);

  return sim;
}
