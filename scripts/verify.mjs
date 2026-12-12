import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const root = fileURLToPath(new URL('../dist/', import.meta.url))
const html = await readFile(resolve(root, 'index.html'), 'utf8')
const imports = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports
const files = await readdir(root)
for (const name of files) {
  const file = resolve(root, name)
  if (name.endsWith('.js')) execFileSync(process.execPath, ['--check', file])
  if (/\.(js|html|css)$/.test(name) && !['three.js', 'GLTFLoader.js', 'BufferGeometryUtils.js'].includes(name)) {
    const text = await readFile(file, 'utf8')
    const refs = [...text.matchAll(/(?:['"`])((?:\.\/)?[\w./-]+\.(?:glb|bin|webp|jpg|png|js|css))(?:['"`])/g)]
    for (const [, ref] of refs) await stat(resolve(dirname(file), imports[ref] || ref))
  }
  if (name.endsWith('.glb')) {
    const buffer = await readFile(file)
    if (buffer.toString('ascii', 0, 4) !== 'glTF' || buffer.readUInt32LE(4) !== 2 || buffer.readUInt32LE(8) !== buffer.length) throw new Error(`Invalid GLB ${name}`)
  }
}
await stat(resolve(root, 'index.html'))
console.log(`Verified ${files.length} assets, JavaScript syntax, local references and GLB containers.`)
