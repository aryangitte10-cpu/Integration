'use client'

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/LanguageContext"

interface VerifyEmailMessageProps {
  email: string;
  className?: string;
  onLoginClick?: () => void;
}

export function VerifyEmailMessage({ 
  email, 
  className,
  onLoginClick
}: VerifyEmailMessageProps) {
  const router = useRouter()
  const { t } = useLanguage()

  const handleLoginClick = () => {
    if (onLoginClick) {
      onLoginClick()
    } else {
      router.push("/login")
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-2xl">{t('auth.checkEmail')}</CardTitle>
        <CardDescription>
          {t('auth.sentLink')} {email}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {t('auth.verifyDesc')}
        </p>
        <div className="flex flex-col space-y-2">
          <Button onClick={handleLoginClick}>
            {t('auth.goToLogin')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
} 