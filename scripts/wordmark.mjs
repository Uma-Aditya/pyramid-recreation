import { PYRAMID_LETTERS, FLOWER_PATHS, INNOVATIONS_LETTERS } from '../src/data/logoData.js'

// Reuse the artwork as one cacheable asset across all six pages.
const paths = list => list.map(d => '<path d="' + d.replace(/\d+\.\d+/g, n => String(Math.round(Number(n) * 10) / 10)) + '"/>').join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 1537 580" stroke-linejoin="round" stroke-linecap="round">
  <g fill="#4169e1" stroke="#4169e1" stroke-width="4">${paths(PYRAMID_LETTERS.flatMap(l => l.paths))}</g>
  <g fill="#b83729" stroke="#b83729" stroke-width="2.5">${paths(FLOWER_PATHS)}${paths(INNOVATIONS_LETTERS.flatMap(l => l.paths))}</g>
</svg>`
const fileName = 'pyramid-wordmark.svg'
export const wordmark = {
  name: 'pyramid-wordmark',
  configureServer(server) {
    server.middlewares.use('/' + fileName, (_, res) => {
      res.setHeader('Content-Type', 'image/svg+xml')
      res.end(svg)
    })
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName, source: svg })
  }
}
