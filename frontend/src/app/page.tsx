'use client'

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Users, Award, Sparkles, Leaf, Globe, TrendingUp, CheckCircle2, ArrowRight } from "lucide-react"
import { CountUp } from "@/components/count-up"
import { useStatistics } from "@/hooks/useStatistics"
import { FeaturedEvents } from "@/components/featured-events"
import { NewsletterSection } from "@/components/newsletter-section"
import { CategoryCards } from "@/components/category-cards"
import { MatchmakerSection } from "@/components/matchmaker-section"
import { MarqueeStrip } from "@/components/marquee-strip"
import { HeroParticles } from "@/components/hero-particles"
import Image from "next/image"
import heroBg from "@/assets/hero-bg-blur.jpg"
import heroCircle1 from "@/assets/hero-circle-1.jpg"
import heroCircle2 from "@/assets/hero-circle-2.jpg"
import heroCircle3 from "@/assets/hero-circle-3.jpg"
import heroCircle4 from "@/assets/hero-circle-4.jpg"
import heroCircle5 from "@/assets/hero-circle-5.jpg"
import { CalendarDays } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

const featuresConfig = [
  { icon: Calendar, titleKey: 'home.features.discover', descKey: 'home.features.discoverDesc', stat: 'activeEvents', statLabelKey: 'home.features.discoverStat' },
  { icon: Users, titleKey: 'home.features.experts', descKey: 'home.features.expertsDesc', stat: 'totalCoaches', statLabelKey: 'home.features.expertsStat' },
  { icon: Award, titleKey: 'home.features.progress', descKey: 'home.features.progressDesc', stat: 'totalRegistrations', statLabelKey: 'home.features.progressStat' },
]

const benefitKeys = [
  'home.benefits.b1',
  'home.benefits.b2',
  'home.benefits.b3',
  'home.benefits.b4',
  'home.benefits.b5',
  'home.benefits.b6',
]

const heroCircles = [
  { src: heroCircle1, alt: "Tree planting", size: "w-32 h-32 md:w-44 md:h-44 lg:w-48 lg:h-48", position: "top-[12%] left-[3%] md:left-[6%] lg:left-[8%]" },
  { src: heroCircle2, alt: "Solar panels", size: "w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40", position: "top-[6%] right-[3%] md:right-[8%] lg:right-[10%]" },
  { src: heroCircle3, alt: "Virtual meeting", size: "w-36 h-36 md:w-44 md:h-44 lg:w-52 lg:h-52", position: "bottom-[8%] left-[1%] md:left-[3%] lg:left-[5%]" },
  { src: heroCircle4, alt: "Forest hiking", size: "w-32 h-32 md:w-40 md:h-40 lg:w-44 lg:h-44", position: "bottom-[6%] right-[1%] md:right-[5%] lg:right-[7%]" },
  { src: heroCircle5, alt: "Forest canopy", size: "w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28", position: "top-[48%] right-[12%] md:right-[16%] lg:right-[18%]" },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.2 }
  }
}

const wordVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
  visible: { 
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  }
}

export default function Home() {
  const { activeEvents, totalCoaches, totalRegistrations, loading } = useStatistics()
  const stats = { activeEvents, totalCoaches, totalRegistrations }
  const { t } = useLanguage()
  const headlineWords = t('home.hero.headline').split(' ')

  return (
    <div className="flex flex-col min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden">
        {/* Blurred green background */}
        <div className="absolute inset-0">
          <Image src={heroBg} alt="" fill className="object-cover" priority quality={90} />
          <div className="absolute inset-0 bg-white/25" />
        </div>

        {/* Particle layer */}
        <HeroParticles />

        {/* Floating circular images */}
        <div className="hidden sm:block">
          {heroCircles.map((circle, index) => (
            <motion.div
              key={index}
              className={`absolute ${circle.position} ${circle.size} rounded-full overflow-hidden border-4 border-white/80 shadow-2xl z-10`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 + index * 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                className="w-full h-full"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4 + index, repeat: Infinity, ease: "easeInOut", delay: index * 0.5 }}
              >
                <Image src={circle.src} alt={circle.alt} fill className="object-cover" />
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Hero content */}
        <div className="container max-w-4xl mx-auto px-4 text-center relative z-20 py-24 md:py-32">
          {/* Logo mark */}
          <motion.div
            className="flex items-center justify-center gap-2.5 mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <CalendarDays className="h-5 w-5 text-primary-foreground" />
            </motion.div>
            <span className="font-display font-bold text-xl text-primary">
              Impactboard
            </span>
          </motion.div>

          {/* Main headline — staggered word reveal */}
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 tracking-tight leading-[1.15]"
            style={{ color: 'hsl(210, 15%, 15%)' }}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {headlineWords.map((word, i) => (
              <motion.span key={i} variants={wordVariants} className="inline-block mr-[0.3em]">
                {word}
              </motion.span>
            ))}
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="text-lg sm:text-xl md:text-2xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
            style={{ color: 'hsl(210, 10%, 35%)' }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.8 }}
          >
            {t('home.hero.subheading')}
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.0 }}
          >
            <Link href="/events">
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.98 }}>
                <Button size="xl" className="rounded-full px-10 py-4 text-base shadow-xl shadow-primary/25 font-semibold group">
                  {t('home.hero.exploreCta')}
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            </Link>
            <Link href="/coaches">
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.98 }}>
                <Button size="xl" variant="outline" className="rounded-full px-10 py-4 text-base bg-white/90 backdrop-blur-sm border-border hover:bg-white font-semibold">
                  {t('home.hero.browseCta')}
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            className="mt-16 flex flex-col items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{t('home.hero.scroll')}</span>
            <motion.div
              className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex justify-center pt-2"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-primary"
                animate={{ y: [0, 16, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Trust Strip */}
      <MarqueeStrip />

      {/* Matchmaker Section */}
      <MatchmakerSection />

      {/* Featured Events Section */}
      <FeaturedEvents />

      {/* Category Cards */}
      <CategoryCards />

      {/* Features Section */}
      <section className="py-24 md:py-32 relative bg-gradient-to-b from-background via-secondary/20 to-background">
        <div className="container max-w-6xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              {t('home.features.badge')}
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
              {t('home.features.titlePart1')} <span className="gradient-text">{t('home.features.titleHighlight')}</span>?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('home.features.subtitle')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {featuresConfig.map((feature, index) => (
              <motion.div
                key={feature.titleKey}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
              >
                <Card className="h-full group card-glow border-2 border-transparent hover:border-primary/20 bg-gradient-to-br from-card to-secondary/30 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-accent/0 group-hover:from-primary/[0.03] group-hover:to-accent/[0.03] transition-all duration-700" />
                  <CardHeader className="pb-4 relative z-10">
                    <motion.div
                      className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                      whileHover={{ rotate: 6 }}
                    >
                      <feature.icon className="h-7 w-7 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl font-display">{t(feature.titleKey)}</CardTitle>
                    <CardDescription className="text-base">{t(feature.descKey)}</CardDescription>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="pt-4 border-t border-border/50">
                      <div className="text-4xl font-display font-bold gradient-text mb-1">
                        {loading ? (
                          <span className="animate-pulse">—</span>
                        ) : (
                          <CountUp end={stats[feature.stat as keyof typeof stats]} suffix="+" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{t(feature.statLabelKey)}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial pointer-events-none" />
        
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                {t('home.benefits.badge')}
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                {t('home.benefits.titlePart1')}
                <br />
                <span className="gradient-text">{t('home.benefits.titleHighlight')}</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                {t('home.benefits.subtitle')}
              </p>
              
              <div className="grid sm:grid-cols-2 gap-3">
                {benefitKeys.map((benefitKey, index) => (
                  <motion.div
                    key={benefitKey}
                    className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-colors duration-300"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium">{t(benefitKey)}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 border-2 border-dashed border-primary/20 rounded-full animate-[spin_40s_linear_infinite]" />
                <div className="absolute inset-8 border-2 border-dashed border-accent/20 rounded-full animate-[spin_30s_linear_infinite_reverse]" />
                <div className="absolute inset-16 border-2 border-dashed border-primary/20 rounded-full animate-[spin_20s_linear_infinite]" />
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl shadow-primary/30"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Leaf className="h-16 w-16 text-primary-foreground" />
                  </motion.div>
                </div>

                {[
                  { icon: Globe, position: "top-0 left-1/2 -translate-x-1/2 -translate-y-4" },
                  { icon: TrendingUp, position: "top-1/2 right-0 translate-x-4 -translate-y-1/2" },
                  { icon: Users, position: "bottom-0 left-1/2 -translate-x-1/2 translate-y-4" },
                  { icon: Calendar, position: "top-1/2 left-0 -translate-x-4 -translate-y-1/2" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className={`absolute ${item.position}`}
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-card border shadow-lg flex items-center justify-center">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5" />
        
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              'radial-gradient(circle at 20% 50%, hsl(var(--primary) / 0.2) 0%, transparent 50%)',
              'radial-gradient(circle at 80% 50%, hsl(var(--accent) / 0.2) 0%, transparent 50%)',
              'radial-gradient(circle at 50% 80%, hsl(var(--primary) / 0.2) 0%, transparent 50%)',
              'radial-gradient(circle at 20% 50%, hsl(var(--primary) / 0.2) 0%, transparent 50%)',
            ],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />

        <div className="container max-w-4xl mx-auto px-4 relative z-10">
          <motion.div
            className="relative rounded-4xl border border-border/40 bg-card/80 backdrop-blur-sm p-12 md:p-16 overflow-hidden"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            {/* Animated gradient border accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] animate-[border-dance_3s_ease_infinite]" />
            
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, type: "spring" }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center mx-auto mb-6"
              >
                <Sparkles className="h-8 w-8 text-primary" />
              </motion.div>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
                {t('home.cta.titlePart1')} <span className="gradient-text">{t('home.cta.titleHighlight')}</span>?
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                {t('home.cta.subtitle')}
              </p>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link href="/signup">
                  <Button size="xl" className="group shadow-2xl shadow-primary/30">
                    {t('home.cta.button')}
                    <Sparkles className="ml-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                  </Button>
                </Link>
              </motion.div>
              <p className="text-sm text-muted-foreground mt-6">
                {t('home.cta.note')}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Newsletter Section */}
      <NewsletterSection />
    </div>
  )
}
