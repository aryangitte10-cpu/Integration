'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Users, ArrowRight, Sparkles, Clock, BookOpen, Handshake, UsersRound, Waves, TreePine, PawPrint, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { searchClient, indexName, EventData } from '@/lib/algolia'
import { useLanguage } from '@/contexts/LanguageContext'

const eventTypeLabels: Record<string, { label: string; Icon: LucideIcon }> = {
  'SEMINAR': { label: 'Seminar', Icon: BookOpen },
  'NETWORKING': { label: 'Networking', Icon: Handshake },
  'TEAM_BUILDING': { label: 'Team Building', Icon: UsersRound },
  'BEACH_CLEANUP': { label: 'Beach Cleanup', Icon: Waves },
  'REFORESTATION': { label: 'Reforestation', Icon: TreePine },
  'WILDLIFE_CONSERVATION': { label: 'Wildlife', Icon: PawPrint },
}

export function FeaturedEvents() {
  const { t } = useLanguage()
  const [events, setEvents] = useState<EventData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        const searchResults = await searchClient.search([
          {
            indexName,
            params: {
              query: '',
              hitsPerPage: 3,
            },
          },
        ])

        if (searchResults?.results?.[0]) {
          const hitResults = searchResults.results[0] as any
          setEvents(hitResults.hits as EventData[])
        }
      } catch (error) {
        console.error('Error fetching featured events:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedEvents()
  }, [])

  if (loading) {
    return (
      <section className="py-24 md:py-32 bg-gradient-subtle">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-[400px] rounded-3xl" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (events.length === 0) return null

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
      
      <div className="container max-w-7xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <div className="badge-premium mb-4">
              <Sparkles className="h-4 w-4" />
              <span>{t('home.featured.badge')}</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-3">
              {t('home.featured.titlePart1')} <span className="gradient-text">{t('home.featured.titleHighlight')}</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-lg">
              {t('home.featured.subtitle')}
            </p>
          </div>
          <Link href="/events">
            <Button variant="outline" size="lg" className="group">
              {t('home.featured.viewAll')}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        {/* Featured Events Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link href={`/events/${event.id}`} className="block group h-full">
                <article className="relative h-full bg-card rounded-3xl overflow-hidden border border-border/40 shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-2">
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={event.coverImage || '/placeholder.svg'}
                      alt={event.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    
                    {/* Event Type Badge */}
                    {event.eventTypes?.[0] && (
                      <div className="absolute top-4 left-4">
                      <Badge className="bg-background/90 backdrop-blur-sm text-foreground border-0 shadow-lg">
                          {(() => {
                            const typeInfo = eventTypeLabels[event.eventTypes[0]]
                            return typeInfo ? <><typeInfo.Icon className="h-3.5 w-3.5 mr-1.5 inline" />{typeInfo.label}</> : null
                          })()}
                        </Badge>
                      </div>
                    )}

                    {/* Price */}
                    <div className="absolute top-4 right-4">
                      <div className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-bold shadow-lg">
                        €{event.pricePerSeat}
                      </div>
                    </div>

                    {/* Bottom Info Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <h3 className="text-xl font-display font-bold text-white mb-2 line-clamp-2 group-hover:text-primary-foreground transition-colors">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-4 text-white/80 text-sm">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {event.location}
                        </span>
                        {event.timeSlots?.[0] && (
                          <span className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            {event.timeSlots[0].availableSeats} {t('home.featured.seats')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="p-5 flex items-center justify-between border-t border-border/30">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{t('home.featured.limited')}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-primary font-medium text-sm group-hover:gap-2.5 transition-all">
                      {t('home.featured.bookNow')}
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </article>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}