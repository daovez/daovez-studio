/* Recursos visuales del hero del home.
   Para activar el vídeo, copia en public/videos/home/ la versión licenciada optimizada
   (pantera.webm, pantera.mp4 y su fotograma pantera-poster.webp) y sustituye `null` por:
   { webm: '/videos/home/pantera.webm', mp4: '/videos/home/pantera.mp4', poster: '/videos/home/pantera-poster.webp' } */
/* `position` es el encuadre (object-position): con la pantera de cuerpo entero, '50% 100%' la apoya en el suelo del hero */
export type HeroVideo = { webm: string; mp4: string; poster: string; position?: string }
export const HERO_PANTHER_VIDEO: HeroVideo | null = null

/* Imagen estática (debe ser la pantera de cuerpo entero con las patas en el borde inferior): se usa mientras no haya vídeo, con movimiento reducido y con ahorro de datos */
export const HERO_PANTHER_STILL = {
  src: '/images/home/pantera-capa-720.webp',
  srcSet: '/images/home/pantera-capa-480.webp 480w, /images/home/pantera-capa-720.webp 720w',
  width: 720,
  height: 1280,
  // Imagen provisional (retrato): se encuadra la cabeza. Con la imagen de cuerpo entero, usar '50% 100%'
  position: '50% 22%',
}

/* Desplazamiento máximo con el cursor, en píxeles: la pantera y, en sentido contrario, su luz lateral */
export const PARALLAX_DEPTH = { panther: 12, light: 6 }
