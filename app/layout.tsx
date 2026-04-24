import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ReviewGen — Turn Every Customer Into a 5-Star Review',
  description: 'Automated review generation for auto dealerships, HVAC, moving companies, and insurance agencies.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
