/**
 * Figma REST API client.
 * Работа с дизайном без MCP: получение нод, экспорт картинок.
 * Токен: Figma → Settings → Account → Personal access tokens.
 */

const FIGMA_API_BASE = 'https://api.figma.com/v1'

export interface FigmaUrlParts {
  fileKey: string
  nodeId: string | null
}

/**
 * Парсит URL Figma в file key и node id.
 * Пример: https://www.figma.com/design/sPIpPKGv8OJLewauLdpkeE/...?node-id=96-15318
 * → { fileKey: 'sPIpPKGv8OJLewauLdpkeE', nodeId: '96:15318' }
 */
export function parseFigmaUrl(url: string): FigmaUrlParts {
  const u = new URL(url)
  const pathParts = u.pathname.split('/').filter(Boolean)
  const fileKey = pathParts[1] ?? ''
  const nodeIdParam = u.searchParams.get('node-id')
  const nodeId = nodeIdParam ? nodeIdParam.replace(/-/g, ':') : null
  return { fileKey, nodeId }
}

/**
 * Нормализует node id для API (96-15318 → 96:15318).
 */
export function normalizeNodeId(nodeId: string): string {
  return nodeId.replace(/-/g, ':')
}

export interface FigmaApiOptions {
  token: string
  fileKey: string
  nodeIds?: string[]
  depth?: number
}

/**
 * GET /v1/files/:key — полный файл или поддерево по ids.
 */
export async function getFile(
  options: FigmaApiOptions
): Promise<{ name: string; document: unknown; lastModified: string }> {
  const { token, fileKey, nodeIds, depth } = options
  const url = new URL(`${FIGMA_API_BASE}/files/${fileKey}`)
  if (nodeIds?.length) url.searchParams.set('ids', nodeIds.map(normalizeNodeId).join(','))
  if (depth != null) url.searchParams.set('depth', String(depth))
  const res = await fetch(url.toString(), {
    headers: { 'X-Figma-Token': token },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Figma API error ${res.status}: ${text}`)
  }
  return res.json() as Promise<{ name: string; document: unknown; lastModified: string }>
}

/**
 * GET /v1/files/:key/nodes — только указанные ноды и их поддеревья.
 */
export async function getFileNodes(
  options: FigmaApiOptions
): Promise<Record<string, { document: unknown }>> {
  const { token, fileKey, nodeIds, depth } = options
  if (!nodeIds?.length) throw new Error('nodeIds required for getFileNodes')
  const url = new URL(`${FIGMA_API_BASE}/files/${fileKey}/nodes`)
  url.searchParams.set('ids', nodeIds.map(normalizeNodeId).join(','))
  if (depth != null) url.searchParams.set('depth', String(depth))
  const res = await fetch(url.toString(), {
    headers: { 'X-Figma-Token': token },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Figma API error ${res.status}: ${text}`)
  }
  const data = (await res.json()) as { err?: string; nodes?: Record<string, { document: unknown }> }
  if (data.err) throw new Error(data.err)
  return data.nodes ?? {}
}

export type ImageFormat = 'jpg' | 'png' | 'svg' | 'pdf'

/**
 * GET /v1/images/:key — рендер нод в картинки, возвращает URL картинок.
 */
export async function getImages(
  options: FigmaApiOptions & { format?: ImageFormat; scale?: number }
): Promise<Record<string, string | null>> {
  const { token, fileKey, nodeIds, format = 'png', scale } = options
  if (!nodeIds?.length) throw new Error('nodeIds required for getImages')
  const url = new URL(`${FIGMA_API_BASE}/images/${fileKey}`)
  url.searchParams.set('ids', nodeIds.map(normalizeNodeId).join(','))
  url.searchParams.set('format', format)
  if (scale != null) url.searchParams.set('scale', String(scale))
  const res = await fetch(url.toString(), {
    headers: { 'X-Figma-Token': token },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Figma API error ${res.status}: ${text}`)
  }
  const data = (await res.json()) as { err?: string; images?: Record<string, string | null> }
  if (data.err) throw new Error(data.err)
  return data.images ?? {}
}

/**
 * Скачивает изображение по URL и возвращает buffer (для сохранения в public).
 */
export async function downloadImage(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`)
  return res.arrayBuffer()
}
