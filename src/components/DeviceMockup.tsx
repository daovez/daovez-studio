import type { ResponsiveImage, ShowcaseMockup } from '../pages/services/servicePages'

function srcSet(image: ResponsiveImage, format: string) {
  return image.widths.map(w => `${image.src}-${w}.${format} ${w}w`).join(', ')
}

/** <picture> con AVIF y WebP, dimensiones fijas (sin saltos de diseño) y prioridad opcional para el LCP. Siempre eager: está en el hero */
function ResponsivePicture({ image, sizes, className, priority }: { image: ResponsiveImage; sizes: string; className?: string; priority?: boolean }) {
  return (
    <picture className={className}>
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
  /* La columna visual ocupa el 58 % en escritorio y todo el ancho al apilarse */
  const sizes = '(min-width: 900px) 58vw, 100vw'
  return (
    <figure className={`device-mockup${mobile ? ' device-mockup--split' : ''}`}>
      <div className="device-mockup-stage">
        <ResponsivePicture className="device-mockup-desktop" image={desktop} sizes={sizes} priority />
        {mobile && (
          <div className="device-mockup-phone">
            <ResponsivePicture className="device-mockup-phone-screen" image={mobile} sizes="(min-width: 900px) 11vw, 20vw" />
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
