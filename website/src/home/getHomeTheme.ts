import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

export const getHomeTheme = cache(async (): Promise<'warm-studio' | 'cosmos'> => {
  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({ slug: 'site-appearance', overrideAccess: false })
    return settings.homeTheme === 'cosmos' ? 'cosmos' : 'warm-studio'
  } catch (error) {
    console.error('Failed to load home theme:', error)
    return 'warm-studio'
  }
})
