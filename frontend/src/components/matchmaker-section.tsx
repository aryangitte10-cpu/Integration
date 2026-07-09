'use client'

import { motion } from 'framer-motion'
import { Users, Handshake, Globe, Heart } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export function MatchmakerSection() {
  const { t } = useLanguage()
  const items = [
    {
      icon: Users,
      label: t('home.match.businesses'),
      description: t('home.match.businessesDesc'),
      gradient: 'from-blue-500/15 to-blue-600/5',
      ring: 'ring-blue-500/20',
      iconColor: 'text-blue-500',
    },
    {
      icon: Handshake,
      label: t('home.match.marketplace'),
      description: t('home.match.marketplaceDesc'),
      gradient: 'from-amber-500/15 to-amber-600/5',
      ring: 'ring-amber-500/20',
      iconColor: 'text-amber-600',
      isCenter: true,
    },
    {
      icon: Globe,
      label: t('home.match.providers'),
      description: t('home.match.providersDesc'),
      gradient: 'from-primary/15 to-accent/5',
      ring: 'ring-primary/20',
      iconColor: 'text-primary',
    },
  ]

  return (
    <section className="py-20 md:py-28 relative overflow-hidden bg-gradient-to-b from-background via-secondary/10 to-background">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container max-w-6xl mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Heart className="h-4 w-4 fill-primary" />
            <span>{t('home.match.badge')}</span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
            {t('home.match.titlePart1')} <span className="gradient-text">{t('home.match.titlePeople')}</span> {t('home.match.titleWith')}{' '}
            <span className="gradient-text">{t('home.match.titlePlanet')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('home.match.subtitle')}
          </p>
        </motion.div>

        {/* Matchmaker graphic */}
        <div className="relative">
          {/* Animated connection line */}
          <div className="hidden md:block absolute top-1/2 left-[18%] right-[18%] -translate-y-1/2 h-px overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-400/60 via-amber-400/60 to-primary/60"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left' }}
            />
          </div>

          {/* Animated dots traveling on the line */}
          <div className="hidden md:block absolute top-1/2 left-[18%] right-[18%] -translate-y-1/2">
            <motion.div
              className="absolute w-2 h-2 rounded-full bg-primary shadow-md shadow-primary/50"
              animate={{ left: ['0%', '100%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear', delay: 1 }}
            />
            <motion.div
              className="absolute w-2 h-2 rounded-full bg-amber-500 shadow-md shadow-amber-500/50"
              animate={{ left: ['100%', '0%'] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear', delay: 2 }}
            />
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 items-center">
            {items.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="relative"
              >
                <div className={`text-center ${item.isCenter ? 'md:-mt-8' : ''}`}>
                  {/* Icon circle */}
                  <motion.div
                    className={`relative mx-auto mb-6 w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br ${item.gradient} ring-2 ${item.ring} flex items-center justify-center shadow-xl`}
                    whileHover={{ scale: 1.08 }}
                    animate={item.isCenter ? { 
                      boxShadow: [
                        '0 0 30px rgba(251, 191, 36, 0.15)',
                        '0 0 50px rgba(251, 191, 36, 0.3)',
                      ]
                    } : {}}
                    transition={item.isCenter ? { duration: 2.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' } : { type: 'spring', stiffness: 300 }}
                  >
                    <div className="absolute inset-2 rounded-full border border-border/20" />
                    <item.icon className={`h-14 w-14 md:h-16 md:w-16 ${item.iconColor}`} strokeWidth={1.5} />
                    
                    {item.isCenter && (
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-amber-500/40"
                        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                      />
                    )}
                  </motion.div>

                  <h3 className="text-xl md:text-2xl font-display font-bold mb-2">{item.label}</h3>
                  <p className="text-sm text-muted-foreground max-w-[200px] mx-auto">{item.description}</p>
                </div>

                {index < 2 && (
                  <motion.div 
                    className="md:hidden absolute -bottom-4 left-1/2 -translate-x-1/2 text-muted-foreground/50"
                    animate={{ y: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom tagline */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <p className="text-lg md:text-xl font-medium text-foreground/80">
            {t('home.match.tagline1')}{' '}
            <span className="gradient-text font-bold">{t('home.match.taglineHighlight')}</span>{' '}
            {t('home.match.tagline2')}
          </p>
        </motion.div>
      </div>
    </section>
  )
}
