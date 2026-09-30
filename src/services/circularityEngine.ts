import type { Assessment, Recommendation } from '../types'

export function getRecommendation(input: Assessment): Recommendation {
  const factors = [input.condition, input.functional, input.repairability, input.damage.length ? input.damage.join(', ') : 'No significant damage']
  const unsafe = input.condition === 'Extensively damaged' || input.damage.some(d => ['Swollen battery', 'Water damage'].includes(d))
  if (unsafe) return { action: 'Recycle', reason: 'Safety override: the reported damage needs controlled handling and material recovery.', factors, isSafetyOverride: true }
  if (input.functional === 'Fully functional' && ['Excellent', 'Good'].includes(input.condition) && !input.damage.length) return { action: 'Reuse', reason: 'The item is functional and in a condition suitable for direct reuse.', factors }
  if (input.functional === 'Partially functional' && input.repairability !== 'Not repairable' && (input.damage.length || input.condition !== 'Poor')) return { action: 'Repair', reason: 'A specific fault appears repairable, making repair the most circular next step.', factors }
  if (input.functional === 'Partially functional' && ['Fair', 'Poor'].includes(input.condition)) return { action: 'Refurbish', reason: 'Multiple condition issues suggest refurbishment rather than a single repair.', factors }
  if (input.functional === 'Not functional' && input.condition !== 'Poor') return { action: 'Repurpose', reason: 'The item may still have useful components despite no longer serving its original function.', factors }
  return { action: 'Recycle', reason: 'Material recovery is the safest and most practical fallback for this item.', factors }
}
