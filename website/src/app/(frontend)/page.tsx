import ProductHome from '@/home/ProductHome'
import CosmosHome from '@/home/CosmosHome'
import { getHomeTheme } from '@/home/getHomeTheme'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const theme = await getHomeTheme()
  return theme === 'cosmos' ? <CosmosHome /> : <ProductHome />
}
