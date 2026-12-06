export type Category = 'Laptop' | 'Smartphone' | 'Tablet' | 'Monitor'
export type Condition = 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Extensively damaged'
export type FunctionalStatus = 'Fully functional' | 'Partially functional' | 'Not functional'
export type Repairability = 'Repairable' | 'Possibly repairable' | 'Not repairable'
export type Action = 'Reuse' | 'Repair' | 'Refurbish' | 'Repurpose' | 'Recycle'
export type LifecycleStage = 'Registered' | 'Collected' | 'Assessed' | 'In repair' | 'Recovered'

export interface Assessment {
  condition: Condition
  functional: FunctionalStatus
  repairability: Repairability
  damage: string[]
  notes: string
}

export interface Recommendation {
  action: Action
  reason: string
  factors: string[]
  isSafetyOverride?: boolean
}

export interface LifecycleEvent {
  id: string
  product_id?: string
  product_name?: string
  stage: LifecycleStage
  detail: string
  location: string
  at: string
}

export interface DiagnosticFinding {
  component: string
  status: 'PASS' | 'WARN' | 'FAIL'
  message: string
}

export interface DiagnosticRecord {
  id: string
  product_id?: string
  device_type: string
  os_info?: string
  cpu_info?: string
  ram_total_gb?: number
  ram_used_gb?: number
  storage_info?: Record<string, any>
  battery_info?: Record<string, any>
  display_info?: Record<string, any>
  network_info?: Record<string, any>
  health_score: number
  diagnostic_json?: Record<string, any>
  summary_findings?: DiagnosticFinding[]
  created_at: string
}

export interface Product {
  id: string
  name: string
  category: Category
  confidence: number
  image?: string
  assessment: Assessment
  recommendation: Recommendation
  status: LifecycleStage
  createdAt: string
  events: LifecycleEvent[]
  diagnostics?: DiagnosticRecord[]
  isMockRecord?: boolean
}

export interface AnalyticsData {
  total_products: number
  ready_for_recovery: number
  repair_pathways: number
  collection_queue: number
  by_category: { name: string; value: number }[]
  by_action: { name: string; value: number }[]
  average_health_score: number
  unique_locations: number
}
