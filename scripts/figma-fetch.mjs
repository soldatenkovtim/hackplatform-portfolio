#!/usr/bin/env node
/**
 * CLI для работы с Figma без MCP.
 * Получает JSON ноды и/или экспортирует картинки по URL дизайна.
 *
 * Использование:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs <Figma URL>
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs <Figma URL> --images
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs <Figma URL> --images --out=./public/figma
 *
 * Токен: Figma → Settings → Account → Personal access tokens.
 */

const FIGMA_API_BASE = 'https://api.figma.com/v1'

function parseFigmaUrl(url) {
  const u = new URL(url)
  const pathParts = u.pathname.split('/').filter(Boolean)
  const fileKey = pathParts[1] ?? ''
  const nodeIdParam = u.searchParams.get('node-id')
  const nodeId = nodeIdParam ? nodeIdParam.replace(/-/g, ':') : null
  return { fileKey, nodeId }
}

async function getFileNodes(token, fileKey, nodeIds) {
  const url = new URL(`${FIGMA_API_BASE}/files/${fileKey}/nodes`)
  url.searchParams.set('ids', nodeIds.join(','))
  const res = await fetch(url.toString(), { headers: { 'X-Figma-Token': token } })
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`)
  const data = await res.json()
  if (data.err) throw new Error(data.err)
  return data.nodes ?? {}
}

async function getImages(token, fileKey, nodeIds, format = 'png') {
  const url = new URL(`${FIGMA_API_BASE}/images/${fileKey}`)
  url.searchParams.set('ids', nodeIds.join(','))
  url.searchParams.set('format', format)
  const res = await fetch(url.toString(), { headers: { 'X-Figma-Token': token } })
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`)
  const data = await res.json()
  if (data.err) throw new Error(data.err)
  return data.images ?? {}
}

async function main() {
  const token = process.env.FIGMA_ACCESS_TOKEN
  if (!token) {
    console.error('Укажите FIGMA_ACCESS_TOKEN (Figma → Settings → Personal access tokens)')
    process.exit(1)
  }

  const args = process.argv.slice(2)
  const urlArg = args.find((a) => a.startsWith('http'))
  const wantImages = args.includes('--images')
  const outDir = args.find((a) => a.startsWith('--out='))?.slice('--out='.length) ?? null
  const format = args.find((a) => a.startsWith('--format='))?.slice('--format='.length) ?? 'png'

  if (!urlArg) {
    console.log(`
Использование:
  FIGMA_ACCESS_TOKEN=<token> node scripts/figma-fetch.mjs <Figma URL> [--images] [--out=./public/figma] [--format=png|jpg|svg]

Пример:
  FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs "https://www.figma.com/design/sPIpPKGv8OJLewauLdpkeE/Algoaccelerator?node-id=96-15318" --images --out=./public/partners
`)
    process.exit(1)
  }

  const { fileKey, nodeId } = parseFigmaUrl(urlArg)
  if (!fileKey) {
    console.error('Не удалось извлечь file key из URL')
    process.exit(1)
  }

  const nodeIds = nodeId ? [nodeId] : []

  try {
    if (nodeIds.length > 0) {
      const nodes = await getFileNodes(token, fileKey, nodeIds)
      console.log(JSON.stringify(nodes, null, 2))
    } else {
      const res = await fetch(`${FIGMA_API_BASE}/files/${fileKey}`, {
        headers: { 'X-Figma-Token': token },
      })
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`)
      const file = await res.json()
      console.log(JSON.stringify({ name: file.name, document: file.document }, null, 2))
    }

    if (wantImages && nodeIds.length > 0) {
      const images = await getImages(token, fileKey, nodeIds, format)
      const fs = await import('fs')
      const path = await import('path')
      const dir = outDir ?? process.cwd()
      for (const [id, imageUrl] of Object.entries(images)) {
        if (!imageUrl) continue
        const buf = await fetch(imageUrl).then((r) => r.arrayBuffer())
        const name = `figma-${id.replace(/:/g, '-')}.${format}`
        const filePath = path.join(dir, name)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(filePath, Buffer.from(buf))
        console.error(`Saved: ${filePath}`)
      }
    }
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}

main()
