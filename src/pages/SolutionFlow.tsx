/* Automation card: the n8n node tiles (transparent WebP) with an aligned SVG layer (same 1024×1536 viewBox)
   that draws the connections; light pulses travel along them and nodes light up as data arrives. */
const inputs = ['M274 608H358']
const outputs = [
  'M663 608C700 608 726 590 726 560V500C726 470 745 456 770 456',
  'M663 608C700 608 726 626 726 660V715C726 735 745 745 770 745',
  'M511 762V942',
  'M511 768C511 830 490 861 440 861H320C285 861 263 878 263 910V942',
  'M511 768C511 830 532 861 582 861H700C735 861 758 878 758 910V942',
]
/* Connection end points, drawn as small copper ports */
const ports = [[274, 608], [358, 608], [663, 608], [770, 456], [770, 745], [511, 760], [263, 942], [511, 942], [758, 942]]
/* x, y, width, height of each node frame, in arrival order */
const nodes = [
  { id: 'source', box: [87, 525, 180, 170] },
  { id: 'hub', box: [362, 476, 295, 274] },
  { id: 'out', box: [778, 370, 165, 157] },
  { id: 'out', box: [779, 665, 166, 163] },
  { id: 'out', box: [422, 950, 182, 168] },
  { id: 'out', box: [172, 950, 183, 168] },
  { id: 'out', box: [670, 950, 182, 168] },
]

export default function SolutionFlow() {
  return (
    <div className="solution-flow">
      <img src="/images/soluciones/automatizacion-flujo-n8n.webp" alt="" width={1024} height={1536} decoding="async" loading="eager" />
      <svg viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        {[...inputs, ...outputs].map(d => <path key={`line-${d}`} className="flow-line" d={d} />)}
        {ports.map(([cx, cy]) => <circle key={`${cx}-${cy}`} className="flow-port" cx={cx} cy={cy} r="5" />)}
        {nodes.map(({ id, box: [x, y, w, h] }, index) => <rect key={index} className={`flow-node flow-node--${id}`} x={x} y={y} width={w} height={h} rx="34" style={{ animationDelay: `${index > 1 ? (index - 2) * .12 : 0}s` }} />)}
        {inputs.map(d => <path key={d} className="flow-pulse flow-pulse--in" d={d} pathLength={100} />)}
        {outputs.map((d, index) => <path key={d} className="flow-pulse flow-pulse--out" d={d} pathLength={100} style={{ animationDelay: `${index * .12}s` }} />)}
      </svg>
    </div>
  )
}
