import type { ResponsiveImage, ShowcaseMockup } from '../pages/services/servicePages'

function srcSet(image: ResponsiveImage, format: string) {
  return image.widths.map(w => `${image.src}-${w}.${format} ${w}w`).join(', ')
}

/** <picture> con AVIF y WebP transparentes, dimensiones fijas (sin saltos de diseño) y prioridad opcional para el LCP. Siempre eager: está en el hero */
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
 * Portátil y smartphone como imágenes independientes con fondo transparente.
 * Hoy muestra un concepto demostrativo; para un caso real basta con cambiar las props.
 */
export default function DeviceMockup({ client, concept, desktop, mobile, result }: ShowcaseMockup) {
  return (
    <figure className={`device-mockup${mobile ? ' device-mockup--pair' : ''}`}>
      <div className="device-mockup-stage">
        <div className="device-mockup-pedestal" aria-hidden="true" />
        <ResponsivePicture className="device-mockup-laptop" image={desktop} sizes="(min-width: 1600px) 850px, (min-width: 1024px) 52vw, 94vw" priority />
      </div>
      {mobile && <ResponsivePicture className="device-mockup-phone" image={mobile} sizes="(min-width: 1024px) 140px, 18vw" />}
      <figcaption className="device-mockup-caption">
        {concept ? `${client} · concepto de diseño demostrativo` : client}
        {result && <> · <strong>{result}</strong></>}
      </figcaption>
    </figure>
  )
}
