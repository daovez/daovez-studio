/* OCR simulation: a document is scanned top to bottom, fields are outlined as the line reaches them
   and the extracted values appear in the panel. Timing uses SVG SMIL; it is skipped with reduced motion. */
const duration = 5
const lines = [[48, 92, 120], [48, 108, 150], [48, 124, 96], [48, 188, 160], [48, 204, 140], [48, 220, 150], [48, 236, 110]]
const fields = [
  { x: 40, y: 40, w: 70, h: 26, at: .1, value: 70 },
  { x: 150, y: 44, w: 62, h: 18, at: .12, value: 54 },
  { x: 40, y: 84, w: 136, h: 48, at: .3, value: 110 },
  { x: 40, y: 152, w: 172, h: 18, at: .48, value: 128 },
  { x: 150, y: 262, w: 62, h: 22, at: .82, value: 48 },
]

export default function VisionVisual() {
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const appear = (at: number) => still ? null : <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${at};${at + .04};.92;1`} dur={`${duration}s`} repeatCount="indefinite" />
  return (
    <svg className="lab-vision" viewBox="0 0 470 320" preserveAspectRatio="xMidYMid meet">
      <rect className="vs-page" x="20" y="20" width="212" height="280" rx="10" />
      <rect className="vs-ink" x="48" y="48" width="54" height="10" rx="3" />
      <rect className="vs-ink" x="158" y="49" width="46" height="8" rx="3" />
      {lines.map(([x, y, w]) => <rect key={y} className="vs-line" x={x} y={y} width={w} height="5" rx="2.5" />)}
      <rect className="vs-ink" x="48" y="157" width="156" height="8" rx="3" />
      <rect className="vs-ink" x="158" y="268" width="46" height="10" rx="3" />
      {fields.map(({ x, y, w, h, at }) => <rect key={`${x}-${y}`} className="vs-field" x={x} y={y} width={w} height={h} rx="5">{appear(at)}</rect>)}
      {!still && (
        <line className="vs-scan" x1="20" x2="232" y1="20" y2="20">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 280;0 280" keyTimes="0;.88;1" dur={`${duration}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.85;.88;1" dur={`${duration}s`} repeatCount="indefinite" />
        </line>
      )}
      <rect className="vs-panel" x="262" y="20" width="188" height="280" rx="10" />
      {fields.map(({ at, value }, index) => (
        <g key={index}>
          <rect className="vs-key" x="282" y={50 + index * 50} width="40" height="5" rx="2.5" />
          <rect className="vs-value" x="282" y={62 + index * 50} width={value} height="8" rx="3">{appear(at + .02)}</rect>
        </g>
      ))}
    </svg>
  )
}
