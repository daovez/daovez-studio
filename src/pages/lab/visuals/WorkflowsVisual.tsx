/* n8n-style workflow: trigger → step → branch → two actions → merge. Pulses run stage by stage (simulation only). */
const node = 56
const nodes = [
  { id: 'trigger', x: 20, y: 102, glyph: 'M48 130m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0' },
  { id: 'step', x: 120, y: 102, glyph: 'M138 124H158M138 130H158M138 136H150' },
  { id: 'branch', x: 220, y: 102, glyph: 'M238 130H246M246 130L256 122M246 130L256 138' },
  { id: 'a', x: 320, y: 40, glyph: 'M340 60h16v16h-16z' },
  { id: 'b', x: 320, y: 164, glyph: 'M340 184h16v16h-16z' },
  { id: 'merge', x: 416, y: 102, glyph: 'M435 130l6 6l11 -12' },
]
const links = [
  { d: 'M76 130H120', stage: 1 },
  { d: 'M176 130H220', stage: 2 },
  { d: 'M276 130C298 130 298 68 320 68', stage: 3 },
  { d: 'M276 130C298 130 298 192 320 192', stage: 3 },
  { d: 'M376 68C396 68 396 130 416 130', stage: 4 },
  { d: 'M376 192C396 192 396 130 416 130', stage: 4 },
]
const ports = [[76, 130], [120, 130], [176, 130], [220, 130], [276, 130], [320, 68], [320, 192], [376, 68], [376, 192], [416, 130]]

export default function WorkflowsVisual() {
  return (
    <svg className="lab-workflows" viewBox="0 0 492 260" preserveAspectRatio="xMidYMid meet">
      {links.map(({ d }) => <path key={d} className="wf-link" d={d} />)}
      {links.map(({ d, stage }) => <path key={`p-${d}`} className={`wf-pulse wf-pulse--${stage}`} d={d} pathLength={100} />)}
      {nodes.map(({ id, x, y, glyph }) => (
        <g key={id} className={`wf-node wf-node--${id}`}>
          <rect x={x} y={y} width={node} height={node} rx="12" />
          <path className="wf-glyph" d={glyph} />
        </g>
      ))}
      {ports.map(([cx, cy]) => <circle key={`${cx}-${cy}`} className="wf-port" cx={cx} cy={cy} r="3" />)}
    </svg>
  )
}
