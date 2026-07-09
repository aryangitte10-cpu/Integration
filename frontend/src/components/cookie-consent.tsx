'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, Shield, Settings2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

const COOKIE_CONSENT_KEY = 'cookie-consent-status'

type ConsentStatus = 'accepted-all' | 'accepted-essential' | 'customized' | null

interface CookiePreferences {
  essential: boolean
  analytics: boolean
  marketing: boolean
}

export function CookieConsent() {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
  })

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (!consent) {
      // Small delay so it doesn't flash on load
      const timer = setTimeout(() => setVisible(true), 800)
      return () => clearTimeout(timer)
    }
  }, [])

  const saveConsent = (status: ConsentStatus, prefs?: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      status,
      preferences: prefs || preferences,
      timestamp: new Date().toISOString(),
    }))
    setVisible(false)
  }

  const acceptAll = () => {
    const allAccepted = { essential: true, analytics: true, marketing: true }
    setPreferences(allAccepted)
    saveConsent('accepted-all', allAccepted)
  }

  const acceptEssential = () => {
    const essentialOnly = { essential: true, analytics: false, marketing: false }
    setPreferences(essentialOnly)
    saveConsent('accepted-essential', essentialOnly)
  }

  const saveCustom = () => {
    saveConsent('customized', preferences)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-4 md:p-6"
        >
          <div className="max-w-4xl mx-auto bg-card border border-border/60 rounded-2xl shadow-2xl p-5 md:p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Cookie className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-semibold text-lg">{t('cookie.title')}</h3>
                  <button
                    onClick={acceptEssential}
                    className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={t('cookie.close')}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  {t('cookie.body')}{' '}
                  <a href="/privacy-policy" className="text-primary underline hover:no-underline">
                    {t('cookie.privacy')}
                  </a>
                </p>

                <AnimatePresence>
                  {showDetails && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
                        <CookieToggle
                          label={t('cookie.essential')}
                          description={t('cookie.essentialDesc')}
                          checked={true}
                          disabled={true}
                          requiredText={t('cookie.required')}
                          icon={<Shield className="h-4 w-4" />}
                        />
                        <CookieToggle
                          label={t('cookie.analytics')}
                          description={t('cookie.analyticsDesc')}
                          checked={preferences.analytics}
                          onChange={(v) => setPreferences(p => ({ ...p, analytics: v }))}
                        />
                        <CookieToggle
                          label={t('cookie.marketing')}
                          description={t('cookie.marketingDesc')}
                          checked={preferences.marketing}
                          onChange={(v) => setPreferences(p => ({ ...p, marketing: v }))}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <Button onClick={acceptAll} size="sm" className="rounded-xl">
                    {t('cookie.acceptAll')}
                  </Button>
                  <Button onClick={acceptEssential} variant="outline" size="sm" className="rounded-xl">
                    {t('cookie.essentialOnly')}
                  </Button>
                  {showDetails ? (
                    <Button onClick={saveCustom} variant="outline" size="sm" className="rounded-xl">
                      {t('cookie.savePrefs')}
                    </Button>
                  ) : (
                    <button
                      onClick={() => setShowDetails(true)}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                      {t('cookie.customize')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CookieToggle({
  label,
  description,
  checked,
  disabled,
  onChange,
  icon,
  requiredText,
}: {
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (v: boolean) => void
  icon?: React.ReactNode
  requiredText?: string
}) {
  return (
    <label className={`flex items-start gap-3 p-3 rounded-xl border border-border/50 ${disabled ? 'bg-muted/50' : 'bg-background/50 cursor-pointer hover:border-primary/30'} transition-colors`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary/30 accent-[hsl(var(--primary))]"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          {icon}
          <span className="text-sm font-medium">{label}</span>
          {disabled && <span className="text-xs text-muted-foreground">{requiredText ?? '(Required)'}</span>}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
    </label>
  )
}
