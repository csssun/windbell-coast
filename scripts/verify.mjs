import {gunzipSync} from 'node:zlib'
import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const root = fileURLToPath(new URL('../dist/', import.meta.url))
const html = await readFile(resolve(root, 'index.html'), 'utf8')
const imports = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports
const files = await readdir(root)
for(let i=0;i<16;i++) files.push('travelers/'+String(i).padStart(2,'0')+'.glb.gz')
await stat(resolve(root, 'atelier.html'))
for (const name of files) {
  const file = resolve(root, name)
  if (name.endsWith('.js')) execFileSync(process.execPath, ['--check', file])
  if (/\.(js|html|css)$/.test(name) && !['three.js', 'GLTFLoader.js', 'BufferGeometryUtils.js'].includes(name)) {
    const text = await readFile(file, 'utf8')
    if(name==='atelier.html'){
      const source=text.match(/<script type="module">([\s\S]+?)<\/script>/)?.[1]
      if(!source)throw new Error('Missing atelier module')
      execFileSync(process.execPath,['--input-type=module','--check'],{input:source})
    }
    const refs = [...text.matchAll(/(?:['"`])((?:\.\/)?[\w./-]+\.(?:glb|bin|webp|jpg|png|js|css))(?:['"`])/g)]
    for (const [, ref] of refs) await stat(resolve(dirname(file), imports[ref] || ref))
  }
  if (/\.glb(\.gz)?$/.test(name)) {
    const raw = await readFile(file)
    const buffer = name.endsWith(".gz") ? gunzipSync(raw) : raw
    if (buffer.toString('ascii', 0, 4) !== 'glTF' || buffer.readUInt32LE(4) !== 2 || buffer.readUInt32LE(8) !== buffer.length) throw new Error(`Invalid GLB ${name}`)
  }
}
await stat(resolve(root, 'index.html'))
console.log(`Verified ${files.length} assets, JavaScript syntax, local references and GLB containers.`)
