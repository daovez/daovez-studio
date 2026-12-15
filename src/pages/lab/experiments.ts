import type { ComponentType } from 'react'
import PirriVisual from './visuals/PirriVisual'
import PlaygroundVisual from './visuals/PlaygroundVisual'
import VisionVisual from './visuals/VisionVisual'
import WorkflowsVisual from './visuals/WorkflowsVisual'

/* Honest state of each experiment; shown as a small note so simulations never pass as working tools. */
export type ExperimentStatus = 'simulated' | 'development' | 'available'

/* How a visitor reaches an experiment. Leave `access` out until something real can be opened. */
export type ExperimentAccess =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'event'; event: string; label: string }

/* Bento footprint: feature = 1 column × 2 rows, wide = 2 columns × 1 row, tile = 1 × 1. */
export type ExperimentSize = 'feature' | 'wide' | 'tile'

export interface Experiment {
  id: string
  name: string
  summary: string
  status: ExperimentStatus
  size: ExperimentSize
  Visual: ComponentType
  access?: ExperimentAccess
}

export const statusLabels: Record<ExperimentStatus, string> = {
  simulated: 'Demo simulada',
  development: 'En desarrollo',
  available: 'Disponible',
}

/* To add an experiment: create its visual in ./visuals and append an entry here; the grid places it. */
export const experiments: Experiment[] = [
  {
    id: 'pirri',
    name: 'Pirri',
    summary: 'Asistente de inteligencia artificial.',
    // The chat opens and answers, but replies are still simulated (chatbot/chatService.ts).
    status: 'simulated',
    size: 'feature',
    Visual: PirriVisual,
    access: { kind: 'event', event: 'daovez:open-chat', label: 'Hablar con Pirri' },
  },
  {
    id: 'workflows',
    name: 'Workflows',
    summary: 'Automatización e integración de procesos.',
    status: 'development',
    size: 'tile',
    Visual: WorkflowsVisual,
    // When the demo exists: access: { kind: 'link', href: '/lab/workflows', label: 'Ejecutar demo' },
  },
  {
    id: 'vision',
    name: 'Vision',
    summary: 'Extracción de datos en documentos.',
    status: 'development',
    size: 'tile',
    Visual: VisionVisual,
  },
  {
    id: 'playground',
    name: 'Playground',
    summary: 'Programación creativa e interacción.',
    status: 'development',
    size: 'wide',
    Visual: PlaygroundVisual,
  },
]
