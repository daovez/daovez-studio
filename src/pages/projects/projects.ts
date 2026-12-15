/*
 * Proyectos que se muestran en /proyectos.
 * Cada imagen se sirve como <image>-800 y <image>-1600 en AVIF y WebP (capturas cuadradas de la web).
 * Para añadir uno: guarda las capturas en public/images/proyectos/ y añade una entrada aquí.
 */
export interface Project {
  /** Dominio que se muestra como nombre */
  name: string
  url: string
  /** Tipo de proyecto (texto pequeño sobre el nombre) */
  type: string
  description: string
  /** Ruta base de la captura, sin anchura ni extensión */
  image: string
}

export const PROJECTS: Project[] = [
  {
    name: 'daovez.dev',
    url: 'https://daovez.dev',
    type: 'Portfolio personal',
    description: 'Software, automatización e inteligencia artificial.',
    image: '/images/proyectos/daovez-dev',
  },
  {
    name: 'daovez.com',
    url: 'https://www.daovez.com',
    type: 'Plataforma de aprendizaje',
    description: 'DAOVEZ Academy: apuntes, recursos y lab de programación.',
    image: '/images/proyectos/daovez-com',
  },
  {
    name: 'daovezstudio.com',
    url: 'https://www.daovezstudio.com',
    type: 'Web corporativa',
    description: 'Software, webs de alto rendimiento y automatización con IA.',
    image: '/images/proyectos/daovez-studio',
  },
]
