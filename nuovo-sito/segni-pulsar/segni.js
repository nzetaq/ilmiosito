// Disegni nello stesso spazio di 100 × 100. I riferimenti SVG sono
// locali a ciascuna istanza, anche quando il marchio è ripetuto in testata.
function orbita(id) {
  const lama = 'M46 7C74 9 91 29 89 53C87 80 55 96 29 78L15 92Q12 95 9 92L7 90Q4 87 7 84L22 69L19 65L25 59C42 78 71 70 75 49C78 32 65 15 46 7Z'
  return `
    <defs>
      <linearGradient id="${id}-a" x1="0" y1=".8" x2="1" y2=".2">
        <stop class="az"/><stop offset=".55" class="ciano"/><stop offset="1" class="ghiaccio"/>
      </linearGradient>
      <linearGradient id="${id}-b" x2=".95" y2="1">
        <stop class="ghiaccio"/><stop offset=".45" class="azzurro"/><stop offset="1" class="lilla"/>
      </linearGradient>
      <mask id="${id}-taglio">
        <rect width="100" height="100" fill="white"/>
        <path d="${lama}" fill="black" stroke="black" stroke-width="6.4"/>
      </mask>
    </defs>
    <g class="satellite-logo">
      <circle cx="50" cy="50" r="48" stroke="url(#${id}-b)" stroke-width="1.25" opacity=".37"/>
      <path d="M2 50A48 48 0 0 1 50 2" stroke="url(#${id}-a)" stroke-width="1.6"/>
      <circle cx="50" cy="2" r="7" fill="var(--accent)" opacity=".2"/>
      <circle cx="50" cy="2" r="3.3" fill="var(--scintilla)"/>
    </g>
    <path mask="url(#${id}-taglio)" fill="url(#${id}-b)"
      d="M11 36L31 16H51L34 33L89 85Q91 87 89 89L85 93Q83 95 81 93L26 40L20 46Z"/>
    <path fill="url(#${id}-a)" d="${lama}"/>
    <path stroke="var(--scintilla)" stroke-width="1.1" opacity=".75"
      d="M56 10C98 23 98 75 57 84M12 36L32 16.7H49"/>
  `
}

function forgia(id) {
  const martello = 'M4 35L31 8H52L34 26L93 85V94H82L26 38L17 47Z'
  return `
    <defs>
      <linearGradient id="${id}-lama" x1="0" y1="0" x2=".85" y2="1">
        <stop class="rosa"/><stop offset=".55" class="fuoco"/><stop offset="1" class="porpora"/>
      </linearGradient>
      <linearGradient id="${id}-ferro" x1="0" y1="0" x2=".95" y2=".7">
        <stop class="ardore"/><stop offset=".56" class="rosso"/><stop offset="1" class="fuoco"/>
      </linearGradient>
      <mask id="${id}-taglio">
        <rect width="100" height="100" fill="white"/>
        <path class="battuta" d="${martello}" fill="black" stroke="black" stroke-width="6" stroke-linejoin="round"/>
      </mask>
    </defs>
    <g mask="url(#${id}-taglio)">
      <path fill="url(#${id}-lama)" d="M67 3L83 15L96 39L93 65L65 91L40 88L29 81L15 95L4 84L20 68L17 64L25 56L42 69L60 67L74 53L74 35L75 20Z"/>
      <path fill="var(--riflesso)" opacity=".73" d="M67 3L83 15L96 39L77 22Z"/>
      <path fill="var(--ombra)" opacity=".38" d="M77 22L96 39L93 65L86 47L74 53L74 35Z"/>
      <path fill="var(--riflesso)" opacity=".38" d="M74 53L86 47L60 78L36 78L17 64L25 56L42 69L60 67Z"/>
      <path fill="var(--ombra)" opacity=".55" d="M4 84L20 68L29 75L10 90ZM40 88L65 91L60 78L36 78Z"/>
      <path stroke="var(--bg)" stroke-width="2" d="M10 74L24 88M7 79L20 92"/>
    </g>
    <g class="battuta">
      <path fill="url(#${id}-ferro)" d="${martello}"/>
      <path fill="var(--ombra)" opacity=".45" d="M26 38L30 34L88 91L93 85V94H82Z"/>
      <path fill="var(--riflesso)" opacity=".82" d="M4 35L31 8H52L34 15Z"/>
      <path fill="var(--ombra)" opacity=".48" d="M17 47L17 36L34 15L52 8L34 26L26 38Z"/>
      <path fill="var(--riflesso)" opacity=".75" d="M34 26L93 85L86 82L32 29Z"/>
    </g>
    <path class="scorie" stroke="var(--brace)" stroke-width="2.3" d="M5 45L1 50M11 50L8 57M2 40L-4 42"/>
  `
}

function filamenti(id) {
  // Le curve si aprono a ventaglio sul dorso della lama e si
  // ricongiungono in punta. Il passo della luce varia fra i fili.
  const fili = Array.from({length: 7}, (_, i) => {
    const d = `M43 5 C${69+i*3} ${19-i*2} ${83+i*3} ${39+i*2} ${66+i*3} ${61+i*1.35} C${56+i*2.7} ${74+i*2} ${38+i} ${75+i*3.3} ${23-i*.55} ${58+i*1.85}`
    return `<path d="${d}" stroke-width="${i===0||i===6?2.45:1.35}"/>
      <path d="${d}" class="onde onda-${i%3}" stroke="var(--scintilla)" stroke-width="1.7" pathLength="100"/>`
  }).join('')
  return `
    <defs>
      <linearGradient id="${id}-onde" gradientUnits="userSpaceOnUse" x1="18" y1="76" x2="80" y2="13">
        <stop class="ciano"/><stop offset=".46" class="az"/><stop offset=".8" class="lilla"/><stop offset="1" class="rosa"/>
      </linearGradient>
      <mask id="${id}-taglio">
        <rect width="100" height="100" fill="white"/>
        <path d="M32 32L89 89" stroke="black" stroke-width="20"/>
      </mask>
    </defs>
    <path stroke="var(--accent)" stroke-width="3.8" d="M32 75L14 93L7 86L24 69"/>
    <g stroke="url(#${id}-onde)" mask="url(#${id}-taglio)">${fili}</g>
    <g stroke-linejoin="round" stroke-linecap="round">
      <path d="M9 35L29 15H48L18 45ZM28 35L84 91L91 84L35 28" stroke="var(--accent)" stroke-width="4.3"/>
      <path d="M9 35L29 15H48L18 45ZM28 35L84 91L91 84L35 28" stroke="var(--scintilla)" class="onde" pathLength="100" stroke-width="3"/>
    </g>
    <path class="stella" fill="var(--scintilla)" d="M56 20Q57 30 66 31Q57 32 56 42Q55 32 46 31Q55 30 56 20"/>
  `
}

// Pulsar. Tre nervature si aprono dalla punta verso il manico pieno.
// Il satellite e la scia sulla lama condividono un unico periodo.
function eclissi(id) {
  const coste = [
    'M46 7C79 12 95 36 85 61C75 86 43 90 23 71',
    'M46 7C77 14 90 37 80 59C70 81 44 85 24 66',
    'M46 7C75 17 85 38 75 57C65 76 45 80 25 61'
  ]
  return `
    <defs>
      <linearGradient id="${id}-lama" gradientUnits="userSpaceOnUse" x1="30" y1="85" x2="77" y2="10">
        <stop class="ciano"/><stop offset=".46" class="azzurro"/><stop offset=".79" class="lilla"/><stop offset="1" class="rosa"/>
      </linearGradient>
      <linearGradient id="${id}-ferro" x1=".2" y1="0" x2=".95" y2=".9">
        <stop class="ghiaccio"/><stop offset=".48" class="ciano"/><stop offset="1" class="azzurro"/>
      </linearGradient>
      <mask id="${id}-taglio">
        <rect width="100" height="100" fill="white"/>
        <path d="M80 59C70 81 44 85 24 66" stroke="black" stroke-width="21"/>
      </mask>
    </defs>
    <g class="satellite-logo">
      <circle cx="50" cy="50" r="48" stroke="url(#${id}-lama)" stroke-width="1.45" opacity=".52"/>
      <path d="M2 50A48 48 0 0 1 50 2" stroke="url(#${id}-ferro)" stroke-width="1.65"/>
      <circle cx="50" cy="2" r="6.8" fill="var(--accent)" opacity=".22"/>
      <path fill="var(--scintilla)" d="M50 -6Q51 1 58 2Q51 3 50 10Q49 3 42 2Q49 1 50 -6"/>
      <circle cx="50" cy="2" r="2.6" fill="var(--scintilla)"/>
    </g>
    <g mask="url(#${id}-taglio)">
      <path fill="url(#${id}-ferro)" d="M10 36L31 15H50L34 31L90 86L83 93L26 39L19 46Z"/>
      <path d="M13 36L32 17H44" stroke="var(--scintilla)" stroke-width="1.5"/>
    </g>
    <path d="M25 59L37 71L14 94L6 86L23 69L20 66Z" fill="var(--ciano)"/>
    <g stroke="url(#${id}-lama)" stroke-linecap="round">
      ${coste.map((d,i)=>`<path d="${d}" stroke-width="${i===1?2.45:3.4}"/>
        <path d="${d}" pathLength="100" class="riflusso onda-${i}" stroke="var(--scintilla)" stroke-width="2.1"/>`).join('')}
    </g>
  `
}

// Un profilo inciso, con il codolo rastremato, per i marchi editoriali.
const ferro = 'M6 35L27 14L46 12L45 16L32 30L86 81Q94 86 89 91Q85 95 80 89L25 37L16 46Z'
const falce = 'M41 3C74 5 96 24 94 52C92 83 55 96 29 77L20 86Q19 94 10 95L4 89Q4 81 13 79L22 70L18 64L24 58C49 82 79 66 78 43Q77 16 41 3Z'
function incisione(id, inchiostro) {
  return `
    <mask id="${id}-intaglio">
      <rect width="100" height="100" fill="white"/>
      <path fill="black" stroke="black" stroke-width="5.5" d="${falce}"/>
    </mask>
    <g fill="${inchiostro}">
      <path mask="url(#${id}-intaglio)" d="${ferro}"/>
      <path d="${falce}"/>
    </g>`
}

function alba(id) {
  return `
    <defs>
      <mask id="${id}-orizzonte">
        <path fill="white" d="M0 -8H100V56H0Z"/>
        <g stroke="black">
          ${[29,36,43,50].map((y,i)=>`<path d="M0 ${y}H100" stroke-width="${1+i*.7}"/>`).join('')}
          <path d="${falce}" stroke-width="5" fill="black"/>
          <path d="${ferro}" stroke-width="5" fill="black"/>
        </g>
      </mask>
    </defs>
    <g mask="url(#${id}-orizzonte)">
      <circle class="sole-rosso" cx="48" cy="43" r="38" fill="var(--accent)"/>
    </g>
    ${incisione(id, 'var(--ink)')}
  `
}

function folio(id) {
  return `
    <g transform="translate(18 -1) scale(.64)">${incisione(id,'var(--accent)')}</g>
    <g fill="var(--ink)">
      <path d="M1 71Q26 71 48 86V98Q27 84 1 84ZM99 71Q74 71 52 86V98Q73 84 99 84Z"/>
      <path class="pagine" d="M8 62Q33 64 48 82Q27 70 8 68ZM92 62Q67 64 52 82Q73 70 92 68Z"/>
    </g>`
}

function sigillo(id) {
  return `
    <circle cx="50" cy="50" r="39" fill="var(--accent)"/>
    <g class="bordo-tipografico" stroke="var(--accent)">
      <circle cx="50" cy="50" r="47" stroke-width="1.55"/>
      <circle cx="50" cy="50" r="43" stroke-width="2.75" stroke-dasharray="1 3.5"/>
      ${[0,90,180,270].map(a=>`<g transform="rotate(${a} 50 50)">
        <path stroke="var(--bg)" stroke-width="3" fill="var(--accent)" paint-order="stroke" d="M50 0L55 6L50 12L45 6Z"/>
      </g>`).join('')}
    </g>
    <g transform="translate(20 18) scale(.60)">${incisione(id,'var(--bg)')}</g>`
}

// Manifesto. La fascia scura rimane identica nei due temi.
function raggi(id) {
  const disco = 'M46 3A42 42 0 1 1 16.3 74.7L27.6 63.4C60 85 98 32 46 3Z'
  return `
    <defs>
      <mask id="${id}-raggi">
        <path d="${disco}" fill="white"/>
        <g class="turbina" fill="black">${Array.from({length:24},(_,i)=>
          `<path transform="rotate(${i*15} 46 45)" d="M37 -6H44L53 42Z"/>`).join('')}</g>
      </mask>
      <mask id="${id}-manico">
        <rect width="100" height="100" fill="white"/>
        <path d="${disco}" fill="black" stroke="black" stroke-width="7"/>
        <rect width="63" height="43" fill="white"/>
      </mask>
    </defs>
    <path mask="url(#${id}-manico)" d="M4 35L29 10H54L35 29L94 84L84 95L25 39L17 47Z" fill="var(--avorio)"/>
    <g fill="var(--arancio)">
      <path d="M27.6 63.4L39 74.8L17 96.8L5.6 85.4Z"/>
      <path d="${disco}" mask="url(#${id}-raggi)"/>
    </g>`
}

function blocco(id) {
  const taglio = 'M6 34L31 9H54L36 27L92 83V92H80L25 38L17 46Z'
  return `
    <defs>
      <mask id="${id}-matrice">
        <rect width="100" height="100" fill="white"/>
        <path d="M42 43L91 92" stroke="black" stroke-width="22"/>
      </mask>
    </defs>
    <g class="registro">
      <path fill="var(--arancio)" d="M0 0H100V100H0Z"/>
      <path fill="var(--carbone)" d="M62 6C93 16 105 53 80 79Q57 102 29 81L15 95L4 84L19 69L15 62L25 54C50 84 96 48 62 6Z" mask="url(#${id}-matrice)"/>
    </g>
    <path fill="var(--avorio)" d="${taglio}"/>`
}

function leva() {
  return `
    <g fill="var(--arancio)">
      <path d="M55 5A42 42 0 1 1 17.3 76.7L29.3 64.7A25 25 0 1 0 55 22Z"/>
      <path d="M29.3 64.7L41.3 76.7L20 98L8 86Z"/>
    </g>
    <g class="leva-ferro">
      <path stroke="var(--carbone)" stroke-width="7" paint-order="stroke" fill="var(--avorio)"
        d="M2 35L35 2L48 15L37 26L96 85L85 96L26 37L15 48Z"/>
    </g>`
}

const prove = { orbita, forgia, filamenti, eclissi, alba, folio, sigillo, raggi, blocco, leva }
function marchio(nome, posto) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'sigillo ' + nome)
  svg.setAttribute('viewBox', '0 0 100 100')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = prove[nome](nome + '-' + posto)
  return svg
}
