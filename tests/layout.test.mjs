import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile,access} from 'node:fs/promises'
import {dirname,join} from 'node:path'

test('keep application modules in source folders and tools in their own directories', async () => {
  const files = await readdir('.', {withFileTypes:true})
  const loose = files.filter(f => f.isFile() && /\.(?:[cm]?js|css)$/.test(f.name) && !/\.config\.[cm]?js$/.test(f.name))
  assert.deepEqual(loose.map(f => f.name), [])
})

test('resolve relative module references, including dynamic imports and worker URLs', async () => {
  for (const dir of ['src','tests','benchmarks','scripts']) {
    for (const name of await readdir(dir, {recursive:true})) {
      if (!/\.[cm]?js$/.test(name)) continue
      const path = join(dir,name)
      const source = await readFile(path,'utf8')
      for (const [,relative] of source.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+?)['"]/g)) {
        await access(join(dirname(path),relative))
      }
    }
  }
})
