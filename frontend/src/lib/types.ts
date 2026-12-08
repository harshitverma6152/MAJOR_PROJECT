export interface Lead {
  id: string;
  lead_code: string;
  vertical: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  city_tier: string;
  occupation?: string;
  income_band?: string;
  budget_min: number;
  budget_max: number;
  source_channel: string;
  pipeline_stage: string;
  current_score: number;
  current_tier: "Hot" | "Warm" | "Cool" | "Cold";
  assigned_agent_id?: string;
  last_activity_at: string;
  created_at: string;
  updated_at?: string;
}

export interface KPIStats {
  total_leads: number;
  hot_leads: number;
  warm_leads: number;
  won_leads: number;
  avg_score: number;
  conversion_rate: number;
  revenue_at_risk: string;
}

export interface SHAPDriver {
  feature: string;
  impact: number | string;
  direction: "positive" | "negative";
  explanation?: string;
  desc?: string;
}

export interface WhatIfResponse {
  score: number;
  tier: "Hot" | "Warm" | "Cool" | "Cold";
  probability: number;
  shap_drivers: SHAPDriver[];
  recommendation: string;
}
