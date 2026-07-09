'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, MapPin, Clock, MessageSquare, Package } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

type ContactTab = 'general' | 'product'

export default function ContactPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<ContactTab>('general')

  const contactInfo = [
    {
      icon: MapPin,
      title: t('contact.address'),
      details: ["Vidya Munde-Mueller", "Langer Anger 113", "69115 Heidelberg"],
    },
    {
      icon: Clock,
      title: t('contact.hours'),
      details: [t('contact.hoursMonFri'), t('contact.hoursSat'), t('contact.hoursSun')],
    },
    {
      icon: Mail,
      title: t('contact.emailLabel'),
      details: ["info@givetastic.org"],
    },
  ]

  const tabs: { key: ContactTab; label: string; icon: any }[] = [
    { key: 'general', label: t('contact.tabGeneral'), icon: MessageSquare },
    { key: 'product', label: t('contact.tabProduct'), icon: Package },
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
              <Mail className="h-4 w-4" />
              <span>{t('contact.badge')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
              {t('contact.titlePart1')} <span className="gradient-text">{t('contact.titleHighlight')}</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
              {t('contact.subtitle')}
            </p>

            {/* Toggle Buttons */}
            <div className="inline-flex items-center gap-1 bg-muted/80 rounded-full p-1">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                    activeTab === tab.key
                      ? 'bg-background shadow-md text-foreground'
                      : 'text-muted-foreground hover:bg-background/60'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </header>

      {/* Contact Content */}
      <main className="container max-w-6xl mx-auto px-4 py-16 md:py-24">
        <AnimatePresence mode="wait">
          {activeTab === 'general' ? (
            <motion.div
              key="general"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
                {/* Contact Information */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h2 className="text-2xl font-display font-bold mb-2">{t('contact.getInTouch')}</h2>
                    <p className="text-muted-foreground">
                      {t('contact.getInTouchDesc')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {contactInfo.map((info, index) => (
                      <motion.div
                        key={info.title}
                        className="flex gap-4 p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 + index * 0.1 }}
                      >
                        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          <info.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1">{info.title}</h3>
                          {info.details.map((detail, i) => (
                            <p key={i} className="text-sm text-muted-foreground">{detail}</p>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Tally Form - General */}
                <div className="lg:col-span-3">
                  <div className="bg-card border border-border/50 rounded-3xl p-6 md:p-8 shadow-lg">
                    <h2 className="text-2xl font-display font-bold mb-6">{t('contact.sendMessage')}</h2>
                    <iframe
                      key={`general-${activeTab}`}
                      src="https://tally.so/embed/44v71Y?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
                      width="100%"
                      height="500"
                      frameBorder="0"
                      marginHeight={0}
                      marginWidth={0}
                      title="Contact Form"
                      style={{ border: 'none' }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="product"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-3xl mx-auto">
                <div className="bg-card border border-border/50 rounded-3xl p-6 md:p-8 shadow-lg">
                  <h2 className="text-2xl font-display font-bold mb-6">{t('contact.productInquiry')}</h2>
                  <iframe
                    key={`product-${activeTab}`}
                    src="https://tally.so/embed/KYDx88?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
                    width="100%"
                    height="500"
                    frameBorder="0"
                    marginHeight={0}
                    marginWidth={0}
                    title="Product Form"
                    style={{ border: 'none' }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
