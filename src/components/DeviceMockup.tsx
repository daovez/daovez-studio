import type { ResponsiveImage, ShowcaseMockup } from '../pages/services/servicePages'

/** GIF transparente de 1×1: evita descargar una imagen que no se muestra en ese tamaño */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function srcSet(image: ResponsiveImage, format: string) {
  return image.widths.map(w => `${image.src}-${w}.${format} ${w}w`).join(', ')
}

/** <picture> con AVIF y WebP, dimensiones fijas (sin saltos de diseño) y prioridad opcional para el LCP. Siempre eager: está en el hero */
function ResponsivePicture({ image, sizes, className, priority, hiddenMedia }: { image: ResponsiveImage; sizes: string; className?: string; priority?: boolean; hiddenMedia?: string }) {
  return (
    <picture className={className}>
      {hiddenMedia && <source media={hiddenMedia} srcSet={BLANK} />}
      <source type="image/avif" srcSet={srcSet(image, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(image, 'webp')} sizes={sizes} />
      <img
        src={`${image.src}-${image.widths[image.widths.length - 1]}.webp`}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="eager"
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  )
}

/**
 * Portátil y móvil con fondo transparente, apoyados sobre el suelo del hero.
 * Hoy muestra un concepto demostrativo; para un caso real basta con cambiar las props
 * (cliente, imagen de escritorio, imagen de móvil y un dato de resultado opcional).
 */
export default function DeviceMockup({ client, concept, desktop, mobile, result }: ShowcaseMockup) {
  /* El mockup ocupa como mucho 7/12 de 1280 px en escritorio y el 90 % del ancho en tablet */
  const sizes = '(min-width: 1280px) 680px, (min-width: 1024px) 50vw, 90vw'
  return (
    <figure className={`device-mockup${mobile ? ' device-mockup--split' : ''}`}>
      <div className="device-mockup-stage">
        {/* Con móvil, en pantallas pequeñas se muestra solo el teléfono y el portátil no se descarga */}
        <ResponsivePicture className="device-mockup-desktop" image={desktop} sizes={sizes} priority hiddenMedia={mobile ? '(max-width: 767px)' : undefined} />
        {mobile && (
          <div className="device-mockup-phone">
            <ResponsivePicture className="device-mockup-phone-screen" image={mobile} sizes="(min-width: 768px) 120px, 240px" />
          </div>
        )}
      </div>
      <figcaption className="device-mockup-caption">
        {concept ? `${client} · concepto de diseño demostrativo` : client}
        {result && <> · <strong>{result}</strong></>}
      </figcaption>
    </figure>
  )
}
