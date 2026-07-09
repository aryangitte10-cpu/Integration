import { Metadata } from 'next'
import CoachesListingClient from '@/components/coaches-listing'

export const metadata: Metadata = {
  title: 'Organizers | ImpactboardxGivetastic',
  description: 'Find and connect with sustainability experts and event organizers.',
}

export default async function CoachesPage() {
  return <CoachesListingClient />
}