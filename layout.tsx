import type { Metadata } from 'next'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'ระบบส่งเสริมสุขภาวะทางจิต | มหาวิทยาลัยสงขลานครินทร์',
  description: 'ระบบส่งเสริมสุขภาวะทางจิตของนักศึกษา มหาวิทยาลัยสงขลานครินทร์',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&family=Sarabun:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
