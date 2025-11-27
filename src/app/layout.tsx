import type { Metadata } from 'next'
import './globals.css'
import { CampaignProvider } from '@/lib/CampaignContext'
import { TopBar, IntegrationRibbon } from '@/components/layout'
import { ToastContainer } from '@/components/ui/Toast'

export const metadata: Metadata = {
  title: 'GTM ALPHA - AI-Powered GTM Engine',
  description: 'Glass-box AI growth engine with variable autonomy for B2B SaaS',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <CampaignProvider>
          <TopBar />
          <IntegrationRibbon />
          <main className="pt-[120px] px-6 pb-6 min-h-screen">
            {children}
          </main>
          <ToastContainer />
        </CampaignProvider>
      </body>
    </html>
  )
}
