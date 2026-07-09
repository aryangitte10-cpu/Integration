'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, Leaf, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { useLanguage } from '@/contexts/LanguageContext'

export function NewsletterSection() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setIsLoading(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setIsLoading(false)
    setIsSubmitted(true)
    setEmail('')
    
    toast({
      title: t('home.news.toastTitle'),
      description: t('home.news.toastDesc'),
    })
  }

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-background to-primary/5" />
        <motion.div
          className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/10 rounded-full blur-[100px]"
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-[120px]"
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="container max-w-4xl mx-auto px-4 relative z-10">
        <motion.div
          className="relative bg-card rounded-4xl p-10 md:p-16 border border-border/40 shadow-elegant overflow-hidden"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-accent/5 to-primary/5 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          
          {/* Floating Leaf */}
          <motion.div
            className="absolute top-8 right-8 md:top-12 md:right-12"
            animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center">
              <Leaf className="h-8 w-8 text-primary" />
            </div>
          </motion.div>

          <div className="relative z-10 max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Mail className="h-4 w-4" />
              {t('home.news.badge')}
            </div>

            {/* Content */}
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
              {t('home.news.titlePart1')} <span className="gradient-text">{t('home.news.titleHighlight')}</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              {t('home.news.subtitle')}
            </p>

            {/* Form */}
            {isSubmitted ? (
              <motion.div
                className="flex items-center gap-3 p-5 rounded-2xl bg-primary/10 border border-primary/20"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t('home.news.allSet')}</p>
                  <p className="text-sm text-muted-foreground">{t('home.news.allSetDesc')}</p>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder={t('home.news.placeholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 h-14 text-base bg-background/50 border-border/50 rounded-xl focus:border-primary/50"
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  size="lg" 
                  className="h-14 px-8 rounded-xl group"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="animate-pulse">{t('home.news.subscribing')}</span>
                  ) : (
                    <>
                      {t('home.news.subscribe')}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Trust Text */}
            <p className="text-xs text-muted-foreground mt-4">
              {t('home.news.trust')}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}