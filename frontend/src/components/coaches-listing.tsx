'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { getAllCoaches } from "@/lib/api"
import type { Coach } from "@/types/coach"
import Image from "next/image"
import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, Users, ArrowRight, Star, Sparkles } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function CoachesListingClient() {
  const { t } = useLanguage()
  const [coaches, setCoaches] = useState<Coach[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCoaches()
  }, [])

  const fetchCoaches = async () => {
    try {
      const response = await getAllCoaches()
      if (!response.success) {
        throw new Error(t('coaches.loadError'))
      }
      setCoaches(response.data)
      setLoading(false)
    } catch (err) {
      setError(t('coaches.loadError'))
      setLoading(false)
    }
  }

  const filteredCoaches = coaches.filter(coach =>
    coach.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coach.profile.areasOfExpertise.some(exp => exp.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b bg-gradient-hero">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]"
            animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-0 left-1/4 w-80 h-80 bg-accent/10 rounded-full blur-[80px]"
            animate={{ x: [0, 20, 0], y: [0, -30, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="container max-w-7xl mx-auto px-4 py-12 md:py-16 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Users className="h-4 w-4" />
              <span>{coaches.length} {t('coaches.count')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-3">
              {t('coaches.titlePart1')} <span className="gradient-text">{t('coaches.titleHighlight')}</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              {t('coaches.subtitle')}
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-8 max-w-xl"
          >
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Search className="h-5 w-5" />
              </div>
              <Input
                type="search"
                placeholder={t('coaches.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-14 text-base bg-background/90 backdrop-blur-sm border-border/50 rounded-2xl shadow-lg focus:shadow-xl focus:border-primary/50 transition-all"
              />
            </div>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-20 w-20 rounded-2xl flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Skeleton className="h-7 w-20 rounded-full" />
                    <Skeleton className="h-7 w-20 rounded-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <motion.div 
            className="flex flex-col items-center justify-center py-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
              <span className="text-4xl">😔</span>
            </div>
            <h3 className="text-xl font-display font-semibold mb-2">{t('coaches.somethingWrong')}</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">{error}</p>
            <Button onClick={fetchCoaches}>{t('coaches.tryAgain')}</Button>
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredCoaches.map((coach, index) => (
                  <motion.div
                    key={coach.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Link href={`/coaches/${coach.id}`} className="block group">
                      <Card className="h-full overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-500 hover:shadow-2xl group-hover:-translate-y-1">
                        <CardContent className="p-6">
                          {/* Header with Avatar */}
                          <div className="flex items-start gap-4 mb-4">
                            <div className="relative flex-shrink-0">
                              {coach.profileImage ? (
                                <div className="relative w-20 h-20 rounded-2xl overflow-hidden ring-2 ring-border group-hover:ring-primary/30 transition-all duration-300">
                                  <Image
                                    src={coach.profileImage}
                                    alt={coach.name}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                  />
                                </div>
                              ) : (
                                <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center ring-2 ring-border group-hover:ring-primary/30 transition-all duration-300">
                                  <span className="text-3xl font-display font-bold text-primary-foreground">
                                    {coach.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
                                <Star className="w-3 h-3 text-primary-foreground fill-primary-foreground" />
                              </div>
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display font-semibold text-lg group-hover:text-primary transition-colors truncate">
                                {coach.name}
                              </h3>
                              {coach.profile.tagline && (
                                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                  {coach.profile.tagline}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          {coach.profile.description && (
                            <p className="text-muted-foreground text-sm line-clamp-3 mb-4 leading-relaxed">
                              {typeof coach.profile.description === 'string' && coach.profile.description.startsWith('{') 
                                ? JSON.parse(coach.profile.description).content?.[0]?.content?.[0]?.text || ''
                                : coach.profile.description}
                            </p>
                          )}

                          {/* Expertise Tags */}
                          {coach.profile.areasOfExpertise.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {coach.profile.areasOfExpertise.slice(0, 3).map((exp, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                                >
                                  {exp}
                                </span>
                              ))}
                              {coach.profile.areasOfExpertise.length > 3 && (
                                <span className="px-2.5 py-1 rounded-full bg-secondary text-muted-foreground text-xs font-medium">
                                  +{coach.profile.areasOfExpertise.length - 3}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t border-border/50">
                            <span className="text-sm text-muted-foreground">{t('coaches.viewProfile')}</span>
                            <div className="w-8 h-8 rounded-full bg-secondary group-hover:bg-primary flex items-center justify-center transition-colors">
                              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredCoaches.length === 0 && (
              <motion.div 
                className="flex flex-col items-center justify-center py-24"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
                  <Users className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-display font-semibold mb-2">{t('coaches.noResults')}</h3>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  {t('coaches.noResultsDesc')}
                </p>
                <Button variant="outline" onClick={() => setSearchTerm('')}>
                  {t('coaches.clearSearch')}
                </Button>
              </motion.div>
            )}
          </>
        )}
      </main>
    </div>
  )
}