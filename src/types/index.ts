export type Category = 'Laptop' | 'Smartphone' | 'Tablet' | 'Monitor' | 'Printer' | 'Small appliance'
export type Condition = 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Extensively damaged'
export type FunctionalStatus = 'Fully functional' | 'Partially functional' | 'Not functional'
export type Repairability = 'Repairable' | 'Possibly repairable' | 'Not repairable'
export type Action = 'Reuse' | 'Repair' | 'Refurbish' | 'Repurpose' | 'Recycle'
export type LifecycleStage = 'Registered' | 'Collected' | 'Assessed' | 'In repair' | 'Recovered'

export interface Assessment { condition: Condition; functional: FunctionalStatus; repairability: Repairability; damage: string[]; notes: string }
export interface Recommendation { action: Action; reason: string; factors: string[]; isSafetyOverride?: boolean }
export interface LifecycleEvent { id: string; stage: LifecycleStage; detail: string; location: string; at: string }
export interface Product { id: string; name: string; category: Category; confidence: number; image?: string; assessment: Assessment; recommendation: Recommendation; status: LifecycleStage; createdAt: string; events: LifecycleEvent[]; isMockRecord?: boolean }
