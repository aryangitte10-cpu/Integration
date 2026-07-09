'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { CalendarDays, Linkedin, Mail, Heart, ArrowUpRight, Leaf } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const footerLinks = {
  product: [
    { key: 'footer.events', href: '/events' },
    { key: 'footer.organizers', href: '/coaches' },
    { key: 'footer.teamsBoard', href: 'https://teamsboard.lovable.app/', external: true },
  ],
  company: [
    { key: 'footer.about', href: '/about' },
    { key: 'footer.blog', href: '/blog' },
    { key: 'footer.careers', href: '/careers' },
  ],
  resources: [
    { key: 'footer.help', href: '/help' },
    { key: 'footer.contact', href: '/contact' },
    { key: 'footer.privacy', href: '/privacy' },
  ],
}

const socialLinks = [
  { name: 'LinkedIn', icon: Linkedin, href: '#' },
  { name: 'Email', icon: Mail, href: 'mailto:info@givetastic.org' },
]

export function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="relative border-t overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-secondary/40" />
      <div className="absolute inset-0 bg-gradient-radial pointer-events-none" />
      
      {/* Top decorative bar */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="container mx-auto px-4 md:px-8 py-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 group mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-colors" />
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
                  <CalendarDays className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
              <span className="flex items-baseline gap-0.5">
                <span className="font-display font-bold text-xl text-primary">
                  Impactboard
                </span>
                <span className="font-display font-medium text-sm text-foreground/70">
                  xGivetastic
                </span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mb-6">
              {t('footer.tagline')}
            </p>
            
            {/* Social links */}
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          </div>
          
          {/* Product links */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-4 text-foreground">{t('footer.product')}</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.key}>
                  <Link 
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 group"
                  >
                    {t(link.key)}
                    {link.external && (
                      <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Company links */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-4 text-foreground">{t('footer.company')}</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.key}>
                  <Link 
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Resources links */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-4 text-foreground">{t('footer.resources')}</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.key}>
                  <Link 
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              © {new Date().getFullYear()} ImpactboardxGivetastic. {t('footer.builtWith')}
              <Heart className="h-3.5 w-3.5 text-destructive fill-destructive animate-pulse" />
              {t('footer.forPlanet')}
              <Leaf className="h-3.5 w-3.5 text-primary" />
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/terms" className="hover:text-foreground transition-colors">{t('footer.terms')}</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">{t('footer.privacy')}</Link>
              <Link href="/cookies" className="hover:text-foreground transition-colors">{t('footer.cookies')}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
