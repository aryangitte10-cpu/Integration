'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { VerifyEmailMessage } from "@/components/verify-email-message"
import Image from "next/image"
import Link from "next/link"
import { useLanguage } from "@/contexts/LanguageContext"

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const router = useRouter()
  const { user, signIn } = useAuth()
  const { t } = useLanguage()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [showVerifyEmail, setShowVerifyEmail] = useState(false)

  // Get redirect URL from query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const redirectUrl = params.get('redirect')
    if (user && redirectUrl) {
      router.push(redirectUrl)
    } else if (user) {
      router.push("/")
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    try {
      const result = await signIn(email, password)
      if (!result.isSignedIn && result.nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
        setShowVerifyEmail(true)
        return
      }
      const params = new URLSearchParams(window.location.search)
      const redirectUrl = params.get('redirect')
      if (redirectUrl) {
        router.push(redirectUrl)
      } else {
        router.push("/")
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : t('auth.failedSignIn'))
    }
  }

  const handleBackToLogin = () => {
    setShowVerifyEmail(false)
    setEmail("")
    setPassword("")
    setError("")
  }

  // Don't render the form if user is logged in
  if (user) {
    return null
  }

  if (showVerifyEmail) {
    return <VerifyEmailMessage 
      email={email} 
      className={className} 
      onLoginClick={handleBackToLogin}
    />
  }

  return (
    <div className={cn("flex flex-col gap-6 animate-fade-in", className)} {...props}>
      <Card className="overflow-hidden shadow-2xl border-border/50">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-8 md:p-10" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 shadow-lg shadow-primary/25">
                  <svg className="w-7 h-7 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-display font-bold">{t('auth.welcomeBack')}</h1>
                <p className="text-muted-foreground mt-2">
                  {t('auth.signInTo')} <span className="text-primary font-medium">Impactboard</span>{t('auth.account')}
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-secondary/30 border-border/50 focus:bg-background transition-colors"
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">{t('auth.password')}</Label>
                  <Link
                    href="/forgot-password"
                    className="ml-auto text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {t('auth.forgotPassword')}
                  </Link>
                </div>
                <PasswordInput 
                  id="password" 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-secondary/30 border-border/50 focus:bg-background transition-colors"
                />
              </div>
              {error && (
                <div className="text-sm text-destructive text-center p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  {error}
                </div>
              )}
              <Button type="submit" size="lg" className="w-full shadow-lg shadow-primary/25">
                {t('auth.signIn')}
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                {t('auth.noAccount')}{" "}
                <Link href="/signup" className="text-primary font-medium hover:underline">
                  {t('auth.signUpFree')}
                </Link>
              </div>
            </div>
          </form>
          <div className="relative hidden bg-secondary md:block overflow-hidden">
            <Image
              src="/assets/welcome-back.jpg"
              width={600}
              height={800}
              alt="Sustainability platform community"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-primary/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <div className="bg-background/90 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-border/50">
                <p className="text-sm font-medium mb-2 text-primary">{t('auth.joinMovement')}</p>
                <p className="text-foreground/80 text-sm leading-relaxed">
                  {t('auth.joinMovementDesc')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <p className="text-center text-xs text-muted-foreground">
        {t('auth.terms')} <a href="#" className="underline hover:text-primary">{t('auth.termsLink')}</a> {t('auth.and')} <a href="#" className="underline hover:text-primary">{t('auth.privacyLink')}</a>.
      </p>
    </div>
  )
}
