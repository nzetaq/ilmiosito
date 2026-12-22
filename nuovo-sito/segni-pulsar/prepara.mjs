// Dopo npm run build, eseguire node nuovo-sito/segni-pulsar/prepara.mjs.
// Servire questa cartella su localhost. Solo la copia in dist/ viene adattata.
import { cpSync, readFileSync, writeFileSync } from 'node:fs'

const sito = new URL('../../dist/', import.meta.url)
const copia = new URL('dist/', import.meta.url)
const home = readFileSync(new URL('index.html', sito), 'utf8')
cpSync(sito, copia, {recursive:true})
writeFileSync(new URL('index.html', copia), home
  .replace('<meta name="analisi-codice" content="nzetaq">','<meta name="robots" content="noindex">')
  .replace('</head>',`  <link rel="stylesheet" href="../anteprima.css">
  <link rel="stylesheet" href="../segni.css">
</head>`)
  .replace('</body>', `  <script src="../segni.js"></script>
  <script src="../anteprima.js"></script>
</body>`))
