'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Handshake, Waves, TreePine, PawPrint, UsersRound } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const categoriesConfig = [
  {
    id: 'SEMINAR',
    icon: BookOpen,
    titleKey: 'home.cat.seminars',
    descKey: 'home.cat.seminarsDesc',
    color: 'from-blue-500/20 to-blue-600/10',
    borderColor: 'hover:border-blue-500/40',
    iconColor: 'text-blue-500',
    count: '120+',
  },
  {
    id: 'NETWORKING',
    icon: Handshake,
    titleKey: 'home.cat.networking',
    descKey: 'home.cat.networkingDesc',
    color: 'from-purple-500/20 to-purple-600/10',
    borderColor: 'hover:border-purple-500/40',
    iconColor: 'text-purple-500',
    count: '85+',
  },
  {
    id: 'BEACH_CLEANUP',
    icon: Waves,
    titleKey: 'home.cat.beach',
    descKey: 'home.cat.beachDesc',
    color: 'from-cyan-500/20 to-cyan-600/10',
    borderColor: 'hover:border-cyan-500/40',
    iconColor: 'text-cyan-500',
    count: '60+',
  },
  {
    id: 'REFORESTATION',
    icon: TreePine,
    titleKey: 'home.cat.reforestation',
    descKey: 'home.cat.reforestationDesc',
    color: 'from-green-500/20 to-green-600/10',
    borderColor: 'hover:border-green-500/40',
    iconColor: 'text-green-500',
    count: '95+',
  },
  {
    id: 'WILDLIFE_CONSERVATION',
    icon: PawPrint,
    titleKey: 'home.cat.wildlife',
    descKey: 'home.cat.wildlifeDesc',
    color: 'from-amber-500/20 to-amber-600/10',
    borderColor: 'hover:border-amber-500/40',
    iconColor: 'text-amber-500',
    count: '45+',
  },
  {
    id: 'TEAM_BUILDING',
    icon: UsersRound,
    titleKey: 'home.cat.team',
    descKey: 'home.cat.teamDesc',
    color: 'from-rose-500/20 to-rose-600/10',
    borderColor: 'hover:border-rose-500/40',
    iconColor: 'text-rose-500',
    count: '75+',
  },
]

export function CategoryCards() {
  const { t } = useLanguage()
  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-gradient-to-b from-background to-secondary/20">
      <div className="container max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            {t('home.cat.titlePart1')} <span className="gradient-text">{t('home.cat.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('home.cat.subtitle')}
          </p>
        </motion.div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {categoriesConfig.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link 
                href={`/events?category=${category.id}`}
                className="block group"
              >
                <div className={`relative h-full p-6 md:p-8 rounded-2xl md:rounded-3xl bg-card border border-border/40 ${category.borderColor} transition-all duration-500 hover:shadow-card-hover hover:-translate-y-1 overflow-hidden`}>
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  {/* Content */}
                  <div className="relative z-10">
                    {/* Icon & Count */}
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center`}>
                        <category.icon className={`h-6 w-6 md:h-7 md:w-7 ${category.iconColor}`} strokeWidth={1.8} />
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-secondary text-xs font-semibold text-muted-foreground">
                        {category.count}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg md:text-xl font-display font-bold mb-2 group-hover:text-primary transition-colors">
                      {t(category.titleKey)}
                    </h3>

                    {/* Description - Hidden on mobile */}
                    <p className="hidden md:block text-sm text-muted-foreground mb-4 line-clamp-2">
                      {t(category.descKey)}
                    </p>

                    {/* Arrow */}
                    <div className="flex items-center gap-1.5 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      {t('home.cat.explore')}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}