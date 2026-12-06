import type { AnalyticsData, Assessment, DiagnosticRecord, LifecycleEvent, Product } from '../types'

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000/api'

export interface BackendHealth {
  status: 'online' | 'offline' | 'degraded'
  database: string
  product_count?: number
  timestamp?: string
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const headers = new Headers(options?.headers || {})
  
  if (!(options?.body instanceof FormData)) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
  }

  const response = await fetch(url, {
    ...options,
    headers
  })

  if (!response.ok) {
    const errText = await response.text()
    let errMsg = `API Error ${response.status}: ${response.statusText}`
    try {
      const parsed = JSON.parse(errText)
      if (parsed.detail) errMsg = parsed.detail
    } catch {
      if (errText) errMsg = errText
    }
    throw new Error(errMsg)
  }

  return response.json()
}

export const api = {
  // Backend Health
  async checkHealth(): Promise<BackendHealth> {
    try {
      const data = await request<BackendHealth>('/health')
      return data
    } catch (e: any) {
      return {
        status: 'offline',
        database: 'disconnected',
        timestamp: new Date().toISOString()
      }
    }
  },

  // Products
  async getProducts(category?: string, status?: string): Promise<Product[]> {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    if (status) params.append('status', status)
    const qs = params.toString() ? `?${params.toString()}` : ''
    return request<Product[]>(`/products${qs}`)
  },

  async getProductById(id: string): Promise<Product> {
    return request<Product>(`/products/${id}`)
  },

  async createProduct(payload: {
    id?: string
    name: string
    category: string
    confidence?: number
    image?: string
    assessment?: Assessment
    status?: string
  }): Promise<Product> {
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },

  async updateProduct(id: string, payload: { name?: string; status?: string; category?: string }): Promise<Product> {
    return request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
  },

  async deleteProduct(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/products/${id}`, {
      method: 'DELETE'
    })
  },

  // Image Upload
  async uploadImage(file: File): Promise<{ filename: string; url: string; size: number }> {
    const formData = new FormData()
    formData.append('file', file)
    const res = await request<{ filename: string; url: string; size: number }>('/upload', {
      method: 'POST',
      body: formData
    })
    // If relative upload url returned, resolve with backend base
    if (res.url.startsWith('/')) {
      const backendRoot = API_BASE.replace('/api', '')
      res.url = `${backendRoot}${res.url}`
    }
    return res
  },

  // Assessments
  async submitAssessment(payload: {
    product_id: string
    condition: string
    functional: string
    repairability: string
    damage: string[]
    notes?: string
  }): Promise<Product> {
    return request<Product>('/assessments', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },

  async getAssessments(productId: string): Promise<any[]> {
    return request<any[]>(`/assessments/${productId}`)
  },

  // Diagnostics
  async runLocalHostDiagnostic(): Promise<any> {
    return request<any>('/diagnostics/run-local', {
      method: 'POST'
    })
  },

  async submitDiagnostic(payload: {
    id?: string
    product_id?: string
    device_type?: string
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
    summary_findings?: any[]
  }): Promise<DiagnosticRecord> {
    return request<DiagnosticRecord>('/diagnostics', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },

  async getProductDiagnostics(productId: string): Promise<DiagnosticRecord[]> {
    return request<DiagnosticRecord[]>(`/products/${productId}/diagnostics`)
  },

  // Lifecycle Events
  async addLifecycleEvent(payload: {
    product_id: string
    stage: string
    detail: string
    location?: string
  }): Promise<Product> {
    return request<Product>('/lifecycle', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },

  async getLifecycleLedger(): Promise<LifecycleEvent[]> {
    return request<LifecycleEvent[]>('/lifecycle')
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsData> {
    return request<AnalyticsData>('/analytics')
  },

  // Database Seed
  async seedDatabase(): Promise<{ message: string; count: number }> {
    return request<{ message: string; count: number }>('/seed', {
      method: 'POST'
    })
  }
}
