/*
 * Contenido de las páginas de servicio. Cada una busca sus archivos de vídeo en:
 *   public/videos/<slug>/hero.webm        VP9 o AV1, 1920×1080, 10–20 s en bucle, sin audio, ≈ 2–4 MB
 *   public/videos/<slug>/hero.mp4         H.264, mismas características (alternativa para Safari)
 *   public/images/<slug>/hero-poster.webp primer fotograma o imagen equivalente, 1920 px, ≈ 150–250 KB
 * Mientras no existan, se muestra el fondo animado de la marca.
 */
export interface ServicePageContent {
  slug: string
  documentTitle: string
  title: string
  description: string
  cta: string
  pillars: string[]
  pillarsLabel: string
  /** Hero en dos columnas con imagen de producto en lugar de vídeo de fondo */
  showcase?: ServiceShowcase
}

/** Imagen responsive: se sirven <src>-<ancho>.avif y <src>-<ancho>.webp */
export interface ResponsiveImage {
  /** Ruta base sin anchura ni extensión */
  src: string
  /** Anchuras disponibles en píxeles, de menor a mayor */
  widths: number[]
  width: number
  height: number
  alt: string
}

/** Mockup del hero: concepto demostrativo o caso real de cliente. */
export interface ShowcaseMockup {
  /** Nombre del cliente o del concepto */
  client: string
  /** true mientras sea un diseño demostrativo y no un proyecto real */
  concept?: boolean
  /** Portátil con fondo transparente, recortado al dispositivo */
  desktop: ResponsiveImage
  /** Smartphone con fondo transparente, recortado al dispositivo: se coloca a la derecha del portátil, alineado por la base */
  mobile?: ResponsiveImage
  /** Dato de resultado opcional, p. ej. "+40 % reservas" */
  result?: string
}

/** Prueba concreta: el valor se destaca en blanco y la etiqueta va en gris */
export interface ServiceProof {
  value: string
  label: string
  /** Explicación breve que aparece al pasar el ratón, con el foco o al tocar */
  descripcion: string
}

export interface ServiceShowcase {
  eyebrow: string
  secondaryCta: { label: string, href: string }
  proofs: ServiceProof[]
  mockup: ShowcaseMockup
  /** Muestra la franja «Trabajamos con» y los logos de tecnologías bajo el hero */
  showTechnologies?: boolean
}

/* ───── Desarrollo web: textos y características editables ───── */

/** Características técnicas (sin cifras sin verificar). descripcion aparece al pasar el ratón, con el foco o al tocar */
export const DESARROLLO_WEB_PROOFS: ServiceProof[] = [
  {
    value: 'Velocidad',
    label: 'Core Web Vitals',
    descripcion: 'Optimizamos las Core Web Vitals, las métricas con las que Google mide la velocidad de carga, la respuesta y la estabilidad visual de una web.',
  },
  {
    value: 'Responsive',
    label: 'Móvil y escritorio',
    descripcion: 'La web se adapta a móvil, tablet y escritorio, con la misma calidad en todos los tamaños.',
  },
  {
    value: 'SEO técnico',
    label: 'Optimización',
    descripcion: 'Dejamos la web preparada para que Google la encuentre y la entienda: estructura, velocidad, metadatos y sitemap.',
  },
  {
    value: 'Seguridad',
    label: 'HTTPS',
    descripcion: 'Conexión cifrada con HTTPS y buenas prácticas de seguridad en formularios, dependencias y servidor.',
  },
]

/** Para mostrar un caso real: cambia client, quita concept, sustituye las imágenes y añade result si lo tienes */
export const DESARROLLO_WEB_MOCKUP: ShowcaseMockup = {
  client: 'Nirva',
  concept: true,
  desktop: {
    src: '/images/desarrollo-web/hero-portatil',
    widths: [720, 1304],
    width: 1304,
    height: 788,
    alt: 'Web del concepto Nirva abierta en la pantalla de un portátil negro',
  },
}

export const servicePages: Record<string, ServicePageContent> = {
  '/desarrollo-web': {
    slug: 'desarrollo-web',
    documentTitle: 'Desarrollo web',
    title: 'Webs de alto\nrendimiento.',
    description: 'Diseñamos webs, tiendas online y aplicaciones a medida, optimizadas para ofrecer velocidad, seguridad y una experiencia de usuario excepcional.',
    cta: 'Hablemos de tu proyecto',
    pillars: ['Diseño a medida', 'Rendimiento', 'Seguridad', 'SEO'],
    pillarsLabel: 'Claves de nuestro desarrollo web',
    showcase: {
      eyebrow: 'Desarrollo web',
      secondaryCta: { label: 'Ver proyectos', href: '/proyectos' },
      proofs: DESARROLLO_WEB_PROOFS,
      mockup: DESARROLLO_WEB_MOCKUP,
      showTechnologies: true,
    },
  },
  '/automatizacion': {
    slug: 'automatizacion',
    documentTitle: 'Automatización',
    title: 'Procesos que trabajan solos.',
    description: 'Automatizamos tareas repetitivas y conectamos tus herramientas para que tu equipo se centre en lo que importa.',
    cta: 'Automaticemos tu negocio',
    pillars: ['Flujos de trabajo', 'Integraciones', 'Datos', 'Ahorro de tiempo'],
    pillarsLabel: 'Claves de nuestra automatización',
  },
  '/inteligencia-artificial': {
    slug: 'inteligencia-artificial',
    documentTitle: 'Inteligencia artificial',
    title: 'Inteligencia artificial\naplicada a tu negocio.',
    description: 'Integramos asistentes, agentes y modelos inteligentes capaces de comprender información, consultar datos empresariales y generar respuestas útiles con contexto.',
    cta: 'Hablemos de IA',
    pillars: ['Asistentes IA', 'Agentes inteligentes', 'RAG', 'Análisis de datos', 'Privacidad'],
    pillarsLabel: 'Claves de nuestra inteligencia artificial',
  },
  '/software': {
    slug: 'software',
    documentTitle: 'Software empresarial',
    title: 'Software a medida para tu empresa.',
    description: 'Desarrollamos ERP, CRM y herramientas internas que se adaptan a cómo trabajas, no al revés.',
    cta: 'Cuéntanos qué necesitas',
    pillars: ['ERP', 'CRM', 'Integraciones', 'Escalabilidad'],
    pillarsLabel: 'Claves de nuestro software empresarial',
  },
  '/lab': {
    slug: 'lab',
    documentTitle: 'Lab',
    title: 'Donde probamos el futuro.',
    description: 'Experimentamos con nuevas tecnologías, prototipos e IA para llevar a tus proyectos solo lo que funciona.',
    cta: 'Proponer un experimento',
    pillars: ['Prototipos', 'IA generativa', 'Open source', 'I+D'],
    pillarsLabel: 'Áreas del lab',
  },
}
