import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Factory,
  Leaf,
  QrCode,
  Recycle,
  ShieldAlert,
  Sparkles,
  Upload,
  Wrench,
  X
} from 'lucide-react'

interface TourStep {
  id: number
  badge: string
  title: string
  subtitle: string
  description: string
  bullets: string[]
  route?: string
  routeLabel?: string
  visual: 'welcome' | 'identify' | 'diagnostics' | 'assess' | 'recommend' | 'passport'
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 1,
    badge: 'WELCOME',
    title: 'Welcome to Circular OS',
    subtitle: 'Turn old electronics into the right next step.',
    description:
      'Instead of throwing away a laptop, phone, tablet, or monitor, Circular OS helps you check its condition and decide whether it should be reused, repaired, refurbished, repurposed, or safely recycled.',
    bullets: [
      'Takes less than 2 minutes from start to finish.',
      'Checks both physical condition and hardware health.',
      'Creates a scannable Digital Product Passport (DPP) with a QR code.'
    ],
    route: '/dashboard',
    routeLabel: 'Go to Overview',
    visual: 'welcome'
  },
  {
    id: 2,
    badge: 'STEP 1 OF 5',
    title: 'Identify Your Device',
    subtitle: 'Start by telling us what the item is.',
    description:
      'Go to "Identify item" in the left menu. You can upload a photo of your device and pick its category (Laptop, Smartphone, Tablet, or Monitor).',
    bullets: [
      'Upload a photo to save a visual record.',
      'Pick the device category to run a quick demo identification.',
      'Click "Continue to assessment" or "Run Diagnostics First".'
    ],
    route: '/identify',
    routeLabel: 'Open Identify Item',
    visual: 'identify'
  },
  {
    id: 3,
    badge: 'STEP 2 OF 5',
    title: 'Run Device Diagnostics',
    subtitle: 'Check what is working inside the device.',
    description:
      'If the device turns on, use "Device Diagnostics" to test CPU speed, RAM, battery level, and display. You get a simple Health Score from 0% to 100%.',
    bullets: [
      'Click "Run Browser Diagnostic" for an instant check in your browser.',
      'Or click "Run Python Host Diagnostic" for deeper system details.',
      'View clear PASS / WARN results for each hardware part.'
    ],
    route: '/diagnostics',
    routeLabel: 'Open Device Diagnostics',
    visual: 'diagnostics'
  },
  {
    id: 4,
    badge: 'STEP 3 OF 5',
    title: 'Assess Physical Condition',
    subtitle: 'Record any visible damage or issues.',
    description:
      'Answer three quick questions about overall condition, whether it works, and if it looks repairable. Tick any visible damage like a cracked screen or swollen battery.',
    bullets: [
      'Simple dropdowns — no technical jargon required.',
      'If you select "Swollen battery" or "Water damage", a safety alert appears.',
      'Add optional notes for repair technicians.'
    ],
    visual: 'assess'
  },
  {
    id: 5,
    badge: 'STEP 4 OF 5',
    title: 'Get Circularity Recommendation',
    subtitle: 'See the smartest, safest next action.',
    description:
      'Circular OS evaluates your answers and recommends one of five pathways: Reuse, Repair, Refurbish, Repurpose, or Recycle—and explains why.',
    bullets: [
      'Healthy working devices → Reuse.',
      'Fixable issues (like broken ports) → Repair or Refurbish.',
      'Swollen batteries or water damage → Automatic Recycle for safety.'
    ],
    visual: 'recommend'
  },
  {
    id: 6,
    badge: 'STEP 5 OF 5',
    title: 'Digital Product Passport & Tracking',
    subtitle: 'Save, scan, and track the device lifecycle.',
    description:
      'Click "Create Digital Product Passport" to save the record. You get a unique ID, a scannable QR code, and a timeline where every collection or repair step is logged.',
    bullets: [
      'Scan the QR code to open the passport anywhere.',
      'Track stages: Registered → Collected → Assessed → In repair → Recovered.',
      'View all totals and charts in the Analytics tab.'
    ],
    route: '/products',
    routeLabel: 'View Product Passports',
    visual: 'passport'
  }
]

function StepVisual({ type }: { type: TourStep['visual'] }) {
  if (type === 'welcome') {
    return (
      <div className="tour-visual tour-anim-in">
        <div className="tour-flow">
          <div className="tour-node pulse">
            <Sparkles size={20} />
            <span>Identify</span>
          </div>
          <ArrowRight size={16} className="tour-arrow" />
          <div className="tour-node">
            <Activity size={20} />
            <span>Diagnose</span>
          </div>
          <ArrowRight size={16} className="tour-arrow" />
          <div className="tour-node">
            <ClipboardCheck size={20} />
            <span>Assess</span>
          </div>
          <ArrowRight size={16} className="tour-arrow" />
          <div className="tour-node accent">
            <QrCode size={20} />
            <span>Passport</span>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'identify') {
    return (
      <div className="tour-visual tour-anim-in">
        <div className="tour-card-mock">
          <div className="tour-upload-mock">
            <Upload size={24} />
            <span>Drop device photo</span>
          </div>
          <div className="tour-chips">
            <span className="active">Laptop</span>
            <span>Smartphone</span>
            <span>Tablet</span>
            <span>Monitor</span>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'diagnostics') {
    return (
      <div className="tour-visual tour-anim-in">
        <div className="tour-diag-mock">
          <div className="tour-score-ring">
            <strong>88%</strong>
            <small>HEALTH</small>
          </div>
          <div className="tour-bars">
            <div>
              <span>CPU</span>
              <i style={{ width: '92%' }} />
            </div>
            <div>
              <span>RAM</span>
              <i style={{ width: '84%' }} />
            </div>
            <div>
              <span>Battery</span>
              <i style={{ width: '78%' }} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'assess') {
    return (
      <div className="tour-visual tour-anim-in">
        <div className="tour-assess-mock">
          <div className="tour-check-row">
            <Check size={15} /> Condition: <b>Good / Fair</b>
          </div>
          <div className="tour-check-row">
            <Check size={15} /> Function: <b>Partially functional</b>
          </div>
          <div className="tour-check-row warn">
            <ShieldAlert size={15} /> Safety check: <b>Swollen battery / Water</b>
          </div>
        </div>
      </div>
    )
  }

  if (type === 'recommend') {
    return (
      <div className="tour-visual tour-anim-in">
        <div className="tour-pathways">
          <span className="pw reuse">
            <Leaf size={14} /> Reuse
          </span>
          <span className="pw repair active">
            <Wrench size={14} /> Repair
          </span>
          <span className="pw refurb">
            <Cpu size={14} /> Refurbish
          </span>
          <span className="pw recycle">
            <Recycle size={14} /> Recycle
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="tour-visual tour-anim-in">
      <div className="tour-passport-mock">
        <div className="tour-qr-box">
          <QrCode size={42} />
        </div>
        <div className="tour-timeline-mini">
          <div>
            <i /> Registered
          </div>
          <div>
            <i /> Collected
          </div>
          <div>
            <i /> Recovered
          </div>
        </div>
        <Factory size={22} className="tour-factory-icon" />
      </div>
    </div>
  )
}

export function TourGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [stepIndex, setStepIndex] = useState(0)
  const navigate = useNavigate()

  if (!open) return null

  const step = TOUR_STEPS[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === TOUR_STEPS.length - 1

  function handleTryRoute() {
    if (step.route) {
      navigate(step.route)
      onClose()
    }
  }

  return (
    <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="Circular OS Guided Tour">
      <div className="tour-modal">
        <div className="tour-header">
          <span className="tour-badge">{step.badge}</span>
          <button className="tour-close" onClick={onClose} aria-label="Close tour">
            <X size={18} />
          </button>
        </div>

        <div className="tour-progress-track">
          <div
            className="tour-progress-bar"
            style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }}
          />
        </div>

        <StepVisual key={step.id} type={step.visual} />

        <div className="tour-body tour-anim-in" key={`body-${step.id}`}>
          <h2>{step.title}</h2>
          <p className="tour-subtitle">{step.subtitle}</p>
          <p className="tour-desc">{step.description}</p>
          <ul className="tour-bullets">
            {step.bullets.map(b => (
              <li key={b}>
                <Check size={14} />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="tour-dots">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              className={`tour-dot ${idx === stepIndex ? 'active' : ''}`}
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        <div className="tour-footer">
          <div style={{ display: 'flex', gap: '8px' }}>
            {!isFirst && (
              <button
                className="button secondary"
                onClick={() => setStepIndex(i => Math.max(0, i - 1))}
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}
            {step.route && (
              <button className="button ghost" onClick={handleTryRoute}>
                {step.routeLabel}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {!isLast ? (
              <button
                className="button primary"
                onClick={() => setStepIndex(i => Math.min(TOUR_STEPS.length - 1, i + 1))}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                className="button primary"
                onClick={() => {
                  setStepIndex(0)
                  onClose()
                }}
              >
                Finish Tour <Check size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
