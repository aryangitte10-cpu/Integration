'use client'

import { motion } from 'framer-motion'
import { Search, CalendarCheck, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export function HowItWorks() {
  const { t } = useLanguage()
  const steps = [
    { number: '01', icon: Search, title: t('hiwHome.s1.title'), description: t('hiwHome.s1.desc'), features: [t('hiwHome.s1.f1'), t('hiwHome.s1.f2'), t('hiwHome.s1.f3')], color: 'from-primary to-primary/70' },
    { number: '02', icon: CalendarCheck, title: t('hiwHome.s2.title'), description: t('hiwHome.s2.desc'), features: [t('hiwHome.s2.f1'), t('hiwHome.s2.f2'), t('hiwHome.s2.f3')], color: 'from-accent to-accent/70' },
    { number: '03', icon: Sparkles, title: t('hiwHome.s3.title'), description: t('hiwHome.s3.desc'), features: [t('hiwHome.s3.f1'), t('hiwHome.s3.f2'), t('hiwHome.s3.f3')], color: 'from-primary to-accent' },
  ]
  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-secondary/30">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,hsl(var(--border)/0.3)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.3)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>
      
      <div className="container max-w-6xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            {t('hiwHome.badge')}
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
            {t('hiwHome.titlePart1')} <span className="gradient-text">{t('hiwHome.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('hiwHome.subtitle')}
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              className="relative"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-px bg-gradient-to-r from-border via-primary/30 to-transparent z-0" />
              )}
              
              <div className="relative bg-card rounded-3xl p-8 border border-border/40 shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-2 group">
                {/* Step Number */}
                <div className="absolute -top-4 -left-2 text-7xl font-display font-black text-primary/10 select-none">
                  {step.number}
                </div>
                
                {/* Icon */}
                <motion.div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 6 }}
                >
                  <step.icon className="h-8 w-8 text-primary-foreground" />
                </motion.div>

                {/* Content */}
                <h3 className="text-2xl font-display font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground mb-5 leading-relaxed">{step.description}</p>

                {/* Features */}
                <ul className="space-y-2">
                  {step.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <p className="text-muted-foreground mb-4">{t('hiwHome.ready')}</p>
          <motion.a
            href="/events"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
            whileHover={{ scale: 1.02 }}
          >
            {t('hiwHome.browseEvents')}
            <ArrowRight className="h-5 w-5" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  )
}