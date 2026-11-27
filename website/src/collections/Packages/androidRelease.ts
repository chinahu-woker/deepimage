import type { PayloadHandler } from 'payload'
import { getPackageDownloadSettings, packageDownloadURL } from '../../utilities/packageDownloads'

// Flutter's update manifest. Each architecture advances independently.
export const androidRelease: PayloadHandler = async (req) => {
  const abi = req.routeParams?.abi
  const headers = { 'Cache-Control': 'no-store' }
  if (abi !== 'arm64' && abi !== 'x64') return new Response(null, { status: 404, headers })
  const { docs } = await req.payload.find({
    collection: 'packages', overrideAccess: false, req, depth: 0, limit: 1,
    sort: ['-versionCode', '-updatedAt'],
    where: { and: [
      { kind: { equals: 'android' } }, { published: { equals: true } }, { abi: { equals: abi } },
    ] },
  })
  const item = docs[0]
  if (!item?.filename || !item.versionCode || !item.sha256 || !item.filesize) {
    return new Response(null, { status: 404, headers })
  }
  const settings = await getPackageDownloadSettings(req.payload, req)
  return Response.json({
    schema: 1, version: `${item.version}+${item.versionCode}`, title: item.title, notes: item.notes || '',
    publishedAt: item.updatedAt, page: 'https://deepoperation.aikna.cn/downloads',
    assets: { [abi]: {
      name: `deepoperation-${item.versionCode}-${abi}.apk`,
      url: packageDownloadURL(item.filename, settings),
      size: item.filesize, sha256: item.sha256,
    } },
  }, { headers })
}
