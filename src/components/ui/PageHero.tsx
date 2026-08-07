import Image from 'next/image'
import FadeIn from '@/components/ui/FadeIn'

interface PageHeroProps {
  eyebrow?: string
  title: string
  description?: string
  bgImage?: string   // path like '/hero-bg.webp' — falls back to default
  overlayOpacity?: number  // 0-100, default 70
  children?: React.ReactNode
}

export default function PageHero({
  eyebrow,
  title,
  description,
  bgImage = '/hero-bg.webp',
  overlayOpacity = 70,
  children,
}: PageHeroProps) {
  return (
    <section className="relative py-20 px-4 overflow-hidden">
      <Image
        src={bgImage}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
        priority
      />
      {/* Black transparent overlay — opacity driven by prop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(0,0,0,${overlayOpacity / 100})` }}
      />
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <FadeIn direction="up">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#FEF54B] mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">{title}</h1>
          <div className="h-1 w-14 bg-[#FEF54B] rounded-full mx-auto mb-5" />
          {description && (
            <p className="text-sm text-white/70 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
          {children}
        </FadeIn>
      </div>
    </section>
  )
}
