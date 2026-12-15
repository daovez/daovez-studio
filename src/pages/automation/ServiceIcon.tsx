import type { WorkflowGlyph } from './automation'

const paths: Record<WorkflowGlyph, string[]> = {
  validation: ['m5 12 4 4L19 6'],
  condition: ['M6 4v5a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v5', 'M18 7v14', 'M15 18l3 3 3-3'],
  human: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M5 21a7 7 0 0 1 14 0'],
  schedule: ['M12 8v4l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'],
}

export default function ServiceIcon({ name }: { name: WorkflowGlyph }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name].map(path => <path key={path} d={path} />)}
    </svg>
  )
}
