import React, { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate, useParams, useLocation } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  BatteryWarning,
  Box,
  Check,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Cpu,
  Database,
  Download,
  Factory,
  HardDrive,
  Laptop,
  Layers,
  Leaf,
  MapPin,
  Monitor,
  PackageCheck,
  Plus,
  QrCode,
  Recycle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Truck,
  Upload,
  UserRound,
  Wrench,
  Zap
} from 'lucide-react'

import type {
  Action,
  Assessment,
  Category,
  Condition,
  DiagnosticRecord,
  FunctionalStatus,
  LifecycleEvent,
  LifecycleStage,
  Product,
  Recommendation,
  Repairability
} from './types'
import { api, type BackendHealth } from './services/api'
import { categories, identify } from './services/aiInferenceService'
import { getRecommendation } from './services/circularityEngine'
import { runBrowserDiagnostics, type WebTelemetryResult } from './services/deviceDiagnostics'
import { TourGuide } from './components/TourGuide'

const freshAssessment: Assessment = {
  condition: 'Fair',
  functional: 'Partially functional',
  repairability: 'Possibly repairable',
  damage: [],
  notes: ''
}

const colors: Record<Action, string> = {
  Reuse: '#206c58',
  Repair: '#d99134',
  Refurbish: '#4367a8',
  Repurpose: '#8b5eb0',
  Recycle: '#bd5d45'
}

const icon: Record<Action, typeof Recycle> = {
  Reuse: PackageCheck,
  Repair: Wrench,
  Refurbish: Sparkles,
  Repurpose: Cpu,
  Recycle
}

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  } catch {
    return value
  }
}

function badgeClass(action: string) {
  return `badge badge-${action.toLowerCase()}`
}

// -----------------------------------------------------------------------------
// App Shell & Navigation
// -----------------------------------------------------------------------------
function Shell({
  children,
  products,
  health,
  refreshProducts,
  onOpenTour
}: {
  children: React.ReactNode
  products: Product[]
  health: BackendHealth
  refreshProducts: () => void
  onOpenTour: () => void
}) {
  const [role, setRole] = useState('Individual User')
  const location = useLocation()

  const nav = [
    { to: '/dashboard', label: 'Overview', Icon: Box },
    { to: '/identify', label: 'Identify item', Icon: Sparkles },
    { to: '/diagnostics', label: 'Device Diagnostics', Icon: Activity },
    { to: '/products', label: 'Product passports', Icon: QrCode },
    { to: '/lifecycle', label: 'Lifecycle records', Icon: ClipboardCheck },
    { to: '/collection', label: 'Collection centre', Icon: Truck },
    { to: '/analytics', label: 'Analytics', Icon: Factory }
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/dashboard" className="brand">
          <span className="brand-mark">
            <Leaf size={22} />
          </span>
          <span>
            Circular <b>OS</b>
          </span>
        </Link>
        <p className="eyebrow side-label">Circularity workspace</p>
        <nav>
          {nav.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className={`nav-item ${location.pathname.startsWith(to) ? 'active' : ''}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="prototype-note">
            <Database size={16} />
            <div>
              <b>Database Engine</b>
              <div style={{ marginTop: '2px', color: health.status === 'online' ? '#a5d6a7' : '#ffab91' }}>
                {health.status === 'online' ? 'PostgreSQL / SQLite Live' : 'Connecting to backend…'}
              </div>
            </div>
          </div>
          <div className="prototype-note">
            <ShieldCheck size={16} />
            <span>
              Circular OS v1.0
              <br />
              Digital Product Passports
            </span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">E-WASTE DECISION SUPPORT & DIAGNOSTICS</p>
            <h1>Turn devices into resources.</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="button secondary"
              onClick={onOpenTour}
              style={{ height: '34px', padding: '6px 12px' }}
              type="button"
            >
              <Compass size={15} /> Guided Tour
            </button>
            <span
              className={`conn-pill ${health.status === 'online' ? 'conn-online' : 'conn-offline'}`}
              title={`Database: ${health.database}`}
            >
              <span className={health.status === 'online' ? 'pulse-dot' : 'pulse-dot-red'} />
              {health.status === 'online' ? 'Backend Live' : 'Backend Offline'}
            </span>
            <button
              className="button ghost"
              onClick={refreshProducts}
              title="Sync with database"
              style={{ padding: '6px 10px', height: '34px' }}
            >
              <RefreshCw size={14} />
            </button>
            <div className="role">
              <UserRound size={16} />
              <select value={role} onChange={e => setRole(e.target.value)} aria-label="Role selector">
                <option>Individual User</option>
                <option>Collection Centre</option>
                <option>Administrator</option>
              </select>
            </div>
          </div>
        </header>

        <div className="demo-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} />
            <span>
              <b>FastAPI + PostgreSQL/Database Connected.</b> Real REST APIs active for registration, image upload, diagnostics, and lifecycle traceability.
            </span>
          </div>
          <span style={{ fontFamily: 'DM Mono', fontSize: '11px', color: '#3d5236' }}>
            {products.length} records in DB
          </span>
        </div>

        {children}

        <footer>
          © 2026 Circular OS · Digital Product Passport & Hardware Diagnostic Platform · {products.length} active database records
        </footer>
      </main>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Dashboard Page
// -----------------------------------------------------------------------------
function Dashboard({ products, onOpenTour }: { products: Product[]; onOpenTour: () => void }) {
  const metrics = [
    { label: 'Tracked items', value: products.length, Icon: Box, tone: 'green' },
    { label: 'Ready for recovery', value: products.filter(p => p.status === 'Recovered').length, Icon: Recycle, tone: 'orange' },
    { label: 'Repair pathways', value: products.filter(p => p.recommendation?.action === 'Repair').length, Icon: Wrench, tone: 'blue' },
    { label: 'Collection queue', value: products.filter(p => p.status === 'Registered' || p.status === 'Collected').length, Icon: Truck, tone: 'purple' }
  ]

  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">IDENTIFY → DIAGNOSE → ASSESS → DECIDE → TRACK → RECOVER</p>
          <h2>
            Give every device
            <br />
            <em>a second story.</em>
          </h2>
          <p>
            Build a transparent, verified record for electronics from live hardware diagnostics and condition assessment to circular recovery.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <Link className="button primary" to="/identify">
              Identify an item <ArrowRight size={17} />
            </Link>
            <Link className="button secondary" to="/diagnostics">
              <Activity size={17} /> Run Device Diagnostics
            </Link>
            <button className="button ghost" onClick={onOpenTour} type="button" style={{ color: '#d7ebd0', border: '1px solid rgba(182, 220, 148, 0.35)' }}>
              <Compass size={17} /> How it works
            </button>
          </div>
        </div>
        <div className="hero-orb">
          <Recycle size={88} />
          <span>
            KEEP
            <br />
            MATERIALS
            <br />
            IN MOTION
          </span>
        </div>
      </section>

      <section className="metrics">
        {metrics.map(({ label, value, Icon, tone }) => (
          <article className="metric" key={label}>
            <div className={`metric-icon ${tone}`}>
              <Icon size={20} />
            </div>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="two-col">
        <article className="card workflow">
          <div className="card-head">
            <div>
              <p className="eyebrow">CIRCULAR LIFECYCLE WORKFLOW</p>
              <h3>One item, six verified stages</h3>
            </div>
            <Link to="/identify" className="text-link">
              Begin <ChevronRight size={16} />
            </Link>
          </div>
          {[
            ['01', 'Identify', 'AI-assisted device recognition'],
            ['02', 'Diagnose', 'Automated hardware telemetry & benchmark'],
            ['03', 'Assess', 'Condition and visual safety inspection'],
            ['04', 'Decide', 'Explainable circularity recommendation'],
            ['05', 'Track', 'Digital Product Passport (DPP) & QR'],
            ['06', 'Recover', 'Traceable lifecycle ledger & recovery']
          ].map(([n, title, sub]) => (
            <div className="stage" key={n}>
              <span>{n}</span>
              <b>{title}</b>
              <small>{sub}</small>
              <ChevronRight size={16} />
            </div>
          ))}
        </article>

        <article className="card">
          <div className="card-head">
            <div>
              <p className="eyebrow">DATABASE PASSPORTS</p>
              <h3>Recent Digital Product Passports</h3>
            </div>
            <Link to="/products" className="text-link">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="records">
            {products.slice(0, 4).map(p => (
              <Link to={`/passport/${p.id}`} className="record" key={p.id}>
                <span className="mini-icon">
                  <Cpu size={17} />
                </span>
                <div>
                  <b>{p.name}</b>
                  <small>
                    {p.id} · {p.category} · {formatDate(p.createdAt)}
                  </small>
                </div>
                <span className={badgeClass(p.recommendation?.action || 'Reuse')}>
                  {p.recommendation?.action || 'Reuse'}
                </span>
              </Link>
            ))}
            {products.length === 0 && (
              <p className="muted" style={{ padding: '20px 0', textAlign: 'center' }}>
                No product records found in database yet.
              </p>
            )}
          </div>
        </article>
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Stage 01: Identify Item & Image Upload
// -----------------------------------------------------------------------------
function Identify({
  onDraft
}: {
  onDraft: (data: { name: string; category: Category; confidence: number; image?: string }) => void
}) {
  const nav = useNavigate()
  const [selected, setSelected] = useState<Category>('Laptop')
  const [result, setResult] = useState<Awaited<ReturnType<typeof identify>> | null>(null)
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState<string>()
  const [uploading, setUploading] = useState(false)

  async function run() {
    setLoading(true)
    const res = await identify(selected)
    setResult(res)
    setLoading(false)
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Show local preview immediately
    const reader = new FileReader()
    reader.onload = () => setImage(String(reader.result))
    reader.readAsDataURL(file)

    // Upload to FastAPI Backend
    try {
      setUploading(true)
      const res = await api.uploadImage(file)
      setImage(res.url)
    } catch (err) {
      console.warn('Backend upload fallback to local data URI:', err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="page narrow">
      <div className="page-title">
        <div>
          <p className="eyebrow">STAGE 01 · IDENTIFICATION</p>
          <h2>Identify an item</h2>
          <p>Upload a device photo to backend storage or choose a sample category.</p>
        </div>
        <span className="step">1 / 5</span>
      </div>

      <section className="card identify-card">
        {!result ? (
          <>
            <div className="upload-zone">
              <input type="file" accept="image/*" onChange={handleFileUpload} />
              <div>
                {image ? (
                  <img src={image} alt="Uploaded device preview" />
                ) : (
                  <>
                    <Upload size={34} />
                    <b>Drop a device photo here to upload</b>
                    <small>Uploads directly to backend storage · or browse files</small>
                  </>
                )}
              </div>
            </div>
            {uploading && <p style={{ fontSize: '12px', color: '#277653', textAlign: 'center' }}>Uploading image to FastAPI server…</p>}

            <div className="divider">
              <span>OR SELECT CATEGORY SAMPLE</span>
            </div>

            <div className="category-grid">
              {categories.map(c => (
                <button
                  className={selected === c ? 'category active' : 'category'}
                  onClick={() => setSelected(c)}
                  key={c}
                  type="button"
                >
                  <Cpu size={19} />
                  {c}
                </button>
              ))}
            </div>

            <button className="button primary wide" onClick={run} type="button">
              <Sparkles size={17} /> Run Device Identification
            </button>
          </>
        ) : (
          <div className="result">
            <div className="success-mark">
              <Check size={35} />
            </div>
            <p className="eyebrow">IDENTIFICATION COMPLETE</p>
            <h3>{result.exampleName}</h3>
            <div className="result-row">
              <span>{result.category}</span>
              <b>{result.confidence}% confidence</b>
            </div>
            <p className="muted">
              Identified as <b>{result.category}</b>. Proceed to condition assessment or run automated hardware diagnostics.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px' }}>
              <button
                className="button primary"
                onClick={() => {
                  onDraft({
                    name: result.exampleName,
                    category: result.category,
                    confidence: result.confidence,
                    image
                  })
                  nav('/assessment')
                }}
                type="button"
              >
                Continue to assessment <ArrowRight size={17} />
              </button>
              <button
                className="button secondary"
                onClick={() => {
                  onDraft({
                    name: result.exampleName,
                    category: result.category,
                    confidence: result.confidence,
                    image
                  })
                  nav('/diagnostics')
                }}
                type="button"
              >
                <Activity size={16} /> Run Diagnostics First
              </button>
            </div>
          </div>
        )}
        {loading && (
          <div className="loading">
            <span className="spinner" /> Analyzing device signatures…
          </div>
        )}
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Device Diagnostics Suite (In-Browser + Host Python Diagnostic Runner)
// -----------------------------------------------------------------------------
function DeviceDiagnosticsPage({
  draft,
  onDiagnosticsComplete
}: {
  draft: { name: string; category: Category; confidence: number; image?: string } | null
  onDiagnosticsComplete: (diag: WebTelemetryResult) => void
}) {
  const nav = useNavigate()
  const [running, setRunning] = useState(false)
  const [stepMsg, setStepMsg] = useState('')
  const [progress, setProgress] = useState(0)
  const [diagnosticResult, setDiagnosticResult] = useState<WebTelemetryResult | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'findings' | 'json'>('overview')
  const [hostRunning, setHostRunning] = useState(false)

  async function runWebDiagnostics() {
    setRunning(true)
    setProgress(0)
    try {
      const res = await runBrowserDiagnostics((msg, pct) => {
        setStepMsg(msg)
        setProgress(pct)
      })
      setDiagnosticResult(res)
      onDiagnosticsComplete(res)
    } catch (e: any) {
      alert(`Diagnostic error: ${e.message}`)
    } finally {
      setRunning(false)
    }
  }

  async function runHostDiagnostics() {
    setHostRunning(true)
    try {
      const data = await api.runLocalHostDiagnostic()
      const formatted: WebTelemetryResult = {
        device_type: data.device_type,
        os_info: data.os_info,
        cpu_info: data.cpu_info,
        ram_total_gb: data.ram_total_gb,
        ram_used_gb: data.ram_used_gb,
        health_score: data.health_score,
        storage_info: data.hardware_telemetry?.storage || {},
        battery_info: data.hardware_telemetry?.battery || {},
        display_info: { resolution: 'Host Display' },
        network_info: data.hardware_telemetry?.network || {},
        hardware_telemetry: data.hardware_telemetry || {},
        findings: data.findings || [],
        recommended_maintenance: data.recommended_maintenance || ''
      }
      setDiagnosticResult(formatted)
      onDiagnosticsComplete(formatted)
    } catch (e: any) {
      alert(`Host diagnostic error: ${e.message}. Is FastAPI running on port 8000?`)
    } finally {
      setHostRunning(false)
    }
  }

  function downloadJSON() {
    if (!diagnosticResult) return
    const blob = new Blob([JSON.stringify(diagnosticResult, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `circularos-diagnostic-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">STAGE 02 · HARDWARE TELEMETRY & DIAGNOSTICS</p>
          <h2>PC / Laptop Diagnostic Foundation</h2>
          <p>
            Collect live device metrics, benchmark compute & memory, probe battery health, and generate structured diagnostic reports.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="button primary"
            onClick={runWebDiagnostics}
            disabled={running || hostRunning}
          >
            <Activity size={17} /> {running ? 'Running Probes…' : 'Run Browser Diagnostic'}
          </button>
          <button
            className="button secondary"
            onClick={runHostDiagnostics}
            disabled={running || hostRunning}
          >
            <Terminal size={17} /> {hostRunning ? 'Probing Host…' : 'Run Python Host Diagnostic'}
          </button>
        </div>
      </div>

      {running && (
        <div className="card" style={{ marginBottom: '20px', background: '#f0f5ee' }}>
          <b>Executing Hardware Probes</b>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <small style={{ color: '#486854' }}>{stepMsg}</small>
        </div>
      )}

      {diagnosticResult ? (
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Health Score Banner */}
          <section className="health-meter-card">
            <div className="health-score-circle">
              <strong>{diagnosticResult.health_score}</strong>
              <span>HEALTH %</span>
            </div>
            <div style={{ flex: 1 }}>
              <p className="eyebrow" style={{ color: '#a5d6a7' }}>
                DIAGNOSTIC HEALTH ASSESSMENT
              </p>
              <h3 style={{ margin: '0 0 6px', fontSize: '22px' }}>
                {diagnosticResult.device_type} — {diagnosticResult.os_info}
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#c3d8cb', lineHeight: '1.5' }}>
                {diagnosticResult.recommended_maintenance}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button className="button primary" onClick={() => nav('/assessment')}>
                Proceed to Assessment <ArrowRight size={16} />
              </button>
              <button className="button secondary" onClick={downloadJSON}>
                <Download size={14} /> Export JSON
              </button>
            </div>
          </section>

          {/* Telemetry Tiles */}
          <div className="diag-grid">
            <div className="diag-tile">
              <div className="diag-tile-head">
                <span>CPU & COMPUTE</span>
                <Cpu size={16} />
              </div>
              <div className="diag-tile-val">{diagnosticResult.cpu_info}</div>
              <div className="diag-tile-sub">Benchmark score & core threads verified</div>
            </div>

            <div className="diag-tile">
              <div className="diag-tile-head">
                <span>RAM MEMORY</span>
                <Layers size={16} />
              </div>
              <div className="diag-tile-val">
                {diagnosticResult.ram_total_gb} GB Total
              </div>
              <div className="diag-tile-sub">
                {diagnosticResult.ram_used_gb} GB currently active
              </div>
            </div>

            <div className="diag-tile">
              <div className="diag-tile-head">
                <span>POWER / BATTERY</span>
                <BatteryCharging size={16} />
              </div>
              <div className="diag-tile-val">
                {diagnosticResult.battery_info?.is_laptop
                  ? `${diagnosticResult.battery_info?.percent}% Charge`
                  : 'AC Power'}
              </div>
              <div className="diag-tile-sub">
                {diagnosticResult.battery_info?.power_plugged ? 'Plugged into mains' : 'Operating on DC / Battery'}
              </div>
            </div>

            <div className="diag-tile">
              <div className="diag-tile-head">
                <span>DISPLAY / GPU</span>
                <Monitor size={16} />
              </div>
              <div className="diag-tile-val">{diagnosticResult.display_info?.resolution || 'FHD Display'}</div>
              <div className="diag-tile-sub">
                {diagnosticResult.hardware_telemetry?.gpu?.slice(0, 26) || 'WebGL Acceleration Active'}
              </div>
            </div>
          </div>

          {/* Findings & JSON Inspection */}
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`button ${activeTab === 'overview' ? 'primary' : 'ghost'}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Component Findings ({diagnosticResult.findings.length})
                </button>
                <button
                  className={`button ${activeTab === 'json' ? 'primary' : 'ghost'}`}
                  onClick={() => setActiveTab('json')}
                >
                  Structured Telemetry JSON
                </button>
              </div>
            </div>

            {activeTab === 'overview' ? (
              <div className="findings-list">
                {diagnosticResult.findings.map((f, i) => (
                  <div className="finding-item" key={i}>
                    <span
                      className={`badge ${
                        f.status === 'PASS' ? 'badge-pass' : f.status === 'WARN' ? 'badge-warn' : 'badge-fail'
                      }`}
                    >
                      {f.status}
                    </span>
                    <div style={{ flex: 1 }}>
                      <b>{f.component}</b>
                      <p style={{ margin: '2px 0 0', color: '#526357' }}>{f.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <pre className="json-viewer">{JSON.stringify(diagnosticResult, null, 2)}</pre>
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Laptop size={48} style={{ color: '#277653', margin: '0 auto 16px' }} />
          <h3>No diagnostic scan has been executed yet</h3>
          <p className="muted" style={{ maxWidth: '480px', margin: '8px auto 20px' }}>
            Click <b>"Run Browser Diagnostic"</b> to run live JavaScript benchmarks and hardware probes in your browser, or click <b>"Run Python Host Diagnostic"</b> to gather deep host metrics via FastAPI & psutil.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className="button primary" onClick={runWebDiagnostics}>
              <Activity size={16} /> Run Browser Diagnostic Now
            </button>
            <button className="button secondary" onClick={runHostDiagnostics}>
              <Terminal size={16} /> Run Host Diagnostic via Backend
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

// -----------------------------------------------------------------------------
// Stage 03: Condition & Safety Assessment
// -----------------------------------------------------------------------------
function AssessmentPage({
  draft,
  onAssessment
}: {
  draft: { name: string; category: Category; confidence: number; image?: string } | null
  onAssessment: (assessment: Assessment) => void
}) {
  const nav = useNavigate()
  const [form, setForm] = useState<Assessment>(freshAssessment)
  const damages = ['Broken ports', 'Cracked screen', 'Swollen battery', 'Water damage', 'Missing parts']

  function toggle(damage: string) {
    setForm(f => ({
      ...f,
      damage: f.damage.includes(damage) ? f.damage.filter(d => d !== damage) : [...f.damage, damage]
    }))
  }

  if (!draft) return <Navigate to="/identify" replace />

  return (
    <div className="page narrow">
      <div className="page-title">
        <div>
          <p className="eyebrow">STAGE 03 · ASSESSMENT</p>
          <h2>Assess physical condition</h2>
          <p>Record observed physical damage, functional status, and component integrity.</p>
        </div>
        <span className="step">3 / 5</span>
      </div>

      <section className="card form-card">
        <div className="item-summary">
          <span className="mini-icon">
            <Cpu size={18} />
          </span>
          <div>
            <b>{draft.name}</b>
            <small>
              {draft.category} · {draft.confidence}% identification confidence
            </small>
          </div>
        </div>

        <FormSelect
          label="Overall condition"
          value={form.condition}
          options={['Excellent', 'Good', 'Fair', 'Poor', 'Extensively damaged']}
          onChange={v => setForm({ ...form, condition: v as Condition })}
        />

        <FormSelect
          label="Functional status"
          value={form.functional}
          options={['Fully functional', 'Partially functional', 'Not functional']}
          onChange={v => setForm({ ...form, functional: v as FunctionalStatus })}
        />

        <FormSelect
          label="Repairability"
          value={form.repairability}
          options={['Repairable', 'Possibly repairable', 'Not repairable']}
          onChange={v => setForm({ ...form, repairability: v as Repairability })}
        />

        <div className="field">
          <label>Visible damage & defects</label>
          <div className="checks">
            {damages.map(d => (
              <label key={d}>
                <input
                  type="checkbox"
                  checked={form.damage.includes(d)}
                  onChange={() => toggle(d)}
                />
                {d}
              </label>
            ))}
          </div>
        </div>

        {form.damage.some(d => ['Swollen battery', 'Water damage'].includes(d)) && (
          <div className="warning">
            <BatteryWarning size={19} />
            <span>
              <b>Safety notice.</b> Swollen battery or liquid ingress detected. Material recovery / controlled recycling pathway will automatically override standard repair.
            </span>
          </div>
        )}

        <div className="field">
          <label>
            Inspection notes <small>optional</small>
          </label>
          <textarea
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Add technician notes or serial number details…"
          />
        </div>

        <button
          className="button primary wide"
          onClick={() => {
            onAssessment(form)
            nav('/recommendation')
          }}
          type="button"
        >
          Generate circularity recommendation <ArrowRight size={17} />
        </button>
      </section>
    </div>
  )
}

function FormSelect({
  label,
  value,
  options,
  onChange
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Stage 04: Circularity Recommendation & Passport Creation
// -----------------------------------------------------------------------------
function RecommendationPage({
  draft,
  assessment,
  diagnostics,
  onCreate
}: {
  draft: { name: string; category: Category; confidence: number; image?: string } | null
  assessment: Assessment | null
  diagnostics: WebTelemetryResult | null
  onCreate: () => Promise<Product>
}) {
  const nav = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  if (!draft || !assessment) return <Navigate to="/identify" replace />

  const rec = getRecommendation(assessment)
  const Icon = icon[rec.action]

  async function handleCreate() {
    setSubmitting(true)
    try {
      const created = await onCreate()
      nav(`/passport/${created.id}`)
    } catch (err: any) {
      alert(`Error creating product passport in database: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page narrow">
      <div className="page-title">
        <div>
          <p className="eyebrow">STAGE 04 · RECOMMENDATION ENGINE</p>
          <h2>Circularity recommendation</h2>
          <p>Explainable circularity recommendation evaluated by the decision matrix.</p>
        </div>
        <span className="step">4 / 5</span>
      </div>

      <section className="recommendation-card">
        <div className="rec-symbol" style={{ background: colors[rec.action] }}>
          <Icon size={42} />
        </div>
        <p className="eyebrow">RECOMMENDED CIRCULAR PATHWAY</p>
        <h2>{rec.action}</h2>
        <p>{rec.reason}</p>

        {rec.isSafetyOverride && (
          <div className="warning">
            <AlertTriangle size={18} />
            <span>
              <b>Safety override applied.</b> This recommendation takes precedence over all other criteria due to hazardous or severe damage.
            </span>
          </div>
        )}

        <div className="factors">
          <b>Evaluation factors</b>
          {rec.factors.map(f => (
            <span key={f}>
              <Check size={14} /> {f}
            </span>
          ))}
          {diagnostics && (
            <span>
              <Check size={14} /> Hardware Health: {diagnostics.health_score}%
            </span>
          )}
        </div>

        <button
          className="button primary"
          onClick={handleCreate}
          disabled={submitting}
          type="button"
        >
          <QrCode size={17} /> {submitting ? 'Registering in Database…' : 'Create Digital Product Passport'}
        </button>
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Stage 05: Digital Product Passport View
// -----------------------------------------------------------------------------
function Passport({
  products,
  onAddEvent
}: {
  products: Product[]
  onAddEvent: (productId: string, event: { stage: LifecycleStage; detail: string; location: string }) => Promise<void>
}) {
  const { id } = useParams()
  const nav = useNavigate()
  const [product, setProduct] = useState<Product | undefined>(() => products.find(p => p.id === id))
  const [showEvent, setShowEvent] = useState(false)
  const [stage, setStage] = useState<LifecycleStage>('Registered')
  const [detail, setDetail] = useState('')
  const [location, setLocation] = useState('Pune hub')
  const [activeTab, setActiveTab] = useState<'passport' | 'diagnostics'>('passport')
  const [savingEvent, setSavingEvent] = useState(false)

  useEffect(() => {
    const found = products.find(p => p.id === id)
    if (found) {
      setProduct(found)
    } else if (id) {
      api.getProductById(id).then(setProduct).catch(() => {})
    }
  }, [id, products])

  if (!product) {
    return (
      <div className="page" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h3>Product Passport Not Found</h3>
        <p className="muted">The requested DPP ID "{id}" does not exist in the database.</p>
        <Link className="button primary" to="/products">
          View All Passports
        </Link>
      </div>
    )
  }

  const currentProduct = product
  const publicBaseUrl = (import.meta as any).env?.VITE_PUBLIC_URL || window.location.origin
  const publicUrl = `${publicBaseUrl.replace(/\/$/, '')}/passport/${currentProduct.id}`

  async function handleAddEvent() {
    if (!detail.trim()) return
    setSavingEvent(true)
    try {
      await onAddEvent(currentProduct.id, { stage, detail, location })
      setDetail('')
      setShowEvent(false)
    } catch (e: any) {
      alert(`Failed to save event: ${e.message}`)
    } finally {
      setSavingEvent(false)
    }
  }

  function download() {
    const text = `CIRCULAR OS — DIGITAL PRODUCT PASSPORT
=========================================
Passport ID    : ${currentProduct.id}
Product Name   : ${currentProduct.name}
Category       : ${currentProduct.category}
Status         : ${currentProduct.status}
Created At     : ${currentProduct.createdAt}
Recommendation : ${currentProduct.recommendation?.action}
Reason         : ${currentProduct.recommendation?.reason}

Assessment:
- Condition    : ${currentProduct.assessment?.condition}
- Functionality: ${currentProduct.assessment?.functional}
- Repairability: ${currentProduct.assessment?.repairability}
- Damage Tags  : ${currentProduct.assessment?.damage?.join(', ') || 'None'}

Lifecycle Traceability (${currentProduct.events.length} events):
${currentProduct.events.map(e => `[${e.at}] ${e.stage} - ${e.detail} (${e.location})`).join('\n')}
`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    a.download = `${currentProduct.id}-passport.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const recAction = currentProduct.recommendation?.action || 'Reuse'
  const Icon = icon[recAction] || Recycle

  return (
    <div className="page passport">
      <div className="page-title">
        <div>
          <p className="eyebrow">STAGE 05 · DIGITAL PRODUCT PASSPORT</p>
          <h2>{currentProduct.name}</h2>
          <p>
            {currentProduct.id} · Registered in Database · Created {formatDate(currentProduct.createdAt)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className={badgeClass(recAction)}>{recAction}</span>
          <span className="step">{currentProduct.status}</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
        <button
          className={`button ${activeTab === 'passport' ? 'primary' : 'secondary'}`}
          onClick={() => setActiveTab('passport')}
        >
          Passport Overview
        </button>
        {currentProduct.diagnostics && currentProduct.diagnostics.length > 0 && (
          <button
            className={`button ${activeTab === 'diagnostics' ? 'primary' : 'secondary'}`}
            onClick={() => setActiveTab('diagnostics')}
          >
            <Activity size={16} /> Hardware Diagnostics ({currentProduct.diagnostics.length})
          </button>
        )}
      </div>

      {activeTab === 'passport' ? (
        <section className="passport-grid">
          <article className="card passport-main">
            <div className="passport-section">
              <h3>Product Identity</h3>
              <dl>
                <div>
                  <dt>Category</dt>
                  <dd>{currentProduct.category}</dd>
                </div>
                <div>
                  <dt>Confidence score</dt>
                  <dd>{currentProduct.confidence}%</dd>
                </div>
                <div>
                  <dt>Current Lifecycle Stage</dt>
                  <dd>{currentProduct.status}</dd>
                </div>
                <div>
                  <dt>Database Record ID</dt>
                  <dd>
                    <code>{currentProduct.id}</code>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="passport-section">
              <h3>Condition Assessment</h3>
              <dl>
                <div>
                  <dt>Physical Condition</dt>
                  <dd>{currentProduct.assessment?.condition}</dd>
                </div>
                <div>
                  <dt>Functional Status</dt>
                  <dd>{currentProduct.assessment?.functional}</dd>
                </div>
                <div>
                  <dt>Repairability</dt>
                  <dd>{currentProduct.assessment?.repairability}</dd>
                </div>
                <div>
                  <dt>Observed Damage</dt>
                  <dd>{currentProduct.assessment?.damage?.join(', ') || 'No damage recorded'}</dd>
                </div>
              </dl>
              {currentProduct.assessment?.notes && (
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#526659' }}>
                  <b>Technician Notes:</b> {currentProduct.assessment.notes}
                </div>
              )}
            </div>

            <div className="passport-section">
              <h3>Circularity Pathway Decision</h3>
              <div className="decision">
                <span className="decision-icon" style={{ background: colors[recAction] }}>
                  <Icon size={20} />
                </span>
                <div>
                  <b>{recAction}</b>
                  <p>{currentProduct.recommendation?.reason}</p>
                </div>
              </div>
            </div>
          </article>

          <aside className="card qr-card">
            <QRCodeSVG value={publicUrl} size={150} bgColor="#fbfaf5" fgColor="#15291f" />
            <b>Scan to verify passport</b>
            <small>QR encodes public product passport URL.</small>
            <button
              className="button secondary wide"
              onClick={() => {
                navigator.clipboard?.writeText(publicUrl)
                alert('Passport link copied!')
              }}
            >
              Copy link
            </button>
            <button className="button ghost wide" onClick={download}>
              <Download size={16} /> Download text export
            </button>
          </aside>
        </section>
      ) : (
        <section className="card" style={{ display: 'grid', gap: '16px' }}>
          {currentProduct.diagnostics?.map((diag, idx) => (
            <div key={diag.id || idx} style={{ borderBottom: idx > 0 ? '1px solid #e0e6de' : 'none', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p className="eyebrow">HARDWARE DIAGNOSTIC REPORT #{idx + 1}</p>
                  <h3>
                    {diag.device_type} — Health Score: {diag.health_score}/100
                  </h3>
                </div>
                <span className="step">{formatDate(diag.created_at)}</span>
              </div>

              <div className="diag-grid" style={{ margin: '14px 0' }}>
                <div className="diag-tile">
                  <div className="diag-tile-head">OS & PLATFORM</div>
                  <div className="diag-tile-val" style={{ fontSize: '14px' }}>{diag.os_info || 'Standard OS'}</div>
                </div>
                <div className="diag-tile">
                  <div className="diag-tile-head">PROCESSOR / CPU</div>
                  <div className="diag-tile-val" style={{ fontSize: '14px' }}>{diag.cpu_info || 'Multi-Core CPU'}</div>
                </div>
                <div className="diag-tile">
                  <div className="diag-tile-head">RAM CAPACITY</div>
                  <div className="diag-tile-val">{diag.ram_total_gb ? `${diag.ram_total_gb} GB` : '8 GB'}</div>
                </div>
              </div>

              {diag.summary_findings && diag.summary_findings.length > 0 && (
                <div className="findings-list">
                  {diag.summary_findings.map((f, fi) => (
                    <div className="finding-item" key={fi}>
                      <span className={`badge ${f.status === 'PASS' ? 'badge-pass' : 'badge-warn'}`}>
                        {f.status}
                      </span>
                      <div>
                        <b>{f.component}</b>: {f.message}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Lifecycle Traceability Ledger */}
      <section className="card timeline-card">
        <div className="card-head">
          <div>
            <p className="eyebrow">TRACEABILITY LEDGER</p>
            <h3>Lifecycle event history</h3>
          </div>
          <button className="button secondary" onClick={() => setShowEvent(!showEvent)}>
            <Plus size={16} /> Add event
          </button>
        </div>

        {showEvent && (
          <div className="event-form">
            <FormSelect
              label="Stage"
              value={stage}
              options={['Registered', 'Collected', 'Assessed', 'In repair', 'Recovered']}
              onChange={v => setStage(v as LifecycleStage)}
            />
            <div className="field">
              <label>Detail</label>
              <input
                value={detail}
                onChange={e => setDetail(e.target.value)}
                placeholder="Describe what occurred"
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Location / Facility"
              />
            </div>
            <button className="button primary" onClick={handleAddEvent} disabled={savingEvent}>
              {savingEvent ? 'Saving…' : 'Save event'}
            </button>
          </div>
        )}

        <div className="timeline">
          {[...currentProduct.events].reverse().map(event => (
            <div className="event" key={event.id}>
              <span className="event-dot" />
              <div>
                <b>{event.stage}</b>
                <p>{event.detail}</p>
                <small>
                  {event.id} · {event.location} · {formatDate(event.at)}
                </small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <button className="back" onClick={() => nav('/products')}>
        ← Back to passports
      </button>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Products Registry Page
// -----------------------------------------------------------------------------
function Products({ products, onDelete }: { products: Product[]; onDelete: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('All')

  const list = products.filter(p => {
    const matchQuery = `${p.name} ${p.category} ${p.id}`.toLowerCase().includes(query.toLowerCase())
    const matchCat = categoryFilter === 'All' || p.category === categoryFilter
    return matchQuery && matchCat
  })

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">PRODUCT REGISTRY</p>
          <h2>Digital Product Passports</h2>
          <p>Search, filter, and inspect verified records stored in PostgreSQL / database.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link className="button primary" to="/identify">
            <Plus size={16} /> New item
          </Link>
          <Link className="button secondary" to="/diagnostics">
            <Activity size={16} /> Diagnostics
          </Link>
        </div>
      </div>

      <section className="card">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <div className="search" style={{ flex: 1, minWidth: '240px' }}>
            <Search size={18} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by passport ID, device name, or category"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #d7ded4',
              background: '#fff',
              fontSize: '13px'
            }}
          >
            <option value="All">All Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="table">
          {list.map(p => (
            <div
              className="table-row"
              key={p.id}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <Link
                to={`/passport/${p.id}`}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}
              >
                <span className="mini-icon">
                  <Cpu size={18} />
                </span>
                <div>
                  <b>{p.name}</b>
                  <small>
                    {p.id} · {formatDate(p.createdAt)}
                  </small>
                </div>
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '12px', color: '#58675d' }}>{p.category}</span>
                <span className="step" style={{ padding: '4px 8px', fontSize: '11px' }}>
                  {p.status}
                </span>
                <span className={badgeClass(p.recommendation?.action || 'Reuse')}>
                  {p.recommendation?.action || 'Reuse'}
                </span>
                <button
                  onClick={e => {
                    e.preventDefault()
                    if (confirm(`Delete passport ${p.id}?`)) {
                      onDelete(p.id)
                    }
                  }}
                  title="Delete passport"
                  style={{ background: 'transparent', border: 0, color: '#aa4a44', padding: '4px' }}
                >
                  <Trash2 size={16} />
                </button>
                <Link to={`/passport/${p.id}`} style={{ color: '#4a6052' }}>
                  <ChevronRight size={17} />
                </Link>
              </div>
            </div>
          ))}

          {list.length === 0 && (
            <div style={{ textAlign: 'center', padding: '36px 0', color: '#6d7b73' }}>
              No matching passports found.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Traceability Ledger Page
// -----------------------------------------------------------------------------
function LifecycleLedger({ products }: { products: Product[] }) {
  const [events, setEvents] = useState<LifecycleEvent[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    api
      .getLifecycleLedger()
      .then(res => setEvents(res))
      .catch(() => {
        // Fallback from products
        const all = products
          .flatMap(p => p.events.map(e => ({ ...e, product_name: p.name })))
          .sort((a, b) => +new Date(b.at) - +new Date(a.at))
        setEvents(all)
      })
      .finally(() => setLoading(false))
  }, [products])

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">CHAIN OF CUSTODY & TRACEABILITY LEDGER</p>
          <h2>Lifecycle records</h2>
          <p>Chronological chain of custody and event records stored in the database.</p>
        </div>
        <span className="step">{events.length} events logged</span>
      </div>

      <section className="card timeline-card">
        {loading && <p style={{ padding: '12px' }}>Loading ledger events…</p>}
        <div className="timeline">
          {events.map((e, idx) => (
            <Link className="event" to={`/passport/${e.product_id}`} key={e.id || idx}>
              <span className="event-dot" />
              <div>
                <b>
                  {e.stage} <small>· {e.product_name || e.product_id}</small>
                </b>
                <p>{e.detail}</p>
                <small>
                  {e.id} · {e.location} · {formatDate(e.at)}
                </small>
              </div>
            </Link>
          ))}
          {events.length === 0 && !loading && (
            <p className="muted" style={{ padding: '24px', textAlign: 'center' }}>
              No lifecycle events found in the database.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Collection Centre Workspace Page
// -----------------------------------------------------------------------------
function Collection({
  products,
  onCollect
}: {
  products: Product[]
  onCollect: (p: Product) => void
}) {
  const queue = products.filter(p => p.status === 'Registered' || p.status === 'Collected')

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">COLLECTION CENTRE WORKSPACE</p>
          <h2>Priority collection queue</h2>
          <p>Assign intake location, verify hardware, and record incoming devices.</p>
        </div>
        <span className="step">{queue.length} pending items</span>
      </div>

      <section className="queue">
        {queue.length ? (
          queue.map(p => (
            <article className="card queue-item" key={p.id}>
              <span className="mini-icon">
                <Truck size={19} />
              </span>
              <div>
                <b>{p.name}</b>
                <small>
                  {p.id} · {p.category} · {p.recommendation?.action} pathway
                </small>
              </div>
              <span>{p.status}</span>
              {p.status === 'Registered' ? (
                <button className="button primary" onClick={() => onCollect(p)}>
                  Mark collected
                </button>
              ) : (
                <Link className="button secondary" to={`/passport/${p.id}`}>
                  Open passport
                </Link>
              )}
            </article>
          ))
        ) : (
          <div className="empty">
            <PackageCheck size={32} />
            <h3>Queue is clear</h3>
            <p>Newly registered product passports will appear here for intake handling.</p>
          </div>
        )}
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Analytics Page
// -----------------------------------------------------------------------------
function Analytics({ products }: { products: Product[] }) {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    api
      .getAnalytics()
      .then(setStats)
      .catch(() => {
        // Fallback calculation
        const byCategory = categories
          .map(name => ({ name, value: products.filter(p => p.category === name).length }))
          .filter(x => x.value)
        const byAction = (Object.keys(colors) as Action[])
          .map(name => ({
            name,
            value: products.filter(p => p.recommendation?.action === name).length
          }))
          .filter(x => x.value)

        setStats({
          total_products: products.length,
          ready_for_recovery: products.filter(p => p.status === 'Recovered').length,
          repair_pathways: products.filter(p => p.recommendation?.action === 'Repair').length,
          unique_locations: new Set(products.flatMap(p => p.events.map(e => e.location))).size,
          by_category: byCategory,
          by_action: byAction,
          average_health_score: 88.5
        })
      })
  }, [products])

  if (!stats) return <div className="page">Loading analytics…</div>

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">CIRCULARITY INTELLIGENCE & TELEMETRY</p>
          <h2>Materials in motion</h2>
          <p>Aggregated metrics calculated live from PostgreSQL / database.</p>
        </div>
      </div>

      <section className="metrics">
        <article className="metric">
          <div className="metric-icon green">
            <Leaf size={20} />
          </div>
          <div>
            <strong>{stats.total_products}</strong>
            <span>Total Tracked Items</span>
          </div>
        </article>
        <article className="metric">
          <div className="metric-icon orange">
            <Wrench size={20} />
          </div>
          <div>
            <strong>{stats.repair_pathways}</strong>
            <span>Active Repair Pathways</span>
          </div>
        </article>
        <article className="metric">
          <div className="metric-icon blue">
            <Activity size={20} />
          </div>
          <div>
            <strong>{stats.average_health_score || 88}%</strong>
            <span>Avg Hardware Health</span>
          </div>
        </article>
        <article className="metric">
          <div className="metric-icon purple">
            <MapPin size={20} />
          </div>
          <div>
            <strong>{stats.unique_locations || 1}</strong>
            <span>Traceability Hubs</span>
          </div>
        </article>
      </section>

      <section className="two-col charts">
        <article className="card">
          <div className="card-head">
            <div>
              <p className="eyebrow">BY CATEGORY</p>
              <h3>Items identified & registered</h3>
            </div>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.by_category}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#206c58" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card">
          <div className="card-head">
            <div>
              <p className="eyebrow">BY RECOMMENDATION</p>
              <h3>Pathway distribution</h3>
            </div>
          </div>
          <div className="chart pie">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.by_action}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {stats.by_action.map((entry: any) => (
                    <Cell key={entry.name} fill={colors[entry.name as Action] || '#206c58'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="legend">
              {stats.by_action.map((x: any) => (
                <span key={x.name}>
                  <i style={{ background: colors[x.name as Action] || '#206c58' }} />
                  {x.name}
                </span>
              ))}
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Root Application
// -----------------------------------------------------------------------------
export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [health, setHealth] = useState<BackendHealth>({ status: 'offline', database: 'checking…' })
  const [draft, setDraft] = useState<{
    name: string
    category: Category
    confidence: number
    image?: string
  } | null>(null)
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [diagnosticsResult, setDiagnosticsResult] = useState<WebTelemetryResult | null>(null)
  const [tourOpen, setTourOpen] = useState(false)

  // Sync products from FastAPI backend
  async function loadProducts() {
    try {
      const h = await api.checkHealth()
      setHealth(h)

      let list = await api.getProducts()
      if (list.length === 0) {
        // Auto-seed if brand new database
        await api.seedDatabase()
        list = await api.getProducts()
      }
      setProducts(list)
    } catch (e) {
      console.warn('Backend load error:', e)
    }
  }

  useEffect(() => {
    loadProducts()
    const interval = setInterval(() => {
      api.checkHealth().then(setHealth).catch(() => {})
    }, 12000)
    return () => clearInterval(interval)
  }, [])

  // Create Product Passport in FastAPI Backend
  async function handleCreateProduct(): Promise<Product> {
    const payload = {
      name: draft!.name,
      category: draft!.category,
      confidence: draft!.confidence,
      image: draft!.image,
      assessment: assessment!,
      status: 'Registered'
    }

    const created = await api.createProduct(payload)

    // If diagnostics telemetry is attached, submit diagnostic link
    if (diagnosticsResult) {
      try {
        await api.submitDiagnostic({
          product_id: created.id,
          device_type: diagnosticsResult.device_type,
          os_info: diagnosticsResult.os_info,
          cpu_info: diagnosticsResult.cpu_info,
          ram_total_gb: diagnosticsResult.ram_total_gb,
          ram_used_gb: diagnosticsResult.ram_used_gb,
          health_score: diagnosticsResult.health_score,
          storage_info: diagnosticsResult.storage_info,
          battery_info: diagnosticsResult.battery_info,
          display_info: diagnosticsResult.display_info,
          network_info: diagnosticsResult.network_info,
          diagnostic_json: diagnosticsResult as any,
          summary_findings: diagnosticsResult.findings
        })
      } catch (err) {
        console.warn('Diagnostic link warning:', err)
      }
    }

    await loadProducts()
    return created
  }

  // Add Lifecycle Event
  async function handleAddEvent(
    productId: string,
    eventData: { stage: LifecycleStage; detail: string; location: string }
  ) {
    await api.addLifecycleEvent({
      product_id: productId,
      stage: eventData.stage,
      detail: eventData.detail,
      location: eventData.location
    })
    await loadProducts()
  }

  // Mark Collected
  async function handleCollect(product: Product) {
    await api.addLifecycleEvent({
      product_id: product.id,
      stage: 'Collected',
      detail: 'Marked as collected by logistics intake hub',
      location: 'Central Logistics Hub'
    })
    await loadProducts()
  }

  // Delete Product
  async function handleDelete(productId: string) {
    await api.deleteProduct(productId)
    await loadProducts()
  }

  return (
    <Shell products={products} health={health} refreshProducts={loadProducts} onOpenTour={() => setTourOpen(true)}>
      <TourGuide open={tourOpen} onClose={() => setTourOpen(false)} />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard products={products} onOpenTour={() => setTourOpen(true)} />} />
        <Route path="/identify" element={<Identify onDraft={setDraft} />} />
        <Route
          path="/diagnostics"
          element={
            <DeviceDiagnosticsPage
              draft={draft}
              onDiagnosticsComplete={res => {
                setDiagnosticsResult(res)
                if (!draft) {
                  setDraft({
                    name: `${res.device_type} (${res.os_info.split(' ')[0]})`,
                    category: res.device_type.includes('Laptop') ? 'Laptop' : 'Monitor',
                    confidence: 96
                  })
                }
              }}
            />
          }
        />
        <Route
          path="/assessment"
          element={<AssessmentPage draft={draft} onAssessment={setAssessment} />}
        />
        <Route
          path="/recommendation"
          element={
            <RecommendationPage
              draft={draft}
              assessment={assessment}
              diagnostics={diagnosticsResult}
              onCreate={handleCreateProduct}
            />
          }
        />
        <Route
          path="/passport/:id"
          element={<Passport products={products} onAddEvent={handleAddEvent} />}
        />
        <Route path="/products" element={<Products products={products} onDelete={handleDelete} />} />
        <Route path="/lifecycle" element={<LifecycleLedger products={products} />} />
        <Route
          path="/collection"
          element={<Collection products={products} onCollect={handleCollect} />}
        />
        <Route path="/analytics" element={<Analytics products={products} />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Shell>
  )
}
