import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/layout/theme-provider'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'JD Analyzer v2',
  description: 'AI-powered job description analysis and organizational optimization',
  keywords: ['job description', 'analysis', 'AI', 'organizational', 'optimization', 'Hay Method', 'Mercer IPE'],
  authors: [{ name: 'Nebula Digital' }],
  creator: 'Nebula Digital',
  publisher: 'Nebula Digital',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}