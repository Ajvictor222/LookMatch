import './globals.css'
import type { ReactNode } from 'react'

export const metadata = {
  title: 'LookMatch | Face shape and style guide',
  description: 'Explore hairstyles, frames and outfit colors with a private selfie check or choose your own face shape.'
}

export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&amp;family=Manrope:wght@700;800&amp;display=swap"/></head><body>{children}</body></html>
}
