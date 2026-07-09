'use client'

import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

interface BookingConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  slotCount: number
  isLoading?: boolean
}

export function BookingConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  slotCount,
  isLoading = false
}: BookingConfirmationModalProps) {
  const { t } = useLanguage()
  const descKey = slotCount === 1 ? 'modal.confirmDescOne' : 'modal.confirmDescMany'
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            {t('modal.confirmTitle')}
          </DialogTitle>
          <DialogDescription className="pt-2">
            {t(descKey).replace('{n}', String(slotCount))}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="text-sm text-muted-foreground space-y-4">
            <p className="font-medium">{t('modal.pleaseConfirm')}</p>
            <ul className="list-disc pl-4 space-y-2">
              <li>{t('modal.confirm1')}</li>
              <li>{t('modal.confirm2')}</li>
              <li>{t('modal.confirm3')}</li>
              <li>{t('modal.confirm4')}</li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>{t('modal.cancel')}</Button>
          <Button onClick={onConfirm} disabled={isLoading}>
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {t('modal.processing')}
              </div>
            ) : (
              t('modal.confirmBooking')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 