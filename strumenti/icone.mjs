import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

// Il contenitore ICO racchiude un PNG per dimensione. Ogni voce del
// suo indice specifica le dimensioni, la lunghezza e l'inizio del PNG.
function ico(immagini) {
  const indice = Buffer.alloc(6 + immagini.length * 16)
  indice.writeUInt16LE(1, 2)
  indice.writeUInt16LE(immagini.length, 4)
  let inizio = indice.length
  for (const [i, { data, info }] of immagini.entries()) {
    const voce = 6 + i * 16
    indice[voce] = info.width
    indice[voce + 1] = info.height
    indice.writeUInt16LE(1, voce + 4)
    indice.writeUInt16LE(32, voce + 6)
    indice.writeUInt32LE(data.length, voce + 8)
    indice.writeUInt32LE(inizio, voce + 12)
    inizio += data.length
  }
  return Buffer.concat([indice, ...immagini.map(({ data }) => data)])
}

export async function generaIcone(output) {
  const marchio = sharp('src/assets/img/favicon.svg', { density: 576 })
  const png = lato => marchio.clone().resize(lato, lato).png()
  // Le coordinate di puntamento rimangono in pixel CSS anche sugli schermi Retina.
  const cursori = [
    'pulsar-cursore', 'pulsar-cursore-link', 'pulsar-cursore-testo',
    'pulsar-cursore-aperta', 'pulsar-cursore-presa'
  ].flatMap(nome => {
    const disegno = sharp(`src/assets/img/${nome}.svg`, { density: 288 })
    return [1, 2].map(scala => disegno.clone().resize(28 * scala).png()
      .toFile(join(output, 'assets/img', `${nome}${scala === 2 ? '-2x' : ''}.png`)))
  })
  const piccole = await Promise.all([16, 32, 48].map(lato =>
    png(lato).toBuffer({ resolveWithObject: true })
  ))
  await Promise.all([
    ...cursori,
    writeFile(join(output, 'favicon.ico'), ico(piccole)),
    png(180).flatten({ background: '#050912' }).toFile(join(output, 'apple-touch-icon.png')),
    png(192).toFile(join(output, 'assets/img/pulsar-192.png')),
    png(512).toFile(join(output, 'assets/img/pulsar-512.png'))
  ])
}
