'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Award, Sparkles, ArrowRight } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getAllCoaches } from '@/lib/api'
import type { Coach } from '@/types/coach'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'

export function FeaturedOrganizers() {
  const { t } = useLanguage()
  const [organizers, setOrganizers] = useState<Coach[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrganizers = async () => {
      try {
        const response = await getAllCoaches()
        if (response.success) {
          // Get first 4 organizers as "featured"
          setOrganizers(response.data.slice(0, 4))
        }
      } catch (error) {
        console.error('Error fetching organizers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrganizers()
  }, [])

  if (loading) {
    return (
      <section className="py-20 bg-secondary/30">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-[200px] rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (organizers.length === 0) return null

  return (
    <section className="py-16 md:py-20 relative overflow-hidden bg-gradient-to-b from-secondary/30 to-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-[120px]" />
      </div>
      
      <div className="container max-w-7xl mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-4">
              <Award className="h-4 w-4" />
              <span>{t('featuredOrganizers.badge')}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold">
              {t('featuredOrganizers.titlePart1')} <span className="gradient-text">{t('featuredOrganizers.titleHighlight')}</span>
            </h2>
          </div>
          <Link href="/coaches">
            <Button variant="ghost" className="group">
              {t('featuredOrganizers.viewAll')}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        {/* Organizers Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {organizers.map((organizer, index) => (
            <motion.div
              key={organizer.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link href={`/coaches/${organizer.id}`} className="block group">
                <div className="relative p-6 rounded-2xl bg-card border border-border/40 text-center hover:border-primary/30 hover:shadow-card-hover transition-all duration-500 hover:-translate-y-1">
                  {/* Avatar */}
                  <div className="relative mx-auto mb-4">
                    <Avatar className="h-20 w-20 mx-auto ring-4 ring-background shadow-xl group-hover:ring-primary/20 transition-all">
                      <AvatarImage src={organizer.profileImage || undefined} alt={organizer.name} />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-2xl font-display font-bold">
                        {organizer.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {/* Verified Badge */}
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg ring-2 ring-background">
                      <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
                    </div>
                  </div>

                  {/* Info */}
                  <h3 className="font-display font-semibold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
                    {organizer.name}
                  </h3>
                  {organizer.profile?.tagline && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {organizer.profile.tagline}
                    </p>
                  )}

                  {/* Expertise Tags */}
                  {organizer.profile?.areasOfExpertise?.length > 0 && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1">
                      {organizer.profile.areasOfExpertise.slice(0, 2).map((exp, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-full bg-secondary text-2xs font-medium text-muted-foreground"
                        >
                          {exp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}