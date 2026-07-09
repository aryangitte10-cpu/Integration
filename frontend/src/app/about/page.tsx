'use client'

import { useState } from "react"
import { Globe, Building2, Users } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"
import EveryoneDeck from "./decks/everyone"
import CompaniesHrDeck from "./decks/companies"
import OrganisersDeck from "./decks/organizers"

type Audience = 'everyone' | 'companies' | 'organizers'

export default function AboutPage() {
  const { t } = useLanguage()
  const [audience, setAudience] = useState<Audience>('everyone')

  const tabs: { key: Audience; label: string; icon: any }[] = [
    { key: 'everyone', label: t('about.tab.everyone') || 'Everyone', icon: Globe },
    { key: 'companies', label: t('about.tab.companies') || 'Companies & HR', icon: Building2 },
    { key: 'organizers', label: 'Organizers', icon: Users },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Sticky toggle bar */}
      <div className="no-print sticky top-0 z-50 bg-background/85 backdrop-blur-2xl border-b border-border/50 shadow-sm">
        <div className="container max-w-6xl mx-auto px-4 py-3 flex items-center justify-center">
          <div className="flex items-center gap-1 bg-muted/70 rounded-full p-1">
            {tabs.map(tab => {
              const active = audience === tab.key
              return (
                <button
                  key={tab.key}
                  onClick={() => setAudience(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${active ? 'bg-card shadow-md text-primary' : 'text-muted-foreground hover:bg-card/60'}`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Deck body */}
      <div key={audience} className="flex-1 w-full">
        {audience === 'everyone' && <EveryoneDeck />}
        {audience === 'companies' && <CompaniesHrDeck />}
        {audience === 'organizers' && <OrganisersDeck />}
      </div>
    </div>
  )
}
