import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  AI_EXAMPLES,
  AI_RUN_STEPS,
  AI_STAGES,
  type AIConnectionId,
  type AIStageId,
} from './aiExamples'

type StageStatus = 'pending' | 'processing' | 'complete'
type Point = { x: number; y: number }

const WIDE_POSITIONS: Record<AIStageId, Point> = {
  query: { x: 9.2, y: 50 },
  intent: { x: 29, y: 50 },
  knowledge: { x: 50, y: 24.5 },
  tools: { x: 50, y: 75.5 },
  model: { x: 71, y: 50 },
  response: { x: 91, y: 50 },
}

const TABLET_POSITIONS: Record<AIStageId, Point> = {
  query: { x: 15.1, y: 18.1 },
  intent: { x: 50, y: 18.1 },
  knowledge: { x: 50, y: 50 },
  tools: { x: 50, y: 81.9 },
  model: { x: 84.9, y: 50 },
  response: { x: 84.9, y: 81.9 },
}

const MOBILE_POSITIONS: Record<AIStageId, Point> = {
  query: { x: 50, y: 9.3 },
  intent: { x: 50, y: 26.7 },
  knowledge: { x: 25, y: 47.7 },
  tools: { x: 75, y: 47.7 },
  model: { x: 50, y: 68.6 },
  response: { x: 50, y: 89.5 },
}

const CONNECTIONS: Record<AIConnectionId, { path: string; motionPath: string }> = {
  'query-intent': {
    path: 'M 176 230 C 193 230 205 230 222 230',
    motionPath: 'M 176 230 C 193 230 205 230 222 230',
  },
  'intent-knowledge': {
    path: 'M 374 230 C 407 230 395 112 416 112',
    motionPath: 'M 374 230 C 407 230 395 112 416 112',
  },
  'intent-tools': {
    path: 'M 374 230 C 407 230 395 348 416 348',
    motionPath: 'M 374 230 C 407 230 395 348 416 348',
  },
  'knowledge-model': {
    path: 'M 584 112 C 616 112 604 230 626 230',
    motionPath: 'M 584 112 C 616 112 604 230 626 230',
  },
  'tools-model': {
    path: 'M 584 348 C 616 348 604 230 626 230',
    motionPath: 'M 584 348 C 616 348 604 230 626 230',
  },
  'model-response': {
    path: 'M 794 230 C 811 230 823 230 840 230',
    motionPath: 'M 794 230 C 811 230 823 230 840 230',
  },
}

const TABLET_CONNECTIONS: Record<AIConnectionId, { path: string; motionPath: string }> = {
  'query-intent': {
    path: 'M 199 112 C 232 112 263 112 296 112',
    motionPath: 'M 199 112 C 232 112 263 112 296 112',
  },
  'intent-knowledge': {
    path: 'M 380 162 C 380 194 380 228 380 260',
    motionPath: 'M 380 162 C 380 194 380 228 380 260',
  },
  'intent-tools': {
    path: 'M 464 112 C 535 112 535 508 464 508',
    motionPath: 'M 464 112 C 535 112 535 508 464 508',
  },
  'knowledge-model': {
    path: 'M 464 310 C 496 310 529 310 561 310',
    motionPath: 'M 464 310 C 496 310 529 310 561 310',
  },
  'tools-model': {
    path: 'M 464 508 C 518 508 516 310 561 310',
    motionPath: 'M 464 508 C 518 508 516 310 561 310',
  },
  'model-response': {
    path: 'M 645 360 C 645 392 645 426 645 458',
    motionPath: 'M 645 360 C 645 392 645 426 645 458',
  },
}

const MOBILE_CONNECTIONS: Record<AIConnectionId, { path: string; motionPath: string }> = {
  'query-intent': {
    path: 'M 180 130 C 180 148 180 162 180 180',
    motionPath: 'M 180 130 C 180 148 180 162 180 180',
  },
  'intent-knowledge': {
    path: 'M 180 280 C 180 317 90 323 90 360',
    motionPath: 'M 180 280 C 180 317 90 323 90 360',
  },
  'intent-tools': {
    path: 'M 180 280 C 180 317 270 323 270 360',
    motionPath: 'M 180 280 C 180 317 270 323 270 360',
  },
  'knowledge-model': {
    path: 'M 168 410 C 188 447 188 503 180 540',
    motionPath: 'M 168 410 C 188 447 188 503 180 540',
  },
  'tools-model': {
    path: 'M 192 410 C 172 447 172 503 180 540',
    motionPath: 'M 192 410 C 172 447 172 503 180 540',
  },
  'model-response': {
    path: 'M 180 640 C 180 662 180 698 180 720',
    motionPath: 'M 180 640 C 180 662 180 698 180 720',
  },
}

function StageGlyph({ icon }: { icon: (typeof AI_STAGES)[number]['icon'] }) {
  const paths: Record<typeof icon, ReactNode> = {
    message: <><path d="M4.5 5.5h15v11h-9l-5 3v-14Z" /><path d="M8 9h8M8 12.5h5" /></>,
    intent: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.4 15.4 4.1 4.1M8 10.8h5.6M10.8 8v5.6" /></>,
    knowledge: <><path d="M4.5 5.5h6a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3h-6zM19.5 5.5h-3a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h3z" /><path d="M7 9h3M7 12h3M16 9h1" /></>,
    tools: <><path d="M14.4 6.1a4.2 4.2 0 0 0-5.8 5.8l-4.1 4.2a2 2 0 0 0 2.8 2.8l4.2-4.1a4.2 4.2 0 0 0 5.8-5.8l-2.7 2.7-2.7-2.7z" /><path d="m15 15 3.5 3.5" /></>,
    model: <><path d="M12 3.8 19 7v5.3c0 4.1-3 6.8-7 8-4-1.2-7-3.9-7-8V7z" /><path d="m9 12 2 2 4-4" /></>,
    response: <><path d="M5 5h14v11H9l-4 3z" /><path d="m8.5 10.5 2.2 2.2 4.8-4.8" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[icon]}
    </svg>
  )
}

function getStageStatus(id: AIStageId, activeNode: AIStageId | null, completed: AIStageId[]): StageStatus {
  if (completed.includes(id)) return 'complete'
  if (id === activeNode) return 'processing'
  return 'pending'
}

export default function AIAgentDemo() {
  const [selectedId, setSelectedId] = useState(AI_EXAMPLES[0].id)
  const [activeNode, setActiveNode] = useState<AIStageId | null>(null)
  const [completed, setCompleted] = useState<AIStageId[]>([])
  const [activeConnections, setActiveConnections] = useState<AIConnectionId[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const timers = useRef<number[]>([])
  const selectedExample = AI_EXAMPLES.find((example) => example.id === selectedId) ?? AI_EXAMPLES[0]

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', updatePreference)
    return () => {
      preference.removeEventListener('change', updatePreference)
      timers.current.forEach(window.clearTimeout)
    }
  }, [])

  const reset = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setActiveNode(null)
    setCompleted([])
    setActiveConnections([])
    setIsRunning(false)
  }

  const runDemo = () => {
    reset()
    setIsRunning(true)
    const stepDuration = reducedMotion ? 240 : 640

    AI_RUN_STEPS.forEach((step, index) => {
      const timer = window.setTimeout(() => {
        setActiveNode(step.node)
        setCompleted(AI_RUN_STEPS.slice(0, index).map(({ node }) => node))
        setActiveConnections(step.connections)
      }, index * stepDuration)
      timers.current.push(timer)
    })

    const finishTimer = window.setTimeout(() => {
      setActiveNode(null)
      setCompleted(AI_RUN_STEPS.map(({ node }) => node))
      setActiveConnections([])
      setIsRunning(false)
      timers.current = []
    }, AI_RUN_STEPS.length * stepDuration + (reducedMotion ? 180 : 520))
    timers.current.push(finishTimer)
  }

  const handleExampleChange = (id: string) => {
    reset()
    setSelectedId(id)
  }

  const statusText = isRunning
    ? `Procesando: ${activeNode ? selectedExample.stages[activeNode].title : 'iniciando'}`
    : completed.length === AI_STAGES.length
      ? 'Demostración completada'
      : 'Lista para ejecutar'

  const widePositions = WIDE_POSITIONS
  const tabletPositions = TABLET_POSITIONS
  const mobilePositions = MOBILE_POSITIONS

  return (
    <div className="ai-demo-shell" id="ai-demo">
      <div className="ai-demo-topline">
        <div className="ai-demo-heading">
          <span className="ai-demo-kicker">AGENTE IA · RAG EMPRESARIAL</span>
          <span className="ai-demo-local"><i aria-hidden="true" /> Simulación local</span>
        </div>
        <div className="ai-demo-controls">
          <label className="ai-sr-only" htmlFor="ai-example">Seleccionar demostración</label>
          <select
            id="ai-example"
            className="ai-example-select"
            value={selectedId}
            onChange={(event) => handleExampleChange(event.target.value)}
          >
            {AI_EXAMPLES.map((example) => (
              <option key={example.id} value={example.id}>{example.label}</option>
            ))}
          </select>
          <button className="ai-run-button" type="button" onClick={runDemo} disabled={isRunning}>
            {isRunning ? 'Ejecutando…' : 'Ejecutar demostración'}
            {!isRunning && <span aria-hidden="true">→</span>}
          </button>
        </div>
      </div>

      <div className="ai-query-input">
        <span>CONSULTA DEL CLIENTE</span>
        <p>“{selectedExample.question}”</p>
      </div>

      <div
        className={`ai-workflow${isRunning ? ' is-running' : ''}`}
        id="ai-workflow"
        role="group"
        aria-label={`Flujo de IA: ${selectedExample.label}`}
      >
        <WorkflowCanvas
          variant="wide"
          positions={widePositions}
          connections={CONNECTIONS}
          activeConnections={activeConnections}
          reducedMotion={reducedMotion}
          stages={selectedExample.stages}
          activeNode={activeNode}
          completed={completed}
        />
        <WorkflowCanvas
          variant="tablet"
          positions={tabletPositions}
          connections={TABLET_CONNECTIONS}
          activeConnections={activeConnections}
          reducedMotion={reducedMotion}
          stages={selectedExample.stages}
          activeNode={activeNode}
          completed={completed}
        />
        <WorkflowCanvas
          variant="mobile"
          positions={mobilePositions}
          connections={MOBILE_CONNECTIONS}
          activeConnections={activeConnections}
          reducedMotion={reducedMotion}
          stages={selectedExample.stages}
          activeNode={activeNode}
          completed={completed}
        />
      </div>
      <p className="ai-workflow-caption" aria-live="polite">
        <span className={`ai-caption-indicator${isRunning ? ' is-active' : completed.length ? ' is-complete' : ''}`} aria-hidden="true" />
        {statusText}
        <span className="ai-caption-note">Datos ficticios · No se realizan llamadas a servicios externos</span>
      </p>
      <div className="ai-result" aria-live="polite" aria-label="Resultado de la demostración">
        <span className="ai-result-mark" aria-hidden="true">↳</span>
        <div>
          <span className="ai-result-label">RESPUESTA GENERADA · SIMULACIÓN</span>
          <p>{selectedExample.answer}</p>
        </div>
      </div>
    </div>
  )
}

function WorkflowCanvas({
  variant,
  positions,
  connections,
  activeConnections,
  reducedMotion,
  stages,
  activeNode,
  completed,
}: {
  variant: 'wide' | 'tablet' | 'mobile'
  positions: Record<AIStageId, Point>
  connections: Record<AIConnectionId, { path: string; motionPath: string }>
  activeConnections: AIConnectionId[]
  reducedMotion: boolean
  stages: Record<AIStageId, { title: string; detail: string }>
  activeNode: AIStageId | null
  completed: AIStageId[]
}) {
  const viewBox = variant === 'wide' ? '0 0 1000 460' : variant === 'tablet' ? '0 0 760 620' : '0 0 360 860'

  return (
    <div className={`ai-canvas ai-canvas--${variant}`}>
      <svg className="ai-connectors" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`ai-edge-${variant}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="var(--text-muted)" />
            <stop offset="1" stopColor="var(--text-muted)" />
          </linearGradient>
        </defs>
        {(Object.keys(connections) as AIConnectionId[]).map((id) => (
          <path
            key={id}
            className={`ai-connection${activeConnections.includes(id) ? ' is-active' : ''}`}
            d={connections[id].path}
            stroke={`url(#ai-edge-${variant})`}
          />
        ))}
        {!reducedMotion && activeConnections.map((id) => (
          <circle className="ai-connection-particle" key={id} r="3" aria-hidden="true">
            <animateMotion
              dur="1.1s"
              repeatCount="indefinite"
              path={connections[id].motionPath}
            />
          </circle>
        ))}
      </svg>
      <ol className="ai-stage-list" aria-label="Etapas del agente">
        {AI_STAGES.map(({ id, icon }) => {
          const status = getStageStatus(id, activeNode, completed)
          const point = positions[id]
          const style = {
            '--node-x': `${point.x}%`,
            '--node-y': `${point.y}%`,
          } as CSSProperties
          return (
            <li
              key={id}
              className={`ai-node ai-node--${id} ai-node--${status}`}
              style={style}
              data-status={status}
            >
              <div className="ai-node-head">
                <span className="ai-node-icon"><StageGlyph icon={icon} /></span>
                <span className={`ai-node-state ai-node-state--${status}`}>
                  <i aria-hidden="true" />
                  {status === 'complete' ? 'Completado' : status === 'processing' ? 'Procesando' : 'Pendiente'}
                </span>
              </div>
              <strong>{stages[id].title}</strong>
              <span className="ai-node-detail">{stages[id].detail}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
