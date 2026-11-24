import CosmosHome from '@/home/CosmosHome'
import WarmHome from '@/home/WarmHome'
import { getHomeTheme } from '@/home/getHomeTheme'

export const dynamic = 'force-dynamic'
export default async function Home() {
  const theme = await getHomeTheme()
  return theme === 'cosmos' ? <CosmosHome /> : <WarmHome />
}
