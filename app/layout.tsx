import './globals.css'
import type { ReactNode } from 'react'

export const metadata = {
  title: 'LookMatch | Face shape and style guide',
  description: 'Explore hairstyles, frames and outfit colors with a private selfie check or choose your own face shape.'
}

export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}
