import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Node Canvas',
  description: 'A powerful node-based canvas for connecting ideas',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
