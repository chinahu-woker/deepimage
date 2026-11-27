'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export default function SiteHeader({
  homeOwnsHeader,
  children,
}: {
  homeOwnsHeader: boolean
  children: ReactNode
}) {
  const pathname = usePathname()
  return homeOwnsHeader && pathname === '/' ? null : children
}
