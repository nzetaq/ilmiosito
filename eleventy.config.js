import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sintesi } from './strumenti/sintesi.mjs';
import { creaEdizione } from './strumenti/edizione.mjs';
import { generaIcone } from './strumenti/icone.mjs';

const MESI = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
];

/* I mesi in inglese servono soltanto alle date che stanno accanto a un
   titolo tradotto — un articolo, una poesia. Le date dei pezzi che
   restano in italiano non li incontrano: là la data appartiene al
   pezzo, come la sua prima riga. */
const MESI_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Scompone una data testuale "AAAA-MM" oppure "AAAA-MM-GG".
 * Le date restano stringhe (mai oggetti Date) per non incorrere
 * negli slittamenti di fuso orario in fase di formattazione.
 */
function scomponi(data, mesi = MESI) {
  const [anno, mese, giorno] = String(data).split('-');
  return {
    anno,
    mese: mesi[Number(mese) - 1] || '',
    giorno: giorno ? String(Number(giorno)) : null
  };
}

/** "2026-03" → "Marzo 2026"; "2026-05-01" → "1 Maggio 2026". */
function esteso(data) {
  const { anno, mese, giorno } = scomponi(data);
  return giorno ? `${giorno} ${mese} ${anno}` : `${mese} ${anno}`;
}

/** Lo stesso, all'inglese: "1 May 2026" — il giorno prima del mese,
    come si scrive in Gran Bretagna e come si legge senza ambiguità. */
function estesoEn(data) {
  const { anno, mese, giorno } = scomponi(data, MESI_EN);
  return giorno ? `${giorno} ${mese} ${anno}` : `${mese} ${anno}`;
}

/* ── L'impronta dei moduli ──
   Il JavaScript del sito non è un file solo: è un modulo d'ingresso
   che ne importa una dozzina. L'impronta nell'indirizzo protegge
   l'ingresso — cambia lui, cambia il suo indirizzo — ma gli `import`
   scritti dentro di lui puntano a file senza impronta, e su GitHub
   Pages quei file restano in cache dieci minuti.

   È bastato per far comparire il difetto che l'impronta doveva
   impedire, e in una forma peggiore: cambiando `tema.js` senza toccare
   `main.js`, l'indirizzo dell'ingresso *non cambiava*, e un browser
   poteva servirsi dell'intero giro dalla propria cache — pagina nuova,
   moduli vecchi. I pulsanti della veste erano lì, disegnati dal foglio
   nuovo, e non rispondevano, perché il modulo che li anima era quello
   di prima.

   Il rimedio è trattare i moduli come un pezzo solo: una sola impronta
   per tutti, calcolata su tutti, e scritta sia nell'indirizzo
   dell'ingresso sia in ogni `import` che compare nei file pubblicati.
   Se cambia un modulo qualunque cambia l'indirizzo di tutti, e nessuna
   copia vecchia può rispondere per la nuova. Ricaricare l'intero giro
   per una virgola in un modulo costa poche decine di kilobyte, una
   volta per pubblicazione: è il prezzo giusto per non avere mai più
   una pagina che si contraddice.

   `join` e non una stringa: il percorso lo compone il sistema. */
const MODULI = 'src/assets/js';

function improntaModuli() {
  const somma = createHash('sha256');
  // In ordine, sempre: la stessa cartella deve dare la stessa impronta
  // a ogni compilazione, e l'ordine con cui il sistema elenca i file
  // non è una garanzia.
  for (const nome of readdirSync(MODULI).filter((n) => n.endsWith('.js')).sort()) {
    somma.update(nome).update(readFileSync(join(MODULI, nome)));
  }
  return somma.digest('hex').slice(0, 8);
}

/* Gli `import` dei file pubblicati, riscritti con l'impronta del giro.
   Si tocca solo ciò che è davvero un modulo — quel che segue `from`,
   `import` o `import(` ed è un percorso relativo a un `.js` — e mai
   due volte lo stesso, perché un indirizzo che porta già un'impronta
   viene lasciato stare. */
const SPECIFICATORE = /\b(from|import)(\s*\(\s*|\s+)(['"])(\.[^'"?]+\.js)\3/g;

function firmaGliImport(cartella, impronta) {
  for (const nome of readdirSync(cartella).filter((n) => n.endsWith('.js'))) {
    const percorso = join(cartella, nome);
    const testo = readFileSync(percorso, 'utf8');
    const firmato = testo.replace(
      SPECIFICATORE,
      (intero, parola, mezzo, virgoletta, percorsoModulo) =>
        `${parola}${mezzo}${virgoletta}${percorsoModulo}?v=${impronta}${virgoletta}`
    );
    if (firmato !== testo) writeFileSync(percorso, firmato);
  }
}

export default function (eleventyConfig) {
  // ── Copia diretta degli asset statici ──
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });

  // Il CNAME resta nella radice del repository: è da lì che GitHub
  // legge il dominio personalizzato. Di qui viene solo copiato nel
  // sito compilato, perché serve anche dentro l'artefatto pubblicato.
  eleventyConfig.addPassthroughCopy({ CNAME: 'CNAME' });

  eleventyConfig.addWatchTarget('src/assets/');

  // ── Impronta per la Content Security Policy ──
  // I due blocchi inline della pagina — lo script che decide tema e
  // sezione, e lo stile di riserva senza JavaScript — sono dichiarati
  // nella policy per impronta invece che con 'unsafe-inline'. Così il
  // browser esegue esattamente quei due, e nient'altro che venisse
  // iniettato nella pagina. L'impronta si ricalcola a ogni
  // compilazione, quindi resta valida anche cambiando quel codice.
  const impronta = (testo) => {
    const somma = createHash('sha256').update(String(testo), 'utf8').digest('base64');
    return `'sha256-${somma}'`;
  };
  eleventyConfig.addFilter('impronta', impronta);

  // ── Le stesse impronte, per una pagina scritta altrove ──
  // Le pagine dei mazzi arrivano come documenti completi, con i loro
  // blocchi inline: qui si trovano tutti e se ne dà l'impronta, pronta
  // per la policy. Uno script con `src` non è inline e resta fuori.
  // L'impronta si calcola sul testo come lo legge il browser, che
  // riduce ogni a capo a `\n` prima di calcolare la propria: un file
  // salvato con gli a capo di Windows non deve spegnere la pagina.
  const INLINE = {
    script: /<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script\s*>/gi,
    style: /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi
  };
  eleventyConfig.addFilter('impronteInline', (html, tag) => {
    return [...String(html).matchAll(INLINE[tag])]
      .map((blocco) => impronta(blocco[1].replace(/\r\n?/g, '\n')))
      .join(' ');
  });

  // Mette `aggiunta` in testa al documento: subito dopo la dichiarazione
  // dei caratteri, se c'è, altrimenti in cima a <head>. Prima di ogni
  // altra cosa, perché una policy vale solo per ciò che la segue. Se il
  // documento non ha un <head> la compilazione si ferma: pubblicarlo
  // senza policy sarebbe peggio che non pubblicarlo.
  eleventyConfig.addFilter('inTesta', (html, aggiunta) => {
    const testo = String(html);
    const punto = /<meta\s+charset[^>]*>/i.exec(testo) || /<head\b[^>]*>/i.exec(testo);
    if (!punto) throw new Error('inTesta: il documento non ha un <head> in cui scrivere.');
    const dopo = punto.index + punto[0].length;
    return `${testo.slice(0, dopo)}\n${String(aggiunta).trim()}${testo.slice(dopo)}`;
  });

  // ── Impronta di un file, da mettere nel suo indirizzo ──
  //
  // GitHub Pages dichiara `max-age=600` e non permette di cambiarlo: per
  // dieci minuti un browser può tenersi un file e chiederne un altro. È
  // successo davvero — rinominate le classi dell'intestazione, chi aveva
  // il foglio di stile vecchio in cache lo ha accoppiato all'HTML nuovo,
  // e le regole che nascondono le intestazioni alternative non
  // combaciavano più con i nomi usati nella pagina: comparivano tutte
  // insieme, su ogni sezione.
  //
  // Con l'impronta nell'indirizzo il problema non è più possibile: se il
  // foglio cambia cambia il suo indirizzo, e nessuna copia vecchia può
  // rispondere per la nuova. Non si tratta di svuotare la cache, ma di
  // rendere impossibile che due file in disaccordo si incontrino.
  eleventyConfig.addFilter('versione', (percorso) => {
    // Volutamente senza rete di protezione: se il percorso è sbagliato è
    // meglio che la compilazione si fermi, invece di pubblicare pagine
    // che tornano silenziosamente a essere fragili.
    return createHash('sha256').update(readFileSync(percorso)).digest('hex').slice(0, 8);
  });

  // L'ingresso del JavaScript porta l'impronta di tutti i moduli e non
  // solo la propria: vedi `improntaModuli` in cima al file.
  eleventyConfig.addFilter('versioneModuli', () => improntaModuli());

  // Gli `import` dentro i file pubblicati vanno firmati dopo che la
  // copia diretta li ha messi al loro posto — prima non esistono.
  eleventyConfig.on('eleventy.after', async ({ dir }) => {
    firmaGliImport(join(dir.output, 'assets', 'js'), improntaModuli());
    await generaIcone(dir.output);
  });

  // ── Filtri per le date ──
  eleventyConfig.addFilter('mese', (data) => scomponi(data).mese);
  eleventyConfig.addFilter('anno', (data) => scomponi(data).anno);

  eleventyConfig.addFilter('dataEstesa', esteso);

  // Le stesse date per chi legge il sito in inglese: vedi MESI_EN.
  eleventyConfig.addFilter('meseEn', (data) => scomponi(data, MESI_EN).mese);
  eleventyConfig.addFilter('dataEstesaEn', estesoEn);
  eleventyConfig.addFilter('edizione', (voci, site) => creaEdizione(voci, site, esteso, estesoEn));

  /* Le prime righe di un testo, spogliate dei segni del Markdown.
     Serve al feed e alle descrizioni delle pagine singole; la
     lunghezza cambia secondo il posto in cui finiscono. */
  eleventyConfig.addFilter('sintesi', (testo, limite) => sintesi(testo, limite));

  /* Il momento di una voce, in millisecondi, per ordinarla fra le
     altre. `istante` quando c'è — porta l'ora e il fuso di chi ha
     scritto — altrimenti `data`, che è il giorno soltanto, o il mese
     soltanto negli articoli. Quel che non si sa datare va in fondo. */
  const quando = (voce) => {
    const momento = Date.parse((voce && voce.data && (voce.data.istante || voce.data.data)) || '');
    return Number.isNaN(momento) ? 0 : momento;
  };

  /* La data nella forma che i lettori di feed sanno leggere: RFC 822.
     `toUTCString` la produce già esatta, con GMT al posto del fuso —
     che lo standard ammette. */
  eleventyConfig.addFilter('dataRss', (valore) => {
    const momento = Date.parse(valore || '');
    return Number.isNaN(momento) ? '' : new Date(momento).toUTCString();
  });

  // ── Ordinamento ──
  // `campo` è una chiave del front matter; `decrescente` inverte l'ordine.
  eleventyConfig.addFilter('ordina', (voci, campo, decrescente = false) => {
    const ordinate = [...(voci || [])].sort((a, b) => {
      const x = a.data[campo];
      const y = b.data[campo];
      if (x === y) return 0;
      return x < y ? -1 : 1;
    });
    return decrescente ? ordinate.reverse() : ordinate;
  });

  // ── Ordine cronologico ──
  // Per le sezioni che si leggono dall'ultimo scritto in giù. Non basta
  // ordinare per `data`, che è il giorno soltanto: due pezzi dello
  // stesso giorno risulterebbero pari, e l'ultimo arrivato finirebbe
  // sotto al precedente per puro caso. Dove c'è, `istante` scioglie il
  // pareggio — porta con sé l'ora e il fuso di chi ha scritto.
  eleventyConfig.addFilter('cronologia', (voci) => {
    return [...(voci || [])].sort((a, b) => quando(b) - quando(a));
  });

  // ── Raggruppamenti ──
  // Raggruppa gli articoli per anno, preservando l'ordine ricevuto.
  eleventyConfig.addFilter('perAnno', (voci) => {
    const gruppi = [];
    for (const voce of voci || []) {
      const anno = scomponi(voce.data.data).anno;
      let gruppo = gruppi.find((g) => g.anno === anno);
      if (!gruppo) {
        gruppo = { anno, voci: [] };
        gruppi.push(gruppo);
      }
      gruppo.voci.push(voce);
    }
    return gruppi;
  });

  // Raggruppa per il campo `gruppo` (premi letterari, tipo di tesi…).
  // Titolo e link del gruppo vengono dalla prima voce che lo apre.
  //
  // I campi che finiscono in `En` sono l'inglese dell'impalcatura:
  // viaggiano accanto all'italiano perché la pagina possa mostrare
  // l'uno o l'altro senza ricompilare. Mancano dove non hanno senso —
  // il nome di un premio letterario è quello e basta.
  eleventyConfig.addFilter('perGruppo', (voci) => {
    const gruppi = [];
    for (const voce of voci || []) {
      const nome = voce.data.gruppo;
      let gruppo = gruppi.find((g) => g.nome === nome);
      if (!gruppo) {
        gruppo = {
          nome,
          nomeEn: voce.data.gruppoEn,
          url: voce.data.gruppoUrl,
          linkTesto: voce.data.gruppoLinkTesto,
          linkTestoEn: voce.data.gruppoLinkTestoEn,
          voci: []
        };
        gruppi.push(gruppo);
      }
      gruppo.voci.push(voce);
    }
    return gruppi;
  });

  // Elenco delle fonti presenti, senza ripetizioni: alimenta i pulsanti
  // di filtro, che così restano allineati agli articoli pubblicati.
  eleventyConfig.addFilter('fonti', (voci) => {
    const fonti = [];
    for (const voce of voci || []) {
      const { fonteId, fonte } = voce.data;
      // Un articolo uscito qui non ha testata, e una testata che non
      // c'è non merita un pulsante: sarebbe un filtro senza nome che
      // non filtra niente. Quegli articoli si vedono sotto «Tutti»,
      // che è la verità — non vengono da nessuna parte perché sono
      // già arrivati.
      if (!fonteId) continue;
      if (!fonti.some((f) => f.id === fonteId)) fonti.push({ id: fonteId, nome: fonte });
    }
    return fonti;
  });

  // La sezione a cui un pezzo appartiene, cercata per identificativo:
  // serve alle pagine singole per intitolare il collegamento di
  // ritorno con il nome giusto — «Poesie & Testi» e non «scritti». Il
  // nome resta scritto in un posto solo, site.json.
  eleventyConfig.addFilter('trovaSezione', (sezioni, id) => {
    return (sezioni || []).find((s) => s.id === id) || {};
  });

  // ── Testo di una poesia ──
  // Si legge il Markdown sorgente e non l'HTML reso, perché in una
  // poesia l'andare a capo è parte del testo: il Markdown unirebbe le
  // righe di una stessa strofa in un unico paragrafo. Il testo esce di
  // qui grezzo e viene mostrato con `white-space: pre-line`, così le
  // interruzioni restano quelle scritte nel file.
  eleventyConfig.addFilter('versi', (voce) => {
    return String((voce && voce.rawInput) || '')
      .replace(/<!--[\s\S]*?-->/g, '')  // le istruzioni per chi scrive
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  });

  // ── Indice per il ritrovamento ──
  // L'Intelligenza Artificiosa non genera le risposte: le ritrova fra i
  // testi di questo sito. L'indice si costruisce qui, una volta per
  // compilazione, e viene servito come file a parte: chi non interroga
  // l'oracolo non lo scarica nemmeno.

  // Il segnaposto non va indicizzato. Ritrovare Lorem ipsum sarebbe
  // peggio che non ritrovare nulla: l'oracolo risponderebbe in latino
  // finto a chi ha chiesto in italiano. Un pezzo che è ancora
  // riempitivo resta fuori da solo, senza doverlo scrivere altrove.
  const SEGNAPOSTO = /lorem ipsum|dolor sit amet|consectetur adipiscing/i;

  // Le sezioni da cui pescare, con l'ancora a cui rimandare il lettore.
  // `fuori` dice che il testo vero abita altrove: un articolo uscito
  // su una rivista sta là, e mandare chi cerca alla sezione che lo
  // elenca sarebbe un passaggio in più verso lo stesso posto. Per
  // tutto il resto la destinazione è qui — anche per le poesie, il cui
  // `gruppoUrl` porta alla pagina di un premio e non ai versi.
  const INDICIZZATE = [
    { tag: 'articoli', sezione: 'articoli', etichetta: 'Articoli', fuori: true },
    // Delle poesie si indicizzano titolo e nota, mai i versi: l'indice
    // è un file pubblico e leggibile: metterceli dentro vanificherebbe
    // la finestra che li mostra solo al passaggio del puntatore.
    { tag: 'scritti', sezione: 'scritti', etichetta: 'Poesie & Testi', riservato: true },
    { tag: 'tesi', sezione: 'tesi', etichetta: 'Tesi' }
  ];

  // Si legge `rawInput` — il Markdown sorgente, senza front matter — e
  // non `templateContent`. Quest'ultimo è l'HTML reso, e in questo punto
  // della compilazione non esiste ancora: Eleventy solleva «Tried to use
  // templateContent too early» per le voci non ancora attraversate,
  // e quali lo siano dipende dall'ordine in cui le incontra. L'indice
  // sarebbe risultato pieno per certe sezioni e vuoto per altre.
  function corpo(voce) {
    return String(voce.rawInput || '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')  // immagini
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // collegamenti: resta il testo
      .replace(/^[>#\s-]+/gm, ' ')             // citazioni, titoli, elenchi
      .replace(/[*_`]/g, '')                   // enfasi
      .replace(/\s+/g, ' ')
      .trim();
  }

  eleventyConfig.addFilter('indice', (collezioni) => {
    const voci = [];
    for (const { tag, sezione, etichetta, riservato, fuori } of INDICIZZATE) {
      for (const voce of collezioni[tag] || []) {
        const d = voce.data;
        const testo = riservato ? String(d.nota || '') : corpo(voce);
        if (SEGNAPOSTO.test(testo)) continue;

        voci.push({
          t: d.titolo || '',
          // Il titolo inglese, dove il pezzo ne dichiara uno: la
          // ricerca lo mostra a chi legge in inglese, e lo cerca in
          // entrambe le lingue. Manca dov'è già una traduzione
          // inutile — un titolo inglese, o un nome proprio.
          tEn: d.titoloEn || '',
          s: testo,
          // In quale lingua è scritto il pezzo: serve alla ricerca per
          // dichiararlo su titolo e brano. Sta qui solo dove non è
          // l'italiano, che è il caso di quasi tutto il sito.
          l: d.linguaTesto && d.linguaTesto !== 'it' ? d.linguaTesto : undefined,
          // La provenienza è la testata per gli articoli, il premio per
          // le poesie: campi diversi, stesso ruolo per chi legge.
          f: d.fonte || d.gruppo || '',
          // La data si formatta qui: il ritrovamento gira nel browser e
          // non ha ragione di portarsi dietro i nomi dei mesi.
          d: d.data ? esteso(d.data) : '',
          u: d.url || d.gruppoUrl || '',
          // La pagina propria del pezzo, dove esiste: la ricerca ci
          // manda chi cerca, invece di depositarlo in cima a una
          // sezione lasciandogli il compito di ritrovare la voce.
          // Vuota per le poesie, che pagina non hanno.
          p: voce.url || '',
          // 1 quando l'indirizzo esterno è la casa del testo, non un
          // riferimento accanto a esso.
          x: fuori && d.url ? 1 : 0,
          z: sezione,
          e: etichetta,
          // Come si chiama la cosa. Senza questo «hai scritto poesie?»
          // non trova nulla: la parola «poesia» non compare in nessuno
          // dei testi, sta solo nel nome della sezione che li raccoglie.
          k: [d.tipo, etichetta].filter(Boolean).join(' ')
        });
      }
    }
    return voci;
  });

  // ── Collezioni ──
  // Le tre voci più recenti mostrate in home: prima gli articoli
  // (dal più recente), poi gli scritti, infine la tesi.
  eleventyConfig.addCollection('recenti', (api) => {
    const perOrdine = (a, b) => b.data.ordine - a.data.ordine;
    return [
      ...api.getFilteredByTag('articoli').sort(perOrdine),
      ...api.getFilteredByTag('scritti').sort((a, b) => a.data.ordine - b.data.ordine),
      ...api.getFilteredByTag('tesi')
    ].slice(0, 3);
  });

  /* Quel che si può seguire da fuori: gli articoli, dal più recente.
     Sono la cosa che esce a cadenza; il resto del sito — poesie,
     tesi — si visita, non si segue.

     Un articolo uscito altrove porta alla rivista che l'ha pubblicato,
     uno uscito qui alla propria pagina, e il modello lo sa. */
  eleventyConfig.addCollection('seguibili', (api) => {
    return [...api.getFilteredByTag('articoli')].sort((a, b) => quando(b) - quando(a));
  });

  return {
    dir: {
      input: 'src',
      output: 'dist',
      includes: '_includes',
      data: '_data'
    },
    htmlTemplateEngine: 'njk',
    // I contenuti sono Markdown puro: nessun motore di template li
    // attraversa, così parentesi graffe e simboli restano letterali.
    markdownTemplateEngine: false
  };
}
