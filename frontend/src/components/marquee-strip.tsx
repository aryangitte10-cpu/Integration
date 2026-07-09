'use client'

import { motion } from 'framer-motion'
import { Leaf, TreePine, Globe, Sparkles, Heart, Zap } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const itemsConfig = [
  { icon: Leaf, key: 'marquee.carbon' },
  { icon: TreePine, key: 'marquee.forest' },
  { icon: Globe, key: 'marquee.global' },
  { icon: Sparkles, key: 'marquee.vetted' },
  { icon: Heart, key: 'marquee.people' },
  { icon: Zap, key: 'marquee.instant' },
  { icon: Leaf, key: 'marquee.esg' },
  { icon: TreePine, key: 'marquee.offsites' },
  { icon: Globe, key: 'marquee.coaches' },
  { icon: Sparkles, key: 'marquee.wellbeing' },
  { icon: Heart, key: 'marquee.purpose' },
  { icon: Zap, key: 'marquee.outcomes' },
]

function MarqueeRow({ reverse = false }: { reverse?: boolean }) {
  const { t } = useLanguage()
  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <motion.div
        className="flex gap-6 shrink-0"
        animate={{ x: reverse ? ['0%', '-50%'] : ['-50%', '0%'] }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {[...itemsConfig, ...itemsConfig].map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-card border border-border/40 shadow-sm whitespace-nowrap select-none"
          >
            <item.icon className="h-4 w-4 text-primary flex-shrink-0" />
            <span className="text-sm font-medium text-foreground/80">{t(item.key)}</span>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export function MarqueeStrip() {
  return (
    <section className="py-10 md:py-14 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 via-background to-secondary/30" />
      <div className="relative z-10 space-y-4">
        <MarqueeRow />
        <MarqueeRow reverse />
      </div>
    </section>
  )
}
