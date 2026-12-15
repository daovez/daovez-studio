import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import ServiceIcon from './ServiceIcon'
import {
  AUTOMATION_WORKFLOWS,
  type AutomationWorkflow,
  type WorkflowBrand,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowNodeId,
} from './automation'

type NodeStatus = 'pending' | 'processing' | 'complete'
type RunStatus = 'ready' | 'running' | 'complete'
type Layout = 'wide' | 'tablet' | 'mobile'
type EdgePaths = Record<string, string>
type Point = { x: number, y: number }

const BRAND_LOGOS: Record<WorkflowBrand, string> = {
  n8n: '/images/brand/n8n-symbol.svg',
  openai: '/images/brand/automation/openai.svg',
  gmail: '/images/brand/automation/gmail.svg',
  googledrive: '/images/brand/automation/googledrive.svg',
  slack: '/images/brand/automation/slack.svg',
  odoo: '/images/brand/automation/odoo.svg',
  supabase: '/images/brand/automation/supabase.svg',
}

const POSITIONS: Record<Layout, Record<WorkflowNodeId, Point>> = {
  wide: {
    trigger: { x: 80, y: 90 },
    validate: { x: 260, y: 90 },
    ai: { x: 440, y: 90 },
    condition: { x: 620, y: 90 },
    email: { x: 800, y: 90 },
    human: { x: 800, y: 245 },
    record: { x: 980, y: 90 },
    notify: { x: 1160, y: 90 },
  },
  tablet: {
    trigger: { x: 105, y: 85 },
    validate: { x: 325, y: 85 },
    ai: { x: 545, y: 85 },
    condition: { x: 545, y: 225 },
    email: { x: 325, y: 365 },
    human: { x: 545, y: 365 },
    record: { x: 325, y: 505 },
    notify: { x: 545, y: 505 },
  },
  mobile: {
    trigger: { x: 180, y: 60 },
    validate: { x: 180, y: 180 },
    ai: { x: 180, y: 300 },
    condition: { x: 180, y: 420 },
    email: { x: 95, y: 570 },
    human: { x: 265, y: 570 },
    record: { x: 180, y: 750 },
    notify: { x: 180, y: 900 },
  },
}

const PATHS: Record<Layout, EdgePaths> = {
  wide: {
    'intake-validation': 'M156 90 C166 90 174 90 184 90',
    'validation-ai': 'M336 90 C346 90 354 90 364 90',
    'ai-condition': 'M516 90 C526 90 534 90 544 90',
    'condition-email': 'M696 90 C716 90 705 45 745 45 S800 45 800 52',
    'condition-human': 'M620 128 C620 165 660 245 724 245',
    'email-record': 'M876 90 C886 90 894 90 904 90',
    'human-record': 'M876 245 C930 245 860 90 904 90',
    'record-notify': 'M1056 90 C1066 90 1074 90 1084 90',
  },
  tablet: {
    'intake-validation': 'M190 85 C208 85 222 85 240 85',
    'validation-ai': 'M410 85 C428 85 442 85 460 85',
    'ai-condition': 'M545 123 C545 143 545 167 545 187',
    'condition-email': 'M460 225 C420 245 445 345 410 365',
    'condition-human': 'M545 263 C545 280 545 310 545 327',
    'email-record': 'M325 403 C325 423 325 445 325 467',
    'human-record': 'M460 365 C410 405 445 465 410 505',
    'record-notify': 'M410 505 C428 505 442 505 460 505',
  },
  mobile: {
    'intake-validation': 'M180 106 C180 116 180 124 180 134',
    'validation-ai': 'M180 226 C180 236 180 244 180 254',
    'ai-condition': 'M180 346 C180 356 180 364 180 374',
    'condition-email': 'M180 466 C180 510 95 500 95 524',
    'condition-human': 'M180 466 C180 510 265 500 265 524',
    'email-record': 'M95 616 C95 670 180 660 180 704',
    'human-record': 'M265 616 C265 670 180 660 180 704',
    'record-notify': 'M180 796 C180 816 180 834 180 854',
  },
}

const VIEWBOX: Record<Layout, string> = {
  wide: '0 0 1260 330',
  tablet: '0 0 760 560',
  mobile: '0 0 360 1000',
}

const SIZE: Record<Layout, { width: number, height: number }> = {
  wide: { width: 1260, height: 330 },
  tablet: { width: 760, height: 560 },
  mobile: { width: 360, height: 1000 },
}

function createPendingStatuses(workflow: AutomationWorkflow): Partial<Record<WorkflowNodeId, NodeStatus>> {
  return Object.fromEntries(workflow.nodes.map(node => [node.id, 'pending'])) as Partial<Record<WorkflowNodeId, NodeStatus>>
}

function getNodeStatusLabel(status: NodeStatus) {
  if (status === 'processing') return 'Procesando'
  if (status === 'complete') return 'Completado'
  return 'Pendiente'
}

function NodeIcon({ node }: { node: WorkflowNode }) {
  if (node.brand) {
    return <img className={`automation-node-logo automation-node-logo--${node.brand}`} src={BRAND_LOGOS[node.brand]} alt="" aria-hidden="true" />
  }
  if (node.glyph) return <ServiceIcon name={node.glyph} />
  return null
}

function Connections({
  layout,
  workflow,
  activeEdge,
  prefix,
}: {
  layout: Layout
  workflow: AutomationWorkflow
  activeEdge: string | null
  prefix: string
}) {
  return (
    <svg className={`automation-connections automation-connections--${layout}`} viewBox={VIEWBOX[layout]} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <marker id={`${prefix}-${layout}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 8 4 0 8Z" fill="var(--text-muted)" />
        </marker>
        <marker id={`${prefix}-${layout}-active-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 8 4 0 8Z" fill="var(--text-primary)" />
        </marker>
      </defs>
      {workflow.edges.map((edge: WorkflowEdge) => {
        const pathId = `${prefix}-${layout}-${edge.id}`
        const isActive = activeEdge === edge.id
        return (
          <g key={edge.id}>
            <path
              id={pathId}
              className={`automation-connection${edge.id.startsWith('condition-') ? ' automation-connection--branch' : ''}${isActive ? ' is-active' : ''}`}
              d={PATHS[layout][edge.id]}
              markerEnd={`url(#${prefix}-${layout}-${isActive ? 'active-' : ''}arrow)`}
            />
            {isActive && (
              <circle className="automation-particle" r="4">
                <animateMotion dur="700ms" fill="freeze">
                  <mpath href={`#${pathId}`} />
                </animateMotion>
              </circle>
            )}
          </g>
        )
      })}
      {layout === 'wide' && (
        <g className="automation-connection-labels">
          <text x="715" y="34">{workflow.branchLabels.automatic}</text>
          <text x="650" y="208">{workflow.branchLabels.review}</text>
        </g>
      )}
    </svg>
  )
}

export default function AutomationDiagram() {
  const [workflowId, setWorkflowId] = useState(AUTOMATION_WORKFLOWS[0].id)
  const workflow = AUTOMATION_WORKFLOWS.find(item => item.id === workflowId) ?? AUTOMATION_WORKFLOWS[0]
  const [nodeStatuses, setNodeStatuses] = useState(() => createPendingStatuses(workflow))
  const [runStatus, setRunStatus] = useState<RunStatus>('ready')
  const [activeEdge, setActiveEdge] = useState<string | null>(null)
  const [liveMessage, setLiveMessage] = useState('Simulación preparada. No se conectará a servicios externos.')
  const runVersion = useRef(0)
  const timer = useRef<number | null>(null)
  const prefix = `workflow-${useId().replace(/:/g, '')}`
  const isComplete = runStatus === 'complete'

  useEffect(() => () => {
    runVersion.current += 1
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  function cancelRun() {
    runVersion.current += 1
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }

  function selectWorkflow(id: string) {
    const nextWorkflow = AUTOMATION_WORKFLOWS.find(item => item.id === id)
    if (!nextWorkflow) return
    cancelRun()
    setWorkflowId(id)
    setNodeStatuses(createPendingStatuses(nextWorkflow))
    setRunStatus('ready')
    setActiveEdge(null)
    setLiveMessage(`Simulación preparada: ${nextWorkflow.label}.`)
  }

  function runDemo() {
    cancelRun()
    const version = runVersion.current
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const route: WorkflowNodeId[] = [
      'trigger',
      'validate',
      'ai',
      'condition',
      workflow.reviewRequired ? 'human' : 'email',
      'record',
      'notify',
    ]

    setNodeStatuses(createPendingStatuses(workflow))
    setRunStatus('running')
    setActiveEdge(null)
    setLiveMessage(`Iniciando simulación local: ${workflow.label}.`)

    function processNode(index: number) {
      if (version !== runVersion.current) return
      const currentId = route[index]
      const currentNode = workflow.nodes.find(node => node.id === currentId)
      if (!currentNode) return

      setNodeStatuses(statuses => ({ ...statuses, [currentId]: 'processing' }))
      setLiveMessage(`Procesando: ${currentNode.title}.`)
      timer.current = window.setTimeout(() => {
        if (version !== runVersion.current) return
        setNodeStatuses(statuses => ({ ...statuses, [currentId]: 'complete' }))
        const nextId = route[index + 1]
        if (!nextId) {
          setRunStatus('complete')
          setActiveEdge(null)
          setLiveMessage(`Simulación completada: ${workflow.label}.`)
          timer.current = null
          return
        }

        const edge = workflow.edges.find(item => item.from === currentId && item.to === nextId)
        if (!edge) return
        setActiveEdge(edge.id)
        timer.current = window.setTimeout(() => {
          if (version !== runVersion.current) return
          setActiveEdge(null)
          processNode(index + 1)
        }, reducedMotion ? 100 : 700)
      }, reducedMotion ? 120 : 540)
    }

    processNode(0)
  }

  function pointStyle(id: WorkflowNodeId): CSSProperties {
    const wide = POSITIONS.wide[id]
    const tablet = POSITIONS.tablet[id]
    const mobile = POSITIONS.mobile[id]
    return {
      '--wide-x': `${wide.x / SIZE.wide.width * 100}%`,
      '--wide-y': `${wide.y / SIZE.wide.height * 100}%`,
      '--tablet-x': `${tablet.x / SIZE.tablet.width * 100}%`,
      '--tablet-y': `${tablet.y / SIZE.tablet.height * 100}%`,
      '--mobile-x': `${mobile.x / SIZE.mobile.width * 100}%`,
      '--mobile-y': `${mobile.y / SIZE.mobile.height * 100}%`,
    } as CSSProperties
  }

  return (
    <div className="automation-lab">
      <div className="automation-demo-controls">
        <label className="automation-example">
          <span>Ejemplo de flujo</span>
          <select
            aria-label="Selecciona una automatización"
            value={workflowId}
            onChange={event => selectWorkflow(event.target.value)}
          >
            {AUTOMATION_WORKFLOWS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <p className="automation-simulation-note"><span aria-hidden="true" /> Simulación local · sin llamadas externas</p>
        <button className="automation-run-button" type="button" disabled={runStatus === 'running'} onClick={runDemo}>
          {runStatus === 'running' ? 'Ejecutando demostración…' : isComplete ? 'Repetir demostración' : 'Ejecutar demostración'}
          <span aria-hidden="true">{runStatus === 'running' ? '◌' : '→'}</span>
        </button>
      </div>

      <div className="automation-workflow-meta">
        <div className="automation-workflow-summary">
          <h2>{workflow.label}</h2>
          <p>{workflow.sample}</p>
        </div>
        <p className="automation-run-status" role="status" aria-live="polite">{liveMessage}</p>
        <div className="automation-branch-key" aria-label="Rutas condicionales">
          <span>{workflow.branchLabels.automatic}</span>
          <span>{workflow.branchLabels.review}</span>
        </div>
      </div>

      <div className="automation-canvas" data-running={runStatus === 'running'}>
        <Connections layout="wide" workflow={workflow} activeEdge={activeEdge} prefix={prefix} />
        <Connections layout="tablet" workflow={workflow} activeEdge={activeEdge} prefix={prefix} />
        <Connections layout="mobile" workflow={workflow} activeEdge={activeEdge} prefix={prefix} />
        <ol className="automation-node-list" aria-label={`Pasos del flujo: ${workflow.label}`}>
          {workflow.nodes.map(node => {
            const status = nodeStatuses[node.id] ?? 'pending'
            return (
              <li
                key={node.id}
                className={`automation-node automation-node--${status}`}
                style={pointStyle(node.id)}
                aria-label={`${node.app}: ${node.title}. Estado: ${getNodeStatusLabel(status)}.`}
              >
                <span className="automation-node-mark"><NodeIcon node={node} /></span>
                <span className="automation-node-copy">
                  <span className="automation-node-app">{node.app}</span>
                  <strong>{node.title}</strong>
                  <span className="automation-node-description">{node.description}</span>
                </span>
                <span className={`automation-node-status automation-node-status--${status}`}>
                  <span className="automation-node-state" aria-hidden="true">{status === 'complete' ? '✓' : status === 'processing' ? '◌' : '○'}</span>
                  <span>{getNodeStatusLabel(status)}</span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      <section className={`automation-output${isComplete ? ' is-complete' : ''}`} aria-label="Resultado de la demostración" aria-live="polite">
        <div className="automation-output-heading">
          <strong>Resultado simulado</strong>
          <span>{isComplete ? 'Completado' : runStatus === 'running' ? 'En curso' : 'Listo para ejecutar'}</span>
        </div>
        <ul>
          {workflow.results.map(result => (
            <li key={result}>
              <span className="automation-result-check" aria-hidden="true">{isComplete ? '✓' : '·'}</span>
              {result}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
