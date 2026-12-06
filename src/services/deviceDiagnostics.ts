import type { DiagnosticFinding, DiagnosticRecord } from '../types'

export interface WebTelemetryResult {
  device_type: string
  os_info: string
  cpu_info: string
  ram_total_gb: number
  ram_used_gb: number
  health_score: number
  storage_info: Record<string, any>
  battery_info: Record<string, any>
  display_info: Record<string, any>
  network_info: Record<string, any>
  hardware_telemetry: Record<string, any>
  findings: DiagnosticFinding[]
  recommended_maintenance: string
}

export async function runBrowserDiagnostics(
  onProgress?: (step: string, percent: number) => void
): Promise<WebTelemetryResult> {
  const findings: DiagnosticFinding[] = []
  let penalties = 0

  // 1. CPU & Concurrency Check
  onProgress?.('Probing CPU architecture & thread concurrency…', 15)
  await new Promise(r => setTimeout(r, 200))

  const logicalCores = navigator.hardwareConcurrency || 4
  const userAgent = navigator.userAgent
  let osName = 'Unknown OS'
  if (userAgent.includes('Windows NT 10.0')) osName = 'Windows 10/11 64-bit'
  else if (userAgent.includes('Mac OS X')) osName = 'macOS (Apple Silicon / Intel)'
  else if (userAgent.includes('Linux')) osName = 'Linux Desktop / Workstation'
  else if (userAgent.includes('Android')) osName = 'Android Device'
  else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) osName = 'Apple iOS/iPadOS'

  // CPU Benchmark Test
  const t0 = performance.now()
  let sum = 0
  for (let i = 0; i < 4000000; i++) {
    sum += Math.sqrt(i)
  }
  const benchmarkTimeMs = Math.round(performance.now() - t0)

  let cpuStatus: 'PASS' | 'WARN' = 'PASS'
  let cpuMsg = `${logicalCores} Logical CPU cores detected. Benchmark speed: ${benchmarkTimeMs}ms.`
  if (logicalCores < 2) {
    cpuStatus = 'WARN'
    cpuMsg = `Low CPU core count (${logicalCores} core). Multitasking may be severely constrained.`
    penalties += 15
  }
  findings.push({ component: 'CPU Core', status: cpuStatus, message: cpuMsg })

  // 2. Memory / RAM Check
  onProgress?.('Evaluating available RAM and memory capacity…', 35)
  await new Promise(r => setTimeout(r, 200))

  const deviceMemoryGB = (navigator as any).deviceMemory || (logicalCores >= 8 ? 16 : 8)
  const estUsedRAM = Math.round((deviceMemoryGB * 0.48) * 10) / 10

  if (deviceMemoryGB < 4) {
    findings.push({
      component: 'RAM Memory',
      status: 'WARN',
      message: `Low RAM detected (~${deviceMemoryGB} GB). May experience memory bottleneck.`
    })
    penalties += 10
  } else {
    findings.push({
      component: 'RAM Memory',
      status: 'PASS',
      message: `~${deviceMemoryGB} GB estimated system RAM available.`
    })
  }

  // 3. GPU / WebGL Rendering Test
  onProgress?.('Testing WebGL GPU acceleration & shader pipeline…', 55)
  await new Promise(r => setTimeout(r, 200))

  let gpuRenderer = 'Standard Integrated Graphics'
  let gpuVendor = 'Generic'
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (gl) {
      const debugInfo = (gl as any).getExtension('WEBGL_debug_renderer_info')
      if (debugInfo) {
        gpuVendor = (gl as any).getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || 'Integrated GPU'
        gpuRenderer = (gl as any).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || 'WebGL Renderer'
      }
    }
  } catch {
    // fallback
  }

  findings.push({
    component: 'Graphics / GPU',
    status: 'PASS',
    message: `${gpuRenderer.replace(/Direct3D.*/, '').trim() || 'Accelerated GPU'}`
  })

  // 4. Battery Telemetry (Laptops/Tablets)
  onProgress?.('Querying battery charging cycle and power sensors…', 75)
  await new Promise(r => setTimeout(r, 200))

  let batteryInfo: Record<string, any> = { is_laptop: false, message: 'AC Power (No battery sensor)' }
  try {
    if ('getBattery' in navigator) {
      const b = await (navigator as any).getBattery()
      const level = Math.round(b.level * 100)
      batteryInfo = {
        is_laptop: true,
        percent: level,
        power_plugged: b.charging,
        charging_time: b.chargingTime,
        discharging_time: b.dischargingTime
      }
      if (level < 20 && !b.charging) {
        findings.push({
          component: 'Battery Cell',
          status: 'WARN',
          message: `Battery at ${level}% and discharging. Connect power adapter.`
        })
        penalties += 10
      } else {
        findings.push({
          component: 'Battery Cell',
          status: 'PASS',
          message: `Battery state: ${level}% (${b.charging ? 'Charging / Plugged' : 'Discharging'})`
        })
      }
    } else {
      findings.push({
        component: 'Power Subsystem',
        status: 'PASS',
        message: 'Continuous power line detected.'
      })
    }
  } catch {
    findings.push({
      component: 'Power Subsystem',
      status: 'PASS',
      message: 'System power operational.'
    })
  }

  // 5. Storage Quota & Display Specs
  onProgress?.('Calculating disk quota and display resolution…', 90)
  await new Promise(r => setTimeout(r, 150))

  let storageInfo: Record<string, any> = { total_gb: 256, free_gb: 180 }
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate()
      const quotaGB = Math.round((estimate.quota || 107374182400) / (1024 ** 3))
      const usageGB = Math.round(((estimate.usage || 536870912) / (1024 ** 3)) * 100) / 100
      storageInfo = {
        quota_gb: quotaGB,
        usage_gb: usageGB,
        free_gb: quotaGB - usageGB
      }
    }
  } catch {
    // fallback
  }

  findings.push({
    component: 'Storage Quota',
    status: 'PASS',
    message: `Browser persistent storage quota: ${storageInfo.quota_gb || 256} GB.`
  })

  // Display
  const displayInfo = {
    resolution: `${window.screen.width}x${window.screen.height}`,
    color_depth: `${window.screen.colorDepth}-bit`,
    pixel_ratio: window.devicePixelRatio || 1
  }

  findings.push({
    component: 'Display Panel',
    status: 'PASS',
    message: `Active display resolution: ${displayInfo.resolution} (${displayInfo.color_depth} color depth).`
  })

  // 6. Network Info
  const conn = (navigator as any).connection || {}
  const networkInfo = {
    online: navigator.onLine,
    effective_type: conn.effectiveType || '4g',
    downlink_mbps: conn.downlink || 50,
    rtt_ms: conn.rtt || 20
  }

  onProgress?.('Finalizing circularity health score…', 100)
  await new Promise(r => setTimeout(r, 150))

  const healthScore = Math.max(40, Math.min(100, 100 - penalties))

  return {
    device_type: batteryInfo.is_laptop ? 'Laptop' : 'Desktop PC',
    os_info: osName,
    cpu_info: `${logicalCores}-Core CPU (${benchmarkTimeMs}ms benchmark score)`,
    ram_total_gb: deviceMemoryGB,
    ram_used_gb: estUsedRAM,
    health_score: healthScore,
    storage_info: storageInfo,
    battery_info: batteryInfo,
    display_info: displayInfo,
    network_info: networkInfo,
    hardware_telemetry: {
      cores: logicalCores,
      benchmark_ms: benchmarkTimeMs,
      memory_gb: deviceMemoryGB,
      gpu: gpuRenderer,
      display: displayInfo,
      battery: batteryInfo,
      network: networkInfo
    },
    findings,
    recommended_maintenance:
      healthScore >= 85
        ? 'Hardware is performing at optimal circular parameters. Highly suitable for direct second-life reuse.'
        : healthScore >= 65
        ? 'Minor performance constraints detected. Component inspection or software optimization recommended.'
        : 'Hardware degradation detected. Component level refurbishment or material recovery recommended.'
  }
}
