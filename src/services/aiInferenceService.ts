import type { Category } from '../types'

const samples: Record<Category, string> = { Laptop: 'Lenovo ThinkPad T480', Smartphone: 'Samsung Galaxy S21', Tablet: 'Apple iPad Air', Monitor: 'Dell 24-inch monitor', Printer: 'HP LaserJet Pro', 'Small appliance': 'Philips air fryer' }
export const categories = Object.keys(samples) as Category[]
export async function identify(category: Category) {
  await new Promise(resolve => setTimeout(resolve, 1150))
  return { category, exampleName: samples[category], confidence: 86 + Math.floor(Math.random() * 11), modelType: 'Circular OS demo classifier', isSimulation: true, method: 'Demo Mode — user-selected sample' }
}
