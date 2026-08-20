import React from 'react'
import { Metadata } from 'next'
import './styles.css'

export const metadata: Metadata = {
  description: 'MetaTV streaming management platform',
  title: 'MetaTV',

  icons: [
    {
      rel: 'icon',
      type: 'image/png',
      url: '/favicon.ico',
    },
  ],
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
