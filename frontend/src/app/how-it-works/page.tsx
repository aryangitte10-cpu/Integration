'use client'

import { motion } from 'framer-motion'
import { Search, Calendar, Users, Award, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"

export default function HowItWorksPage() {
  const { t } = useLanguage()
  const steps = [
    { step: 1, key: 's1', icon: Search, color: "from-blue-500 to-cyan-500" },
    { step: 2, key: 's2', icon: Calendar, color: "from-purple-500 to-pink-500" },
    { step: 3, key: 's3', icon: Users, color: "from-amber-500 to-orange-500" },
    { step: 4, key: 's4', icon: Award, color: "from-green-500 to-emerald-500" },
  ]
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b bg-gradient-hero py-16 md:py-24">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]"
            animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-[80px]"
            animate={{ x: [0, -20, 0], y: [0, -30, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="container max-w-4xl mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Sparkles className="h-4 w-4" />
              <span>{t('hiw.badge')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
              {t('hiw.titlePart1')} <span className="gradient-text">{t('hiw.titleHighlight')}</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('hiw.subtitle')}
            </p>
          </motion.div>
        </div>
      </header>

      {/* Steps Section */}
      <main className="container max-w-6xl mx-auto px-4 py-16 md:py-24">
        <div className="space-y-16 md:space-y-24">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              className={`flex flex-col ${index % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-8 lg:gap-16`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {/* Visual */}
              <div className="flex-1 w-full">
                <div className="relative">
                  {/* Background decoration */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-10 rounded-3xl blur-2xl`} />
                  
                  <div className="relative bg-card border border-border/50 rounded-3xl p-8 md:p-12">
                    {/* Step number */}
                    <div className={`absolute -top-4 -left-4 w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
                      {step.step}
                    </div>
                    
                    {/* Icon */}
                    <div className="flex items-center justify-center mb-6">
                      <motion.div
                        className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-2xl`}
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <step.icon className="h-12 w-12 text-white" />
                      </motion.div>
                    </div>

                    {/* Features list */}
                    <div className="space-y-3">
                      {[t(`hiw.${step.key}.f1`), t(`hiw.${step.key}.f2`), t(`hiw.${step.key}.f3`)].map((feature, i) => (
                        <motion.div
                          key={i}
                          className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50"
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.2 + i * 0.1 }}
                        >
                          <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                          <span className="text-sm font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 text-center lg:text-left">
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">{t('hiw.step')} {step.step}</span>
                <h2 className="text-3xl md:text-4xl font-display font-bold mt-2 mb-4">
                  {t(`hiw.${step.key}.title`)}
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {t(`hiw.${step.key}.desc`)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          className="mt-24 text-center p-8 md:p-16 rounded-3xl bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border border-border/50"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            {t('hiw.ctaTitle')}
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t('hiw.ctaDesc')}
          </p>
          <Link href="/events">
            <Button size="xl" className="group shadow-xl shadow-primary/25">
              {t('hiw.ctaBtn')}
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>
      </main>
    </div>
  )
}
