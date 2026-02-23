# CivicSim — Backend API Contract

> **Version:** v1
> **Base URL (REST):** `https://api.civicsim.app` (prod) · `http://localhost:8000` (dev)
> **Base URL (WebSocket):** `wss://api.civicsim.app` (prod) · `ws://localhost:8000` (dev)
> **Content-Type:** `application/json` for all requests/responses unless noted otherwise

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Error Format](#2-error-format)
3. [Data Types Reference](#3-data-types-reference)
4. [Simulations](#4-simulations)
   - [POST /api/v1/simulations](#post-apiv1simulations)
   - [GET /api/v1/simulations](#get-apiv1simulations)
   - [GET /api/v1/simulations/:simulationId](#get-apiv1simulationssimulationid)
   - [DELETE /api/v1/simulations/:simulationId](#delete-apiv1simulationssimulationid)
   - [GET /api/v1/simulations/:simulationId/export/pdf](#get-apiv1simulationssimulationidexportpdf)
   - [POST /api/v1/simulations/:simulationId/share](#post-apiv1simulationssimulationidshare)
5. [Focus Groups & Agents](#5-focus-groups--agents)
   - [GET /api/v1/simulations/:simulationId/focus-groups/:groupId/agents](#get-apiv1simulationssimulationidfocus-groupsgroupidagents)
   - [PATCH /api/v1/simulations/:simulationId/focus-groups/:groupId](#patch-apiv1simulationssimulationidfocus-groupsgroupid)
   - [GET /api/v1/agents/:agentId](#get-apiv1agentsagentid)
6. [Chat](#6-chat)
   - [GET /api/v1/agents/:agentId/chat](#get-apiv1agentsagentidchat)
   - [POST /api/v1/agents/:agentId/chat](#post-apiv1agentsagentidchat)
7. [WebSocket — Simulation Progress](#7-websocket--simulation-progress)
8. [Full JSON Examples](#8-full-json-examples)

---

## 1. Authentication

> To be defined. Recommended: Bearer token (JWT) in `Authorization` header.

```
Authorization: Bearer <token>
```

All endpoints below assume the request is authenticated. Unauthenticated requests return `401`.

---

## 2. Error Format

All errors return the following shape:

```json
{
  "error": {
    "code": "SIMULATION_NOT_FOUND",
    "message": "Simulation sim_abc123 was not found.",
    "details": {}
  }
}
```

| HTTP Status | When to use |
|-------------|-------------|
| `400` | Malformed request body / missing required fields |
| `401` | Missing or invalid auth token |
| `403` | Authenticated but not authorized |
| `404` | Resource not found |
| `422` | Validation error (e.g. invalid state name) |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

---

## 3. Data Types Reference

### Agent

```json
{
  "agent_id": "agt_a001",
  "name": "Sarah",
  "age": 35,
  "income_annual": 60000,
  "income_bracket": "$30K–$60K",
  "occupation": "Retail Worker",
  "ethnicity": "Hispanic",
  "location": "Urban",
  "family_status": "Single parent",
  "values": ["economic security", "family", "equity"],
  "policy_sentiment": "positive",
  "scores": {
    "economic_impact": 72,
    "social_equity": 80,
    "behavioral_change": 55,
    "trust_in_gov": 48
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `agent_id` | `string` | Unique identifier. Prefix `agt_`. |
| `name` | `string` | First name of the synthetic persona |
| `age` | `integer` | Age in years |
| `income_annual` | `integer` | Annual income in USD |
| `income_bracket` | `string` | One of: `"<$30K"`, `"$30K–$60K"`, `"$60K–$100K"`, `">$100K"` |
| `occupation` | `string` | Free-text occupation label |
| `ethnicity` | `string` | One of: `"White"`, `"Hispanic"`, `"Black"`, `"Asian"`, `"Native American"`, `"Other"` |
| `location` | `string` | One of: `"Urban"`, `"Rural"`, `"Suburban"` |
| `family_status` | `string` | Free-text e.g. `"Single parent"`, `"Married, 2 kids"`, `"Single"`, `"Widowed"` |
| `values` | `string[]` | 2–5 core values the persona holds |
| `policy_sentiment` | `string` | One of: `"positive"`, `"neutral"`, `"negative"` |
| `scores.economic_impact` | `integer` | 0–100. How positively the persona views the economic effect |
| `scores.social_equity` | `integer` | 0–100. Perceived fairness and equity impact |
| `scores.behavioral_change` | `integer` | 0–100. Likelihood of behavioral change in response to policy |
| `scores.trust_in_gov` | `integer` | 0–100. Trust in government to implement this policy well |

---

### SegmentBreakdownItem

```json
{
  "name": "Urban",
  "count": 28,
  "support_pct": 75,
  "color": "#1D4ED8"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Label for this segment (e.g. `"Urban"`, `"Hispanic"`, `"$30K–$60K"`) |
| `count` | `integer` | Number of personas in this segment |
| `support_pct` | `integer` | 0–100. Percentage of this segment that supports the policy |
| `color` | `string?` | Optional hex color. Required only for `demographic` breakdown (for chart rendering) |

---

### FocusGroup

```json
{
  "group_id": "group-a",
  "label": "Focus Group A",
  "accent_color": "#1D4ED8",
  "name": "Urban Dwellers",
  "description": "...",
  "count": 45,
  "sentiment": {
    "positive": 40,
    "neutral": 35,
    "negative": 25
  },
  "agents": [ /* Agent[] — first page, ≤10 */ ],
  "segment_breakdown": {
    "region": [ /* SegmentBreakdownItem[] */ ],
    "demographic": [ /* SegmentBreakdownItem[] */ ],
    "occupation": [ /* SegmentBreakdownItem[] */ ],
    "income": [ /* SegmentBreakdownItem[] */ ]
  },
  "segment_narrative": {
    "region": "Urban residents show significantly higher support...",
    "demographic": "Hispanic and Black communities show the highest support...",
    "occupation": "Gig economy workers lead support at 80%...",
    "income": "Support drops sharply above $60K/year..."
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `group_id` | `string` | `"group-a"` or `"group-b"` |
| `label` | `string` | Display label: `"Focus Group A"` / `"Focus Group B"` |
| `accent_color` | `string` | Hex color used for UI theming |
| `name` | `string` | Human-readable group identity (e.g. `"Urban Dwellers"`) |
| `description` | `string` | 1–3 sentence description of who this group represents |
| `count` | `integer` | Total number of synthetic personas in this group |
| `sentiment.positive` | `integer` | Percentage (0–100) with positive sentiment. Must sum to 100 with neutral+negative. |
| `sentiment.neutral` | `integer` | Percentage (0–100) |
| `sentiment.negative` | `integer` | Percentage (0–100) |
| `agents` | `Agent[]` | First page of agents (up to 10). Use paginated endpoint for full list. |
| `segment_breakdown.region` | `SegmentBreakdownItem[]` | 2–5 items |
| `segment_breakdown.demographic` | `SegmentBreakdownItem[]` | 3–6 items. Must include `color` field. |
| `segment_breakdown.occupation` | `SegmentBreakdownItem[]` | 3–6 items |
| `segment_breakdown.income` | `SegmentBreakdownItem[]` | Must use standard brackets: `<$30K`, `$30K–$60K`, `$60K–$100K`, `>$100K` |
| `segment_narrative.*` | `string` | 2–4 sentence analysis paragraph per segment |

---

### AggregatedInsights

```json
{
  "total_personas": 107,
  "sentiment_distribution": [
    { "name": "Positive", "value": 45, "color": "#16A34A" },
    { "name": "Neutral",  "value": 40, "color": "#D97706" },
    { "name": "Negative", "value": 15, "color": "#DC2626" }
  ],
  "group_comparison": [
    { "dimension": "Economic Impact",   "group_a_score": 65, "group_b_score": 38 },
    { "dimension": "Social Equity",     "group_a_score": 72, "group_b_score": 45 },
    { "dimension": "Behavioral Change", "group_a_score": 55, "group_b_score": 42 },
    { "dimension": "Trust in Gov.",     "group_a_score": 48, "group_b_score": 30 }
  ],
  "support_differential": [
    { "segment": "Urban renters",       "delta": 20  },
    { "segment": "Gig economy workers", "delta": 18  },
    { "segment": "Suburban families",   "delta": 5   },
    { "segment": "Small business owners", "delta": -10 },
    { "segment": "Rural farmers",       "delta": -15 }
  ],
  "narrative_summary": "Overall, low-income urban workers show strong optimism...",
  "key_findings": [
    "Gig economy workers are the strongest supporters at 80% approval.",
    "Rural agricultural workers show the highest opposition at 18% support.",
    "The policy reduces simulated financial stress by 34% for personas earning under $30K/year.",
    "Trust in government scores remain low across all groups.",
    "22% of personas would reduce secondary employment hours."
  ],
  "confidence_score": 78,
  "equity_impact": "High",
  "business_risk": "Medium"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `total_personas` | `integer` | Sum of all focus group counts |
| `sentiment_distribution` | `Array` | Exactly 3 items: Positive, Neutral, Negative. Values must sum to 100. Colors are fixed: Positive `#16A34A`, Neutral `#D97706`, Negative `#DC2626`. |
| `group_comparison` | `Array` | Exactly 4 dimension objects. Scores are 0–100. |
| `group_comparison[].dimension` | `string` | One of: `"Economic Impact"`, `"Social Equity"`, `"Behavioral Change"`, `"Trust in Gov."` |
| `support_differential` | `Array` | 3–7 items. `delta` is -25 to +25. Positive = above-average support. |
| `narrative_summary` | `string` | 2–4 sentence LLM-generated summary paragraph |
| `key_findings` | `string[]` | 3–5 bullet-point findings |
| `confidence_score` | `integer` | 0–100. Model's confidence in the simulation quality |
| `equity_impact` | `string` | One of: `"Low"`, `"Medium"`, `"High"` |
| `business_risk` | `string` | One of: `"Low"`, `"Medium"`, `"High"` |

---

### Simulation (full object)

```json
{
  "simulation_id": "sim_1740221400000",
  "status": "completed",
  "policy_text": "A universal basic income of $1,200/month for all residents earning under $100k.",
  "state": "California",
  "occupation_focus": "Retail & Service",
  "target_stakeholders": "Low-wage workers, Single parents",
  "created_at": "2026-02-22T10:30:00Z",
  "completed_at": "2026-02-22T10:30:45Z",
  "focus_groups": [ /* FocusGroup[] — always 2 groups */ ],
  "aggregated": { /* AggregatedInsights */ }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `simulation_id` | `string` | Unique ID. Prefix `sim_`. |
| `status` | `string` | One of: `"queued"`, `"running"`, `"completed"`, `"failed"` |
| `policy_text` | `string` | The raw policy description submitted by the user |
| `state` | `string` | US state name (full name, e.g. `"California"`) |
| `occupation_focus` | `string` | One of the 11 occupation categories, or `"All Occupations"` |
| `target_stakeholders` | `string?` | Optional free-text stakeholder description |
| `created_at` | `string` | ISO 8601 timestamp |
| `completed_at` | `string?` | ISO 8601 timestamp. Null until status is `"completed"`. |
| `focus_groups` | `FocusGroup[]` | Always exactly 2 groups |
| `aggregated` | `AggregatedInsights` | Cross-group aggregated data |

---

### SimulationSummary (for list views)

```json
{
  "simulation_id": "sim_1740221400000",
  "policy_text": "Universal Basic Income of $1,200/month",
  "state": "California",
  "created_at": "2026-02-22T10:30:00Z",
  "status": "completed",
  "total_personas": 107,
  "avg_support_pct": 45
}
```

---

## 4. Simulations

### POST /api/v1/simulations

Create a new simulation job. The backend kicks off async persona generation.

**Request body:**

```json
{
  "policy_text": "A universal basic income of $1,200/month for all residents earning under $100k.",
  "state": "California",
  "occupation_focus": "Retail & Service",
  "target_stakeholders": "Low-wage workers, Single parents"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `policy_text` | `string` | ✅ | Plain-language policy description. Min 20 chars, max 5000 chars. |
| `state` | `string` | ✅ | Full US state name. Must match one of the 50 states. |
| `occupation_focus` | `string` | ✅ | Must be one of the 11 valid occupation categories (see below) or `"All Occupations"`. |
| `target_stakeholders` | `string` | ❌ | Optional. Free-text. Max 500 chars. |

**Valid occupation values:**
`"All Occupations"`, `"Healthcare Workers"`, `"Agricultural Workers"`, `"Tech & Software"`, `"Retail & Service"`, `"Education"`, `"Construction"`, `"Transportation"`, `"Manufacturing"`, `"Gig Economy Workers"`, `"Small Business Owners"`

**Response `201 Created`:**

```json
{
  "simulation_id": "sim_1740221400000",
  "status": "queued"
}
```

The frontend will immediately navigate to the loading page and open the WebSocket connection using the returned `simulation_id`.

---

### GET /api/v1/simulations

Returns a list of all simulations for the authenticated user, newest first.

**Response `200 OK`:**

```json
[
  {
    "simulation_id": "sim_1740221400000",
    "policy_text": "Universal Basic Income of $1,200/month",
    "state": "California",
    "created_at": "2026-02-22T10:30:00Z",
    "status": "completed",
    "total_personas": 107,
    "avg_support_pct": 45
  },
  {
    "simulation_id": "sim_1740000000001",
    "policy_text": "Minimum Wage Increase to $20/hr",
    "state": "New York",
    "created_at": "2026-02-18T14:22:00Z",
    "status": "completed",
    "total_personas": 89,
    "avg_support_pct": 62
  },
  {
    "simulation_id": "sim_1739800000002",
    "policy_text": "Housing Rent Control — 5% annual cap",
    "state": "Texas",
    "created_at": "2026-02-14T09:10:00Z",
    "status": "completed",
    "total_personas": 134,
    "avg_support_pct": 31
  }
]
```

---

### GET /api/v1/simulations/:simulationId

Returns the full simulation object including both focus groups and aggregated insights.

**Response `200 OK`:**

```json
{
  "simulation_id": "sim_1740221400000",
  "status": "completed",
  "policy_text": "A universal basic income of $1,200/month for all residents earning under $100k.",
  "state": "California",
  "occupation_focus": "Retail & Service",
  "target_stakeholders": "Low-wage workers, Single parents",
  "created_at": "2026-02-22T10:30:00Z",
  "completed_at": "2026-02-22T10:30:45Z",
  "focus_groups": [
    {
      "group_id": "group-a",
      "label": "Focus Group A",
      "accent_color": "#1D4ED8",
      "name": "Urban Dwellers",
      "description": "Residents of major metropolitan areas with diverse income levels, including renters, service workers, and young professionals navigating high cost-of-living environments.",
      "count": 45,
      "sentiment": {
        "positive": 40,
        "neutral": 35,
        "negative": 25
      },
      "agents": [
        {
          "agent_id": "agt_a001",
          "name": "Sarah",
          "age": 35,
          "income_annual": 60000,
          "income_bracket": "$30K–$60K",
          "occupation": "Retail Worker",
          "ethnicity": "Hispanic",
          "location": "Urban",
          "family_status": "Single parent",
          "values": ["economic security", "family", "equity"],
          "policy_sentiment": "positive",
          "scores": {
            "economic_impact": 72,
            "social_equity": 80,
            "behavioral_change": 55,
            "trust_in_gov": 48
          }
        },
        {
          "agent_id": "agt_a002",
          "name": "David",
          "age": 42,
          "income_annual": 75000,
          "income_bracket": "$60K–$100K",
          "occupation": "Software Engineer",
          "ethnicity": "White",
          "location": "Urban",
          "family_status": "Married, no kids",
          "values": ["innovation", "financial independence", "meritocracy"],
          "policy_sentiment": "neutral",
          "scores": {
            "economic_impact": 50,
            "social_equity": 60,
            "behavioral_change": 40,
            "trust_in_gov": 52
          }
        },
        {
          "agent_id": "agt_a003",
          "name": "Aisha",
          "age": 28,
          "income_annual": 38000,
          "income_bracket": "$30K–$60K",
          "occupation": "Gig Economy Worker",
          "ethnicity": "Black",
          "location": "Urban",
          "family_status": "Single",
          "values": ["flexibility", "equity", "economic security"],
          "policy_sentiment": "positive",
          "scores": {
            "economic_impact": 85,
            "social_equity": 78,
            "behavioral_change": 70,
            "trust_in_gov": 42
          }
        },
        {
          "agent_id": "agt_a004",
          "name": "Marco",
          "age": 31,
          "income_annual": 52000,
          "income_bracket": "$30K–$60K",
          "occupation": "Healthcare Worker",
          "ethnicity": "Hispanic",
          "location": "Urban",
          "family_status": "Married, 1 kid",
          "values": ["community health", "fairness", "family"],
          "policy_sentiment": "positive",
          "scores": {
            "economic_impact": 68,
            "social_equity": 82,
            "behavioral_change": 50,
            "trust_in_gov": 55
          }
        }
      ],
      "segment_breakdown": {
        "region": [
          { "name": "Urban",    "count": 28, "support_pct": 75 },
          { "name": "Suburban", "count": 12, "support_pct": 55 },
          { "name": "Rural",    "count": 5,  "support_pct": 35 }
        ],
        "demographic": [
          { "name": "White",    "count": 18, "support_pct": 52, "color": "#1D4ED8" },
          { "name": "Hispanic", "count": 14, "support_pct": 68, "color": "#0891B2" },
          { "name": "Black",    "count": 9,  "support_pct": 71, "color": "#7C3AED" },
          { "name": "Asian",    "count": 4,  "support_pct": 60, "color": "#B45309" }
        ],
        "occupation": [
          { "name": "Retail & Service", "count": 15, "support_pct": 78 },
          { "name": "Tech & Software",  "count": 10, "support_pct": 42 },
          { "name": "Healthcare",       "count": 8,  "support_pct": 65 },
          { "name": "Gig Economy",      "count": 7,  "support_pct": 80 },
          { "name": "Other",            "count": 5,  "support_pct": 55 }
        ],
        "income": [
          { "name": "<$30K",      "count": 12, "support_pct": 88 },
          { "name": "$30K–$60K",  "count": 18, "support_pct": 70 },
          { "name": "$60K–$100K", "count": 10, "support_pct": 45 },
          { "name": ">$100K",     "count": 5,  "support_pct": 22 }
        ]
      },
      "segment_narrative": {
        "region": "Urban residents show significantly higher support (75%) compared to rural counterparts (35%). This is primarily driven by high cost-of-living pressures in metropolitan areas where $1,200/month provides more immediate relief for rent and transportation.",
        "demographic": "Hispanic and Black communities show the highest support rates (68% and 71%), reflecting greater economic vulnerability and disproportionate benefit from direct income supplements.",
        "occupation": "Gig economy workers lead support at 80%, citing income instability as their primary motivator. Tech workers are the most skeptical at 42%, concerned about inflation and long-term fiscal impact.",
        "income": "Support drops sharply above $60K/year, reflecting diminishing marginal utility. The lowest income bracket shows 88% support — the policy's direct beneficiaries."
      }
    },
    {
      "group_id": "group-b",
      "label": "Focus Group B",
      "accent_color": "#0891B2",
      "name": "Rural Community",
      "description": "Individuals from small towns and agricultural areas, including farmers, local business owners, and long-time homeowners with strong ties to land and tradition.",
      "count": 62,
      "sentiment": {
        "positive": 20,
        "neutral": 55,
        "negative": 25
      },
      "agents": [
        {
          "agent_id": "agt_b001",
          "name": "Michael",
          "age": 55,
          "income_annual": 48000,
          "income_bracket": "$30K–$60K",
          "occupation": "Farmer",
          "ethnicity": "White",
          "location": "Rural",
          "family_status": "Married, 2 kids",
          "values": ["self-reliance", "tradition", "community"],
          "policy_sentiment": "negative",
          "scores": {
            "economic_impact": 38,
            "social_equity": 45,
            "behavioral_change": 42,
            "trust_in_gov": 30
          }
        },
        {
          "agent_id": "agt_b002",
          "name": "Linda",
          "age": 61,
          "income_annual": 34000,
          "income_bracket": "<$30K",
          "occupation": "Small Business Owner",
          "ethnicity": "White",
          "location": "Rural",
          "family_status": "Widowed",
          "values": ["local economy", "independence", "fiscal conservatism"],
          "policy_sentiment": "neutral",
          "scores": {
            "economic_impact": 42,
            "social_equity": 40,
            "behavioral_change": 35,
            "trust_in_gov": 28
          }
        },
        {
          "agent_id": "agt_b003",
          "name": "Carlos",
          "age": 44,
          "income_annual": 31000,
          "income_bracket": "<$30K",
          "occupation": "Agricultural Worker",
          "ethnicity": "Hispanic",
          "location": "Rural",
          "family_status": "Married, 3 kids",
          "values": ["family", "hard work", "community"],
          "policy_sentiment": "positive",
          "scores": {
            "economic_impact": 65,
            "social_equity": 72,
            "behavioral_change": 58,
            "trust_in_gov": 35
          }
        },
        {
          "agent_id": "agt_b004",
          "name": "Ruth",
          "age": 67,
          "income_annual": 28000,
          "income_bracket": "<$30K",
          "occupation": "Retired",
          "ethnicity": "White",
          "location": "Rural",
          "family_status": "Married",
          "values": ["security", "tradition", "self-sufficiency"],
          "policy_sentiment": "neutral",
          "scores": {
            "economic_impact": 48,
            "social_equity": 38,
            "behavioral_change": 25,
            "trust_in_gov": 32
          }
        }
      ],
      "segment_breakdown": {
        "region": [
          { "name": "Rural",      "count": 48, "support_pct": 22 },
          { "name": "Small Town", "count": 10, "support_pct": 38 },
          { "name": "Suburban",   "count": 4,  "support_pct": 50 }
        ],
        "demographic": [
          { "name": "White",    "count": 45, "support_pct": 20, "color": "#1D4ED8" },
          { "name": "Hispanic", "count": 10, "support_pct": 55, "color": "#0891B2" },
          { "name": "Black",    "count": 5,  "support_pct": 48, "color": "#7C3AED" },
          { "name": "Other",    "count": 2,  "support_pct": 35, "color": "#B45309" }
        ],
        "occupation": [
          { "name": "Agricultural Workers",  "count": 22, "support_pct": 18 },
          { "name": "Small Business Owners", "count": 18, "support_pct": 25 },
          { "name": "Transportation",        "count": 10, "support_pct": 38 },
          { "name": "Construction",          "count": 8,  "support_pct": 30 },
          { "name": "Other",                 "count": 4,  "support_pct": 42 }
        ],
        "income": [
          { "name": "<$30K",      "count": 15, "support_pct": 55 },
          { "name": "$30K–$60K",  "count": 32, "support_pct": 22 },
          { "name": "$60K–$100K", "count": 12, "support_pct": 12 },
          { "name": ">$100K",     "count": 3,  "support_pct": 8  }
        ]
      },
      "segment_narrative": {
        "region": "Deep rural residents show the lowest support at 22%, with concerns about government dependency and farm labor supply disruption. Small-town residents are more receptive at 38%.",
        "demographic": "White rural residents show the strongest opposition (20% support), while Hispanic agricultural workers are significantly more favorable (55%) due to seasonal income insecurity.",
        "occupation": "Agricultural workers show the lowest support (18%) — many fear it will reduce available farmhand labor. Small business owners worry about wage pressure from reduced labor supply.",
        "income": "Low-income rural residents are less enthusiastic (55%) than their urban counterparts (88%), reflecting cultural skepticism of government transfers over earned income."
      }
    }
  ],
  "aggregated": {
    "total_personas": 107,
    "sentiment_distribution": [
      { "name": "Positive", "value": 45, "color": "#16A34A" },
      { "name": "Neutral",  "value": 40, "color": "#D97706" },
      { "name": "Negative", "value": 15, "color": "#DC2626" }
    ],
    "group_comparison": [
      { "dimension": "Economic Impact",   "group_a_score": 65, "group_b_score": 38 },
      { "dimension": "Social Equity",     "group_a_score": 72, "group_b_score": 45 },
      { "dimension": "Behavioral Change", "group_a_score": 55, "group_b_score": 42 },
      { "dimension": "Trust in Gov.",     "group_a_score": 48, "group_b_score": 30 }
    ],
    "support_differential": [
      { "segment": "Urban renters",         "delta": 20  },
      { "segment": "Gig economy workers",   "delta": 18  },
      { "segment": "Suburban families",     "delta": 5   },
      { "segment": "Small business owners", "delta": -10 },
      { "segment": "Rural farmers",         "delta": -15 }
    ],
    "narrative_summary": "Overall, low-income urban workers show strong optimism about UBI in California, citing relief from cost-of-living pressure. Rural small business owners express significant concern about increased operational costs and reduced labor supply. Suburban families show a slight positive shift, anticipating indirect economic benefits. The policy demonstrates strong equity benefits for the lowest income quartile but creates economic tension for rural employers.",
    "key_findings": [
      "Gig economy workers are the strongest supporters at 80% approval — income instability is the primary driver.",
      "Rural agricultural workers show the highest opposition (18% support), fearing labor supply disruption.",
      "The policy reduces simulated financial stress by 34% for personas earning under $30K/year.",
      "Trust in government scores remain low across all groups, suggesting the policy needs transparency measures.",
      "Behavioral change scores suggest 22% of personas would reduce secondary employment hours."
    ],
    "confidence_score": 78,
    "equity_impact": "High",
    "business_risk": "Medium"
  }
}
```

---

### DELETE /api/v1/simulations/:simulationId

Delete a simulation and all associated data.

**Response `204 No Content`** (empty body)

---

### GET /api/v1/simulations/:simulationId/export/pdf

Generate and return a PDF report for the simulation.

**Response `200 OK`:**

```
Content-Type: application/pdf
Content-Disposition: attachment; filename="civicsim-report-sim_1740221400000.pdf"

<binary PDF content>
```

---

### POST /api/v1/simulations/:simulationId/share

Generate a shareable link for the simulation.

**Request body:** _(empty)_

**Response `201 Created`:**

```json
{
  "share_url": "https://civicsim.app/shared/sim_1740221400000?token=abc123xyz",
  "expires_at": "2026-03-22T10:30:00Z"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `share_url` | `string` | Fully qualified public URL. Valid without authentication. |
| `expires_at` | `string` | ISO 8601. Link expires after 30 days. |

---

## 5. Focus Groups & Agents

### GET /api/v1/simulations/:simulationId/focus-groups/:groupId/agents

Returns a paginated list of all agents in a focus group. Used by the "View all agents" button.

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | `integer` | `1` | Page number (1-indexed) |
| `per_page` | `integer` | `20` | Items per page. Max 100. |

**Response `200 OK`:**

```json
{
  "agents": [
    {
      "agent_id": "agt_a001",
      "name": "Sarah",
      "age": 35,
      "income_annual": 60000,
      "income_bracket": "$30K–$60K",
      "occupation": "Retail Worker",
      "ethnicity": "Hispanic",
      "location": "Urban",
      "family_status": "Single parent",
      "values": ["economic security", "family", "equity"],
      "policy_sentiment": "positive",
      "scores": {
        "economic_impact": 72,
        "social_equity": 80,
        "behavioral_change": 55,
        "trust_in_gov": 48
      }
    }
    /* ... more agents */
  ],
  "total": 45,
  "page": 1,
  "per_page": 20,
  "has_more": true
}
```

---

### PATCH /api/v1/simulations/:simulationId/focus-groups/:groupId

Update specific agent attributes within a focus group. Called when the user saves edits in the "Edit Personas" modal.

**Request body:**

```json
{
  "agents": [
    {
      "agent_id": "agt_a001",
      "age": 38,
      "income_bracket": "$30K–$60K",
      "occupation": "Healthcare Workers",
      "ethnicity": "Hispanic",
      "location": "Urban"
    },
    {
      "agent_id": "agt_a002",
      "age": 45,
      "income_bracket": "$60K–$100K",
      "occupation": "Tech & Software",
      "ethnicity": "White",
      "location": "Suburban"
    }
  ]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `agents` | `array` | ✅ | Array of agent patches |
| `agents[].agent_id` | `string` | ✅ | Must be a valid agent within this focus group |
| `agents[].age` | `integer` | ❌ | If provided, replaces current age |
| `agents[].income_bracket` | `string` | ❌ | One of the 4 valid brackets |
| `agents[].occupation` | `string` | ❌ | Free-text occupation |
| `agents[].ethnicity` | `string` | ❌ | One of the valid ethnicity values |
| `agents[].location` | `string` | ❌ | One of: `"Urban"`, `"Rural"`, `"Suburban"` |

**Response `200 OK`:** Returns the updated `FocusGroup` object (same shape as in the Simulation response).

---

### GET /api/v1/agents/:agentId

Returns the full Agent object for a single persona. Called when entering the chat screen.

**Response `200 OK`:**

```json
{
  "agent_id": "agt_a001",
  "name": "Sarah",
  "age": 35,
  "income_annual": 60000,
  "income_bracket": "$30K–$60K",
  "occupation": "Retail Worker",
  "ethnicity": "Hispanic",
  "location": "Urban",
  "family_status": "Single parent",
  "values": ["economic security", "family", "equity"],
  "policy_sentiment": "positive",
  "scores": {
    "economic_impact": 72,
    "social_equity": 80,
    "behavioral_change": 55,
    "trust_in_gov": 48
  }
}
```

---

## 6. Chat

### GET /api/v1/agents/:agentId/chat

Fetch the full chat history between the user and a specific agent, scoped to a simulation.

**Query parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `simulation_id` | `string` | ✅ | The simulation this conversation belongs to |

**Response `200 OK`:**

```json
{
  "agent_id": "agt_a001",
  "simulation_id": "sim_1740221400000",
  "messages": [
    {
      "message_id": "msg_init_001",
      "role": "user",
      "text": "Hi Sarah, I'd like to understand how a UBI of $1,200/month would affect your daily life.",
      "created_at": "2026-02-22T10:31:00Z"
    },
    {
      "message_id": "msg_init_002",
      "role": "agent",
      "text": "Hi. Honestly, it would be a relief. I work retail and some months are really tight after rent. An extra $1,200 would mean I could stop working double shifts just to cover basics. It would let me spend more time with my daughter and maybe take a course to move into a better field.",
      "created_at": "2026-02-22T10:31:01Z"
    },
    {
      "message_id": "msg_init_003",
      "role": "user",
      "text": "Are you worried it might affect your current employment or wages?",
      "created_at": "2026-02-22T10:31:30Z"
    },
    {
      "message_id": "msg_init_004",
      "role": "agent",
      "text": "That's fair. I don't think it would make me quit — retail doesn't pay enough on its own even with UBI. But I worry some employers would use it as an excuse not to raise wages. That concerns me more than losing motivation to work.",
      "created_at": "2026-02-22T10:31:31Z"
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `messages[].message_id` | `string` | Unique ID for this message. Prefix `msg_`. |
| `messages[].role` | `string` | `"user"` or `"agent"` |
| `messages[].text` | `string` | Message content |
| `messages[].created_at` | `string` | ISO 8601 timestamp |

> **Note:** If this is the first time a user opens this agent's chat, return the 4 pre-seeded introductory messages shown above. This gives the conversation a natural starting context. The pre-seeded messages should be grounded in the agent's demographic profile and the simulation's policy.

---

### POST /api/v1/agents/:agentId/chat

Send a user message and get the agent's LLM-generated response.

**Request body:**

```json
{
  "message": "How would this policy change your daily routine?",
  "simulation_id": "sim_1740221400000"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `message` | `string` | ✅ | The user's message. Max 2000 chars. |
| `simulation_id` | `string` | ✅ | Used to provide the LLM with policy context |

**Response `200 OK`:**

```json
{
  "message_id": "msg_1740221460123",
  "reply": "Honestly, it would change everything. Right now I work double shifts just to cover rent. With $1,200 extra, I'd cut back to one job and actually be there when my daughter gets home from school. I'd probably take a night class too — I've been wanting to move into healthcare admin for years.",
  "agent_id": "agt_a001",
  "latency_ms": 1240
}
```

| Field | Type | Description |
|-------|------|-------------|
| `message_id` | `string` | Unique ID for this response message. Must be persisted for history retrieval. |
| `reply` | `string` | The agent's in-character response. Should be grounded in the agent's demographic profile, values, and the policy context. First-person voice. 2–5 sentences. |
| `agent_id` | `string` | Echo of the agent ID |
| `latency_ms` | `integer` | How long the LLM took to generate the response, in milliseconds |

> **LLM Prompt Guidance:** The response must stay in character. The agent should respond as their demographic profile dictates — economic concerns, cultural values, family situation, and occupation should all inform the tone and content. Do not break character or provide generic responses.

---

## 7. WebSocket — Simulation Progress

**Endpoint:** `WS /ws/v1/simulations/:simulationId/progress`

The frontend opens this connection immediately after `POST /api/v1/simulations` returns a `simulation_id`. The connection streams real-time progress events as the backend generates personas and runs the simulation.

### Connection lifecycle

1. Client opens WebSocket connection
2. Server sends `step_started` for step 0
3. Server sends `step_completed` for step 0
4. Repeat for steps 1–5
5. Server sends `simulation_complete` with full result
6. Server closes the connection

### Event types

All events share this base structure:

```json
{
  "type": "step_started | step_completed | simulation_complete | simulation_failed",
  "step_index": 0,
  "total_steps": 6,
  "step_label": "Analyzing policy proposal...",
  "progress_pct": 0
}
```

---

**`step_started`** — fired when a step begins:

```json
{
  "type": "step_started",
  "step_index": 0,
  "total_steps": 6,
  "step_label": "Analyzing policy proposal...",
  "progress_pct": 0
}
```

---

**`step_completed`** — fired when a step finishes:

```json
{
  "type": "step_completed",
  "step_index": 0,
  "total_steps": 6,
  "step_label": "Analyzing policy proposal...",
  "progress_pct": 17
}
```

---

**`simulation_complete`** — fired when all steps are done. Includes the full Simulation object:

```json
{
  "type": "simulation_complete",
  "step_index": 5,
  "total_steps": 6,
  "step_label": "Aggregating sentiment and behavioral responses...",
  "progress_pct": 100,
  "result": {
    /* Full Simulation object — same shape as GET /api/v1/simulations/:id */
  }
}
```

---

**`simulation_failed`** — fired if the simulation errors out:

```json
{
  "type": "simulation_failed",
  "step_index": 2,
  "total_steps": 6,
  "step_label": "Generating Focus Group A — Urban Dwellers (45 personas)...",
  "progress_pct": 33,
  "error": "LLM quota exceeded. Please try again in a few minutes."
}
```

### Step labels (in order)

| `step_index` | `step_label` |
|-------------|--------------|
| 0 | `"Analyzing policy proposal..."` |
| 1 | `"Seeding from US Census demographic data..."` |
| 2 | `"Generating Focus Group A — Urban Dwellers (45 personas)..."` |
| 3 | `"Generating Focus Group B — Rural Community (62 personas)..."` |
| 4 | `"Running policy simulations across all personas..."` |
| 5 | `"Aggregating sentiment and behavioral responses..."` |

> **Note:** Step labels 2 and 3 should be dynamically updated to reflect the actual generated group names once they are known, e.g. `"Generating Focus Group A — Gig Workers (38 personas)..."`.

### `progress_pct` formula

```
progress_pct = round((step_index + 1) / total_steps * 100)
```

Results: `17`, `33`, `50`, `67`, `83`, `100`

---

## 8. Full JSON Examples

> All full JSON examples are embedded inline in the endpoint sections above. This section serves as a quick index.

| Example | Section |
|---------|---------|
| Create simulation request | [POST /api/v1/simulations](#post-apiv1simulations) |
| Create simulation response | [POST /api/v1/simulations](#post-apiv1simulations) |
| Simulation list | [GET /api/v1/simulations](#get-apiv1simulations) |
| Full simulation object | [GET /api/v1/simulations/:id](#get-apiv1simulationssimulationid) |
| Paginated agents | [GET focus-groups/:groupId/agents](#get-apiv1simulationssimulationidfocus-groupsgroupidagents) |
| Patch agents request | [PATCH focus-groups/:groupId](#patch-apiv1simulationssimulationidfocus-groupsgroupid) |
| Single agent | [GET /api/v1/agents/:agentId](#get-apiv1agentsagentid) |
| Chat history | [GET /api/v1/agents/:agentId/chat](#get-apiv1agentsagentidchat) |
| Chat message request + response | [POST /api/v1/agents/:agentId/chat](#post-apiv1agentsagentidchat) |
| WebSocket events (all 4 types) | [WebSocket](#7-websocket--simulation-progress) |
| Share response | [POST /api/v1/simulations/:id/share](#post-apiv1simulationssimulationidshare) |
