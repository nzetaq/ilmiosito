#!/usr/bin/env node
/**
 * Rapporto giornaliero sul traffico del sito.
 *
 * Interroga l'API di GoatCounter giorno per giorno e ne ricava un
 * rapporto leggibile in `analisi/`, più i numeri grezzi in `analisi/dati/`
 * da cui viene rigenerato il riepilogo.
 *
 * Uso:
 *   node strumenti/rapporto-analisi.mjs                 # ieri, più i giorni mancanti
 *   node strumenti/rapporto-analisi.mjs --giorno=2026-08-06
 *   node strumenti/rapporto-analisi.mjs --dal=2026-08-07   # ogni giorno da lì a ieri
 *   node strumenti/rapporto-analisi.mjs --prova         # stampa e basta
 *   node strumenti/rapporto-analisi.mjs --grezzo        # mostra il JSON ricevuto
 *
 * Variabili d'ambiente richieste:
 *   GOATCOUNTER_CODICE  il sottodominio del sito (es. «nzetaq»)
 *   GOATCOUNTER_TOKEN   una chiave API creata dal proprio account
 */

import { writeFile, mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const CARTELLA = 'analisi';
const CARTELLA_DATI = path.join(CARTELLA, 'dati');
const GIORNI_RIEPILOGO = 60;

// Senza indicazioni si rifà ieri e si recuperano i giorni mancanti di
// questo ultimo tratto: un'esecuzione saltata o fallita si ripara da
// sola alla successiva, invece di lasciare un buco nell'archivio.
const GIORNI_RECUPERO = 30;

const argomenti = process.argv.slice(2);
const opzione = (nome) => {
  const trovato = argomenti.find((a) => a.startsWith(`--${nome}=`));
  return trovato ? trovato.split('=').slice(1).join('=') : null;
};
const presente = (nome) => argomenti.includes(`--${nome}`);

const PROVA = presente('prova');
const GREZZO = presente('grezzo');

const CODICE = process.env.GOATCOUNTER_CODICE;
const TOKEN = process.env.GOATCOUNTER_TOKEN;

if (!CODICE || !TOKEN) {
  console.error(
    'Mancano le credenziali.\n' +
    '  GOATCOUNTER_CODICE  il sottodominio del sito su GoatCounter\n' +
    '  GOATCOUNTER_TOKEN   una chiave API creata dal proprio account'
  );
  process.exit(1);
}

/* ── I giorni di cui si riferisce ── */

const UN_GIORNO = 24 * 60 * 60 * 1000;
const comeGiorno = (istante) => new Date(istante).toISOString().slice(0, 10);
const ieri = () => comeGiorno(Date.now() - UN_GIORNO);

function valida(giorno, nome) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(giorno) || Number.isNaN(Date.parse(`${giorno}T00:00:00Z`))) {
    console.error(`Data non valida in --${nome}: ${giorno}. Attesa la forma AAAA-MM-GG.`);
    process.exit(1);
  }
  return giorno;
}

/** Tutti i giorni da `dal` ad `al`, estremi compresi. */
function giorniTra(dal, al) {
  const giorni = [];
  for (let t = Date.parse(`${dal}T00:00:00Z`); t <= Date.parse(`${al}T00:00:00Z`); t += UN_GIORNO) {
    giorni.push(comeGiorno(t));
  }
  return giorni;
}

async function giorniInArchivio() {
  try {
    const file = await readdir(CARTELLA_DATI);
    return new Set(file.filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)));
  } catch {
    return new Set();
  }
}

async function giorniDaRilevare() {
  const giorno = opzione('giorno');
  if (giorno) return [valida(giorno, 'giorno')];

  const dal = opzione('dal');
  if (dal) {
    valida(dal, 'dal');
    if (dal > ieri()) {
      console.error(`--dal=${dal} è nel futuro o è oggi: si arriva al massimo a ieri.`);
      process.exit(1);
    }
    return giorniTra(dal, ieri());
  }

  // Ieri sempre, anche se c'è già: un rapporto chiesto a mano a metà
  // giornata va completato. Degli altri, solo quelli che mancano.
  const presenti = await giorniInArchivio();
  const inizio = comeGiorno(Date.now() - GIORNI_RECUPERO * UN_GIORNO);
  return giorniTra(inizio, ieri()).filter((g) => g === ieri() || !presenti.has(g));
}

/* ── Interrogazione dell'API ── */

// L'indirizzo si può sostituire per le prove, senza toccare il codice.
const BASE = process.env.GOATCOUNTER_BASE || `https://${CODICE}.goatcounter.com/api/v0`;

// GoatCounter accetta quattro richieste al secondo: oltre risponde 429.
// Le richieste partono quindi una alla volta, distanziate.
const PAUSA = Number(process.env.GOATCOUNTER_PAUSA ?? 300);

// Secondi di attesa prima del secondo, terzo e quarto tentativo.
// Il caso tipico è il 404: la prima richiesta che arriva a più di
// ventiquattr'ore dall'ultima viene respinta così, mentre GoatCounter
// aggiorna la data d'uso della chiave; ripetuta, va a buon fine.
// Fino a dicembre 2026 lo script si arrendeva al primo errore, e due
// giorni su tre restavano senza rapporto.
// Pausa e attese si possono accorciare per le prove, come l'indirizzo.
const ATTESE = (process.env.GOATCOUNTER_ATTESE ?? '5,20,60').split(',').map(Number);

const dorme = (ms) => new Promise((fatto) => setTimeout(fatto, ms));

/** Quanto chiede di aspettare un 429: «try again in 455.18ms». */
function attesaChiesta(corpo) {
  const m = /try again in ([\d.]+)(ms|s)\b/.exec(corpo);
  if (!m) return 1000;
  return Math.ceil(Number(m[1]) * (m[2] === 's' ? 1000 : 1)) + 250;
}

async function chiedi(giorno, percorso, parametri = {}) {
  const url = new URL(`${BASE}/${percorso}`);
  url.searchParams.set('start', `${giorno}T00:00:00Z`);
  url.searchParams.set('end', `${giorno}T23:59:59Z`);
  for (const [k, v] of Object.entries(parametri)) url.searchParams.set(k, v);

  for (let tentativo = 0; ; tentativo++) {
    await dorme(PAUSA);

    let stato = 0;
    let messaggio;
    let corpo = '';
    try {
      const risposta = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }
      });
      if (risposta.ok) {
        const dati = await risposta.json();
        if (GREZZO) console.error(`\n── ${giorno} ${percorso} ──\n${JSON.stringify(dati, null, 2)}`);
        return dati;
      }
      stato = risposta.status;
      corpo = await risposta.text().catch(() => '');
      messaggio = `${percorso}: ${stato} ${risposta.statusText}${corpo ? ` — ${corpo.slice(0, 200)}` : ''}`;
    } catch (errore) {
      // La rete stessa: si riprova come per un errore del server.
      messaggio = `${percorso}: ${errore.message}`;
    }

    const ripetibile = stato === 0 || stato === 404 || stato === 429 || stato >= 500;
    if (!ripetibile || tentativo >= ATTESE.length) {
      const errore = new Error(messaggio);
      errore.stato = stato;
      throw errore;
    }
    const attesa = stato === 429 ? attesaChiesta(corpo) : ATTESE[tentativo] * 1000;
    console.error(`  ${messaggio} — riprovo fra ${(attesa / 1000).toFixed(1)} s`);
    await dorme(attesa);
  }
}

/** Come sopra, ma un errore non fa cadere l'intero rapporto. */
async function chiediSePuoi(giorno, percorso, parametri) {
  try {
    return { dati: await chiedi(giorno, percorso, parametri) };
  } catch (errore) {
    console.error(`  avviso: ${errore.message}`);
    return { errore: errore.message };
  }
}

/* ── Normalizzazione ──
   I nomi dei campi variano fra un elenco e l'altro; invece di
   irrigidirsi su una forma sola si accettano i sinonimi plausibili. */

function elenco(risposta, quanti = 10) {
  const grezzo = risposta?.stats ?? risposta?.hits ?? [];
  if (!Array.isArray(grezzo)) return [];
  return grezzo
    .map((voce) => ({
      nome: voce.name ?? voce.path ?? voce.id ?? voce.title ?? '—',
      titolo: voce.title ?? '',
      visite: Number(voce.count ?? voce.total ?? 0),
      unici: Number(voce.count_unique ?? voce.unique ?? 0)
    }))
    .filter((v) => v.visite > 0)
    .sort((a, b) => b.visite - a.visite)
    .slice(0, quanti);
}

const numero = (n) => Number(n || 0).toLocaleString('it-IT');

/* ── Composizione del rapporto ── */

function tabella(intestazione, voci) {
  if (!voci.length) return '_Nessun dato._';
  return [
    `| ${intestazione} | Visite | Unici |`,
    '| --- | ---: | ---: |',
    ...voci.map(
      (v) => `| ${String(v.nome).replace(/\|/g, '\\|')} | ${numero(v.visite)} | ${numero(v.unici)} |`
    )
  ].join('\n');
}

async function rileva(giorno) {
  // Il totale è l'unica chiamata indispensabile: senza, il giorno non
  // ha rapporto. Gli elenchi, se mancano, lasciano una sezione vuota.
  const totale = await chiedi(giorno, 'stats/total');
  const pagine = await chiediSePuoi(giorno, 'stats/hits', { limit: 20 });
  const paesi = await chiediSePuoi(giorno, 'stats/locations', { limit: 10 });
  const provenienze = await chiediSePuoi(giorno, 'stats/toprefs', { limit: 10 });
  const browser = await chiediSePuoi(giorno, 'stats/browsers', { limit: 10 });
  const sistemi = await chiediSePuoi(giorno, 'stats/systems', { limit: 10 });

  return {
    giorno,
    visite: Number(totale.total ?? 0),
    eventi: Number(totale.total_events ?? 0),
    pagine: elenco(pagine.dati, 20).map((v) => ({
      ...v,
      nome: v.nome === '/' ? '/ · home' : v.nome
    })),
    paesi: elenco(paesi.dati),
    provenienze: elenco(provenienze.dati),
    browser: elenco(browser.dati),
    sistemi: elenco(sistemi.dati)
  };
}

async function main() {
  const giorni = await giorniDaRilevare();
  console.error(
    giorni.length === 1
      ? `Rapporto per il ${giorni[0]} (sito ${CODICE})`
      : `${giorni.length} giorni da rilevare, dal ${giorni[0]} al ${giorni.at(-1)} (sito ${CODICE})`
  );

  const falliti = [];
  let scritti = 0;

  for (const giorno of giorni) {
    let dati;
    try {
      dati = await rileva(giorno);
    } catch (errore) {
      // Una chiave sbagliata o senza permessi non guarisce cambiando
      // giorno: inutile insistere sugli altri.
      if (errore.stato === 401 || errore.stato === 403) throw errore;
      console.error(`Il ${giorno} resta senza rapporto: ${errore.message}`);
      falliti.push(giorno);
      continue;
    }

    const testo = componiRapporto(dati);
    if (PROVA) {
      console.log(testo);
      continue;
    }

    await mkdir(CARTELLA_DATI, { recursive: true });
    await writeFile(path.join(CARTELLA, `${giorno}.md`), testo);
    await writeFile(path.join(CARTELLA_DATI, `${giorno}.json`), JSON.stringify(dati, null, 2) + '\n');
    scritti++;
    console.error(`Scritto ${CARTELLA}/${giorno}.md — ${numero(dati.visite)} visite`);
  }

  if (scritti) await rigeneraRiepilogo();

  // Quel che è riuscito resta scritto; il resto lo recupera la prossima
  // esecuzione. L'uscita con errore serve solo a farlo notare.
  if (falliti.length) {
    console.error(`Senza rapporto: ${falliti.join(', ')}.`);
    process.exitCode = 1;
  }
}

function componiRapporto(d) {
  const sezione = (titolo, corpo) => `## ${titolo}\n\n${corpo}`;

  if (!d.visite) {
    return [
      `# Traffico del ${d.giorno}`,
      '',
      'Nessuna visita registrata in questa giornata.',
      '',
      `_Rilevato tramite GoatCounter. Le visite sono conteggiate senza cookie e`,
      `senza dati personali; chi ha attivato un blocco degli script non compare._`,
      ''
    ].join('\n');
  }

  return [
    `# Traffico del ${d.giorno}`,
    '',
    `**${numero(d.visite)}** visite complessive.`,
    '',
    sezione('Sezioni lette', tabella('Sezione', d.pagine)),
    '',
    sezione('Provenienza geografica', tabella('Paese', d.paesi)),
    '',
    sezione('Da dove arrivano', tabella('Sorgente', d.provenienze)),
    '',
    sezione('Programmi di navigazione', tabella('Browser', d.browser)),
    '',
    sezione('Sistemi operativi', tabella('Sistema', d.sistemi)),
    '',
    '---',
    '',
    '_Rilevato tramite GoatCounter, senza cookie e senza dati personali._',
    '_Chi usa un blocco degli script non viene conteggiato: i numeri sono per difetto._',
    ''
  ].join('\n');
}

/** Il riepilogo si ricostruisce dai numeri grezzi già archiviati. */
async function rigeneraRiepilogo() {
  let file = [];
  try {
    file = (await readdir(CARTELLA_DATI)).filter((f) => f.endsWith('.json')).sort().reverse();
  } catch {
    return;
  }

  const giorni = [];
  for (const f of file.slice(0, GIORNI_RIEPILOGO)) {
    try {
      giorni.push(JSON.parse(await readFile(path.join(CARTELLA_DATI, f), 'utf8')));
    } catch {
      // un file illeggibile non deve impedire il riepilogo
    }
  }

  const totale = giorni.reduce((s, g) => s + (g.visite || 0), 0);
  const media = giorni.length ? Math.round(totale / giorni.length) : 0;

  const righe = giorni.map((g) => {
    const prima = (g.pagine && g.pagine[0]) || null;
    return `| [${g.giorno}](${g.giorno}.md) | ${numero(g.visite)} | ${prima ? prima.nome : '—'} |`;
  });

  const testo = [
    '# Analisi del traffico',
    '',
    'Rapporti generati una volta al giorno da GitHub Actions, a partire',
    'dai dati di GoatCounter. Un file per giornata; qui il riepilogo.',
    '',
    `**Ultimi ${giorni.length} giorni:** ${numero(totale)} visite complessive, ` +
      `media di ${numero(media)} al giorno.`,
    '',
    '| Giorno | Visite | Sezione più letta |',
    '| --- | ---: | --- |',
    ...righe,
    '',
    '---',
    '',
    '_Questo repository è pubblico: anche questi rapporti lo sono._',
    ''
  ].join('\n');

  await writeFile(path.join(CARTELLA, 'README.md'), testo);
}

main().catch((errore) => {
  console.error(`Errore: ${errore.message}`);
  process.exit(1);
});
