/* global URL */
import { readFile } from 'node:fs/promises'
import { data, save } from './collect.mjs'

const read = async file => {
  try {
    const bytes = await readFile(new URL(file, data))
    const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf16le' : 'utf8'
    return bytes.toString(encoding).replace(/^\uFEFF/, '')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return null
  }
}
const exit = JSON.parse(await read('validation-exit.json'))
const e2e = JSON.parse(await read('e2e.json'))
const crossBrowser = JSON.parse(await read('cross-browser.json'))
const build = await read('build-after.txt')
const uploadsBefore = JSON.parse(await read('uploads-before.json'))?.allRegularFiles?.sha256
const uploadsAfter = JSON.parse(await read('uploads-after.json'))?.allRegularFiles?.sha256
const cases = {}
for (const name of ['unit', 'projects']) {
  const output = await read(name + '.txt')
  cases[name] = output ? {
    passed: Number(output.match(/^(?:#|ℹ) pass (\d+)/m)?.[1] ?? 0),
    failed: Number(output.match(/^(?:#|ℹ) fail (\d+)/m)?.[1] ?? 0),
  } : null
}
await save('test-results.json', { expectedGlobal: 79, commands: exit, ...cases,
  build: { log: 'build-after.txt', completedClientAndPrerender: (build?.match(/✓ built in/g)?.length ?? 0) >= 2 },
  endToEnd: e2e?.stats ?? null, crossBrowser: crossBrowser?.stats ?? null,
  uploadsMatch: uploadsBefore && uploadsAfter ? uploadsBefore === uploadsAfter : null,
})
