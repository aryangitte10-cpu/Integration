'use client'

import { useState, useEffect } from 'react'
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, Filter, ChevronLeft, ChevronRight, X, MapPin, Users, 
  Calendar, SlidersHorizontal, Sparkles, Tag, Euro, Clock, ChevronDown
} from 'lucide-react'
import { EventCardSkeleton } from '@/components/event-card-skeleton'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { searchClient, indexName, EventData, parseDescription, getUniqueLocations } from '@/lib/algolia'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'

const EVENT_TYPES = ['SEMINAR', 'NETWORKING', 'TEAM_BUILDING', 'BEACH_CLEANUP', 'REFORESTATION', 'WILDLIFE_CONSERVATION']

const eventTypeIcons: Record<string, string> = {
  'SEMINAR': '📚',
  'NETWORKING': '🤝',
  'TEAM_BUILDING': '👥',
  'BEACH_CLEANUP': '🏖️',
  'REFORESTATION': '🌲',
  'WILDLIFE_CONSERVATION': '🦁',
}

export function EventsSearch() {
  const { t } = useLanguage()
  const eventTypeLabels: Record<string, { label: string; icon: string }> = {
    'SEMINAR': { label: t('events.type.SEMINAR'), icon: eventTypeIcons.SEMINAR },
    'NETWORKING': { label: t('events.type.NETWORKING'), icon: eventTypeIcons.NETWORKING },
    'TEAM_BUILDING': { label: t('events.type.TEAM_BUILDING'), icon: eventTypeIcons.TEAM_BUILDING },
    'BEACH_CLEANUP': { label: t('events.type.BEACH_CLEANUP'), icon: eventTypeIcons.BEACH_CLEANUP },
    'REFORESTATION': { label: t('events.type.REFORESTATION'), icon: eventTypeIcons.REFORESTATION },
    'WILDLIFE_CONSERVATION': { label: t('events.type.WILDLIFE_CONSERVATION'), icon: eventTypeIcons.WILDLIFE_CONSERVATION },
  }
  const searchParams = useSearchParams()
  const categoryFromUrl = searchParams.get('category')
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEventTypes, setSelectedEventTypes] = useState<Record<string, boolean>>(() => {
    if (categoryFromUrl && EVENT_TYPES.includes(categoryFromUrl)) {
      return { [categoryFromUrl]: true }
    }
    return {}
  })
  const [selectedLocation, setSelectedLocation] = useState('')
  const [priceRange, setPriceRange] = useState([0, 200])
  const [selectedDate, setSelectedDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [events, setEvents] = useState<EventData[]>([])
  const [totalHits, setTotalHits] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isResetting, setIsResetting] = useState(false)
  const [isSearchClearing, setIsSearchClearing] = useState(false)
  const [locations, setLocations] = useState<string[]>([])
  const [locationsLoading, setLocationsLoading] = useState(true)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [filtersExpanded, setFiltersExpanded] = useState(false)
  
  const eventsPerPage = 9

  const activeFiltersCount = Object.values(selectedEventTypes).filter(Boolean).length + 
    (selectedLocation && selectedLocation !== 'any' ? 1 : 0) + 
    (selectedDate ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < 200 ? 1 : 0)

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLocationsLoading(true)
        const uniqueLocations = await getUniqueLocations()
        setLocations(uniqueLocations)
      } catch (error) {
        console.error('Error fetching locations:', error)
        setLocations([])
      } finally {
        setLocationsLoading(false)
      }
    }
    fetchLocations()
  }, [])

  const searchEvents = async () => {
    setLoading(true)
    
    try {
      const filters = []
      
      const selectedTypes = Object.entries(selectedEventTypes)
        .filter(([_, isSelected]) => isSelected)
        .map(([type]) => type)
      
      if (selectedTypes.length > 0) {
        const eventTypeFilters = selectedTypes.map(type => `eventTypes:"${type}"`).join(' OR ')
        filters.push(`(${eventTypeFilters})`)
      }
      
      if (selectedLocation && selectedLocation !== "any") {
        filters.push(`location:"${selectedLocation}"`)
      }
      
      filters.push(`pricePerSeat >= ${priceRange[0]} AND pricePerSeat <= ${priceRange[1]}`)
      
      if (selectedDate) {
        const selectedDateTimestamp = new Date(selectedDate).getTime()
        filters.push(`timeSlots.startTime >= ${selectedDateTimestamp}`)
      }
      
      try {
        const searchResults = await searchClient.search([
          {
            indexName,
            params: {
              query: searchQuery,
              filters: filters.join(' AND '),
              page: currentPage - 1,
              hitsPerPage: eventsPerPage,
            },
          },
        ])
        
        if (searchResults && searchResults.results && searchResults.results[0]) {
          const hitResults = searchResults.results[0] as any
          setEvents(hitResults.hits as EventData[])
          setTotalHits(hitResults.nbHits || 0)
        } else {
          setEvents([])
          setTotalHits(0)
        }
      } catch (error) {
        console.error('Error searching events:', error)
        setEvents([])
        setTotalHits(0)
      } finally {
        setLoading(false)
      }
    } catch (error) {
      console.error('Error searching events:', error)
      setEvents([])
      setTotalHits(0)
    }
  }
  
  useEffect(() => {
    searchEvents()
  }, [currentPage])
  
  useEffect(() => {
    searchEvents()
  }, [])
  
  const handleApplyFilters = () => {
    setCurrentPage(1)
    searchEvents()
    setMobileFiltersOpen(false)
  }
  
  const handleEventTypeChange = (type: string) => {
    setSelectedEventTypes(prev => ({
      ...prev,
      [type]: !prev[type]
    }))
  }

  const handleResetFilters = () => {
    setIsResetting(true)
    setSearchQuery('')
    setSelectedEventTypes({})
    setSelectedLocation('')
    setPriceRange([0, 200])
    setSelectedDate('')
    setCurrentPage(1)
  }

  useEffect(() => {
    if (isResetting) {
      searchEvents()
      setIsResetting(false)
    }
  }, [isResetting])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    searchEvents()
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setIsSearchClearing(true)
  }

  useEffect(() => {
    if (isSearchClearing) {
      searchEvents()
      setIsSearchClearing(false)
    }
  }, [isSearchClearing])

  const totalPages = Math.ceil(totalHits / eventsPerPage)

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber)
  }

  /* ── Mobile Filter Sheet Content (unchanged) ── */
  const MobileFilterContent = () => (
    <div className="space-y-6">
      <div className="filter-section">
        <div className="filter-label">
          <Tag className="h-4 w-4 text-primary" />
          {t('events.eventType')}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {EVENT_TYPES.map((type) => (
            <motion.button
              key={type}
              onClick={() => handleEventTypeChange(type)}
              className={cn("chip", selectedEventTypes[type] && "active")}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="mr-1.5">{eventTypeLabels[type].icon}</span>
              {eventTypeLabels[type].label}
            </motion.button>
          ))}
        </div>
      </div>
      <div className="filter-section">
        <div className="filter-label"><MapPin className="h-4 w-4 text-primary" />{t('events.location')}</div>
        <Select value={selectedLocation} onValueChange={setSelectedLocation} disabled={locationsLoading}>
          <SelectTrigger className="mt-2 bg-background/50 border-border/50 focus:border-primary/50">
            <SelectValue placeholder={locationsLoading ? t('events.loading') : t('events.allLocations')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">{t('events.allLocations')}</SelectItem>
            {locations.map((location) => (<SelectItem key={location} value={location}>{location}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>
      <div className="filter-section">
        <div className="filter-label"><Euro className="h-4 w-4 text-primary" />{t('events.priceRange')}</div>
        <div className="mt-4 px-1">
          <Slider value={priceRange} onValueChange={setPriceRange} max={200} step={5} minStepsBetweenThumbs={1} className="mb-4" />
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 font-medium"><span className="text-muted-foreground">€</span><span>{priceRange[0]}</span></div>
            <div className="h-px flex-1 mx-3 bg-border" />
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 font-medium"><span className="text-muted-foreground">€</span><span>{priceRange[1]}</span></div>
          </div>
        </div>
      </div>
      <div className="filter-section">
        <div className="filter-label"><Clock className="h-4 w-4 text-primary" />{t('events.startingFrom')}</div>
        <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="mt-2 bg-background/50 border-border/50 focus:border-primary/50" />
      </div>
      <div className="space-y-2 pt-2">
        <Button className="w-full group" onClick={handleApplyFilters}><Sparkles className="h-4 w-4 mr-2 group-hover:animate-pulse" />{t('events.applyFilters')}</Button>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground" onClick={handleResetFilters}><X className="h-4 w-4 mr-2" />{t('events.clearAll')} ({activeFiltersCount})</Button>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b bg-gradient-hero">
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

        <div className="container max-w-7xl mx-auto px-4 py-10 md:py-14 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
              <Calendar className="h-4 w-4" />
              <span>{totalHits} {t('events.available')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-3">
              {t('events.titlePart1')} <span className="gradient-text">{t('events.titleHighlight')}</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              {t('events.subtitle')}
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-6 max-w-2xl"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative flex items-center">
                <div className="absolute left-4 text-muted-foreground">
                  <Search className="h-5 w-5" />
                </div>
                <Input 
                  type="text" 
                  placeholder={t('events.searchPlaceholder')}
                  className="pl-12 pr-24 h-14 text-base bg-background/90 backdrop-blur-sm border-border/50 rounded-2xl shadow-lg focus:shadow-xl focus:border-primary/50 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-20 p-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
                <Button 
                  type="submit"
                  size="sm" 
                  className="absolute right-2 rounded-xl"
                >
                  {t('events.search.searchBtn')}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </header>

      {/* ── Top Filters Bar (Desktop) ── */}
      <motion.div
        className="hidden lg:block border-b bg-card/80 backdrop-blur-sm"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="container max-w-7xl mx-auto px-4 py-4">
          {/* Top row: Event type chips + action buttons */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 mr-2">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <span className="font-display font-semibold text-sm">{t('events.filters')}</span>
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </div>

            {/* Event Type Chips */}
            <div className="flex flex-wrap gap-2 flex-1">
              {EVENT_TYPES.map((type) => (
                <motion.button
                  key={type}
                  onClick={() => handleEventTypeChange(type)}
                  className={cn("chip", selectedEventTypes[type] && "active")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="mr-1.5">{eventTypeLabels[type].icon}</span>
                  {eventTypeLabels[type].label}
                </motion.button>
              ))}
            </div>

            {/* More filters toggle + actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground gap-1.5"
                onClick={() => setFiltersExpanded(!filtersExpanded)}
              >
                <ChevronDown className={cn("h-4 w-4 transition-transform", filtersExpanded && "rotate-180")} />
                {t('events.moreFilters')}
              </Button>
              <Button size="sm" onClick={handleApplyFilters} className="gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                {t('events.apply')}
              </Button>
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={handleResetFilters}>
                  <X className="h-3.5 w-3.5 mr-1" />
                  {t('events.clear')}
                </Button>
              )}
            </div>
          </div>

          {/* Expandable row: Location, Price, Date */}
          <AnimatePresence>
            {filtersExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-3 gap-6 pt-4 mt-4 border-t border-border/40">
                  {/* Location */}
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      {t('events.location')}
                    </div>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation} disabled={locationsLoading}>
                      <SelectTrigger className="bg-background/50 border-border/50 focus:border-primary/50">
                        <SelectValue placeholder={locationsLoading ? t('events.loading') : t('events.allLocations')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">{t('events.allLocations')}</SelectItem>
                        {locations.map((location) => (
                          <SelectItem key={location} value={location}>{location}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range */}
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Euro className="h-4 w-4 text-primary" />
                      {t('events.priceRange')}
                    </div>
                    <div className="px-1">
                      <Slider value={priceRange} onValueChange={setPriceRange} max={200} step={5} minStepsBetweenThumbs={1} className="mb-3" />
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary/50 font-medium text-xs">
                          <span className="text-muted-foreground">€</span>{priceRange[0]}
                        </div>
                        <div className="h-px flex-1 mx-2 bg-border" />
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary/50 font-medium text-xs">
                          <span className="text-muted-foreground">€</span>{priceRange[1]}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Clock className="h-4 w-4 text-primary" />
                      {t('events.startingFrom')}
                    </div>
                    <Input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="bg-background/50 border-border/50 focus:border-primary/50"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Mobile Filter Button */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetTrigger asChild>
            <Button size="lg" className="rounded-full shadow-2xl shadow-primary/30 gap-2">
              <Filter className="h-4 w-4" />
              {t('events.filters')}
              {activeFiltersCount > 0 && (
                <Badge className="bg-primary-foreground text-primary h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
            <SheetHeader className="mb-6">
              <SheetTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-primary" />
                {t('events.filters')}
              </SheetTitle>
            </SheetHeader>
            <div className="overflow-y-auto custom-scrollbar pb-20">
              <MobileFilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content — full width now (no sidebar) */}
      <main className="container max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        ) : events.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {events.map((event, index) => (
                  <motion.div
                    key={event.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Link href={`/events/${event.id}`} className="block group">
                      <article className="event-card h-full">
                        {/* Image */}
                        <div className="relative aspect-[16/10] overflow-hidden">
                          <Image 
                            src={event.coverImage || '/placeholder.svg'} 
                            alt={event.title} 
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          
                          {/* Price Badge */}
                          <div className="absolute top-3 right-3">
                            <div className="px-3 py-1.5 rounded-full bg-background/95 backdrop-blur-sm text-sm font-bold text-primary shadow-lg">
                              €{event.pricePerSeat}
                            </div>
                          </div>

                          {/* Availability Badge */}
                          {event.timeSlots.reduce((total, slot) => total + slot.availableSeats, 0) <= 5 && (
                            <div className="absolute top-3 left-3">
                              <div className="px-2.5 py-1 rounded-full bg-destructive text-destructive-foreground text-xs font-semibold shadow-lg animate-pulse">
                                {t('events.search.almostFull')}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-5">
                          <h3 className="text-lg font-display font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                            {event.title}
                          </h3>
                          
                          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {parseDescription(event.description)}
                          </p>

                          {/* Location */}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                            <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                            <span className="line-clamp-1">{event.location}</span>
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {event.eventTypes.slice(0, 2).map((type) => (
                              <span 
                                key={type} 
                                className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                              >
                                <span className="mr-1">{eventTypeLabels[type]?.icon}</span>
                                {eventTypeLabels[type]?.label || type}
                              </span>
                            ))}
                            {event.eventTypes.length > 2 && (
                              <span className="px-2.5 py-1 rounded-full bg-secondary text-muted-foreground text-xs font-medium">
                                +{event.eventTypes.length - 2}
                              </span>
                            )}
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t border-border/50">
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <Users className="h-4 w-4 text-primary" />
                              <span>
                                {event.timeSlots.reduce((total, slot) => total + slot.availableSeats, 0)} {t('events.search.spotsLeft')}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-primary group-hover:underline">
                              {t('events.search.viewDetails')}
                            </div>
                          </div>
                        </div>
                      </article>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <motion.div 
                className="mt-12 flex justify-center items-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="rounded-xl"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum: number
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "ghost"}
                        size="icon"
                        onClick={() => paginate(pageNum)}
                        className={cn(
                          "rounded-xl w-10 h-10",
                          currentPage === pageNum && "shadow-lg shadow-primary/25"
                        )}
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-xl"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div 
            className="flex flex-col items-center justify-center py-24"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
              <Calendar className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-display font-semibold mb-2">{t('events.search.noResultsTitle')}</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              {t('events.search.noResultsDesc')}
            </p>
            <Button variant="outline" onClick={handleResetFilters}>
              {t('events.search.clearAllFilters')}
            </Button>
          </motion.div>
        )}
      </main>
    </div>
  )
}
