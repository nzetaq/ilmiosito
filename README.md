# nzetaq.it

Sito personale di Luca Antonini, pubblicato su [www.nzetaq.it](https://www.nzetaq.it).

Il sito è generato con [Eleventy](https://www.11ty.dev/) a partire da file
Markdown. GitHub Actions pubblica la build su GitHub Pages a ogni push sul
ramo `main`.

## Comandi

```bash
npm install      # una volta sola, per installare Eleventy
npm start        # anteprima locale con ricarica automatica (http://localhost:8080)
npm run build    # compila il sito in dist/
```

La cartella `dist/` è generata: non va modificata a mano né versionata.

## Aspetto del sito

Il sito si apre sempre sulla **Home**. Lo stile iniziale è **Pulsar**
in modalità notte, con tre titoli flottanti e le anteprime degli articoli.
Il menu Stile permette di scegliere anche **Modello** e **Manifesto**.
Il browser ricorda le preferenze esplicite per stile, luce e lingua.

Lo stile iniziale è la prima voce di `stili` in `src/_data/site.json`.
L'icona delle schede è `src/assets/img/favicon.svg`. Alla compilazione
`strumenti/icone.mjs` ne ricava `favicon.ico` e le versioni PNG per
telefoni e anteprime dei link.

Le tre copertine si trovano in `src/_includes/editoriale/`. Per associare
un articolo ai percorsi di lettura, inserire il nome del file senza
estensione negli elenchi di `strumenti/edizione.mjs`. Le illustrazioni
facoltative in `src/assets/img/copertine/` si chiamano `<slug>.webp`
per la Home di Modello e `pulsar-<slug>.webp` per la Home di Pulsar.
Solo Pulsar mostra le anteprime anche in **Articoli**, con le stesse
immagini panoramiche in formato 2,55:1.

### Versione precedente

Il tag [`sito-precedente-2026-12-21`](https://github.com/nzetaq/ilmiosito/tree/sito-precedente-2026-12-21)
conserva i sorgenti, i contenuti e la configurazione del sito prima del
restyling (commit `580521b`). Il file `.eleventyignore` esclude dalla pubblicazione
`src/altro.njk`, poesie, mazzi, l'indice dell'oracolo e la pagina di
conferma dei contatti. Anche la cartella di studio `nuovo-sito/` resta
fuori dalla build.

I segnalibri `#scritti`, `#mtg`, `#artificiosa` e `#contatti` aprono la
Home, come il vecchio indirizzo della tesi. Le istruzioni
sulle sezioni archiviate più avanti descrivono la versione precedente.

## Struttura

```
src/
├── index.njk                 Home, Articoli e Tesi
├── altro.njk                 archivio delle sezioni escluse dalla pubblicazione
├── 404.njk                   pagina di errore servita da GitHub Pages
├── robots.njk, sitemap.njk   file per i motori di ricerca
├── CNAME                     dominio personalizzato
├── _data/site.json           titolo, dominio, bio, voci di menu
├── _includes/layouts/        impalcatura HTML condivisa
├── assets/
│   ├── css/                  editoriale.css, manifesto.css, pulsar.css e fogli delle altre pagine
│   ├── js/                   moduli ES: router, tema, lingua, filtri, citazioni, oracolo
│   ├── font/                 Archivo e Space Grotesk, ospitati qui
│   │                         (Cinzel e Source Sans 3 per i mazzi)
│   └── img/                  illustrazioni e favicon
└── content/                  i contenuti, un file Markdown per voce
    ├── articoli/
    ├── scritti/              poesie conservate nel repository
    ├── tesi/
    ├── mtg/                  mazzi di Magic conservati nel repository
    ├── giornale/             fuori dal sito: i testi restano, senza pagine
    └── appunti/              fuori dal sito: i testi restano, senza pagine

foto/                         le fotografie della galleria, oggi non pubblicate
```

Il Diavolo veste Pravda, gli Appunti e la Galleria sono **fuori dal sito dal
26 ottobre 2026**. I loro contenuti restano nel repository per poterli
riprendere: i testi in `giornale/` e `appunti/` — il cui permalink è `false`,
così non generano pagine — e le fotografie in `foto/`. Il resto — le voci di
menu, i blocchi della pagina, gli stili, il modulo della galleria — si
ritrova nella storia del repository, nel commit che le ha tolte.

## Aggiungere un contenuto

Basta creare un file `.md` nella cartella giusta: la sezione corrispondente
si aggiorna da sé alla compilazione successiva. Il testo dopo il front matter
è il corpo della voce, e può occupare più paragrafi.

### Un articolo — `src/content/articoli/`

```markdown
---
titolo: "Titolo dell'articolo"
titoloEn: "Title of the article"   # facoltativo, vedi Le due lingue
fonte: "Capibara"           # facoltativo: nome mostrato ed etichetta del filtro
fonteId: "capibara"         # identificativo del filtro, senza spazi
data: "2026-03"             # anno e mese
ordine: 10                  # numero più alto = più in alto nell'elenco
url: "https://…"            # facoltativo: dove si legge l'articolo
sommarioEn: "One or two lines summing it up."   # facoltativo
anteprima: "Una breve sintesi per il popup di Articoli."
anteprimaEn: "A short summary for the article preview."
---

Una o due righe che ne sintetizzano il contenuto.
```

I campi `anteprima` e `anteprimaEn` sono facoltativi. Per ottenere
4–5 righe nel popup, conviene restare intorno ai 150 caratteri
e verificare entrambe le lingue. Se manca `anteprima`, il popup
mostra il sommario dell'elenco.

Il menu «Testata» si compone automaticamente dalle testate presenti
negli articoli. Un nuovo `fonteId` aggiunge la voce corrispondente.

#### L'ordine, che non dipende dalla testata

**Nell'elenco decide `ordine`, e decide da solo.** Gli articoli sono
disposti dal numero più alto al più basso; la data non ordina nulla, e
serve soltanto a raggruppare per annata e a stampare il mese sotto il
titolo. Due articoli con lo stesso `ordine` restano nell'ordine in cui
Eleventy li incontra, che è quello alfabetico dei nomi di file: se
contano, meglio dare numeri diversi.

Il raggruppamento per annata segue quell'ordine e non il calendario: le
annate compaiono nell'ordine in cui compare il loro primo articolo.
Finché i numeri crescono col tempo — come è sempre stato qui — le due
cose coincidono; dando a un pezzo vecchio un numero alto, la sua annata
salirebbe in cima.

**In Home compaiono i tre articoli con il numero più alto**, qualunque
sia la testata.

#### Un articolo che abita qui

`fonte`, `fonteId` e `url` sono facoltativi, e un articolo non deve
essere uscito da nessuna parte per stare in questa cartella.

Senza `fonte` la scheda non riporta alcuna testata. L'articolo compare
con «Tutte le testate» e sparisce quando si seleziona una singola testata.

Senza `url` l'articolo è di casa e **ottiene una pagina propria**,
`/articoli/<nome-del-file>/`.
Cambia allora il senso del corpo del file: per un articolo uscito
altrove è il sommario, per questo è il testo — in elenco la scheda si
riassume da sé, e il «Leggi →» porta qui invece che fuori. Entra anche
nella mappa per i motori di ricerca, dove gli altri non stanno perché
la loro casa è la rivista che li ha pubblicati.

### Una poesia — `src/content/scritti/` (archivio)

```markdown
---
titolo: "Titolo"
titoloEn: "Title"                           # facoltativa, vedi Le due lingue
tipo: "Poesia"
tipoEn: "Poem"                              # facoltativa
gruppo: "Premio Alberoandronico"            # intestazione del gruppo
gruppoUrl: "https://…"                      # link accanto all'intestazione
gruppoLinkTesto: "Vai all'Albo d'oro →"
gruppoLinkTestoEn: "Go to the roll of honour →"   # facoltativa
ordine: 4
nota: "Selezionata nella … Edizione del Premio."
notaEn: "Selected in the … edition of the Premio."   # facoltativa
# data: "2026-03"                           # facoltativa
# url: "https://…"                          # facoltativa, con linkTesto
---

Qui i versi, andando a capo dove vanno a capo.
Le interruzioni di riga sono conservate come le scrivi,
e una riga vuota separa una strofa dalla seguente.
```

**Il corpo del file è la poesia**; la nota del premio sta in `nota`, nel
front matter. Le voci con lo stesso `gruppo` finiscono sotto la stessa
intestazione. La cartella `tesi/` segue lo stesso schema, senza la lente.

#### La lente

Quando il corpo contiene dei versi, il titolo diventa una **lente**: si
segnala con `❧`, e al passaggio del puntatore apre **al centro dello
schermo** una finestra che mostra la poesia. Allontanando il puntatore la
finestra si chiude. Finché il corpo è vuoto il titolo resta un titolo
normale, senza appigli e senza promesse — quindi si può scrivere una poesia
alla volta senza stati intermedi rotti.

La finestra sta al centro e non accanto al titolo: un titolo in fondo alla
pagina non lascia spazio né sotto né sopra, e una poesia lunga finiva
tagliata dal bordo dello schermo, illeggibile e senza modo di spostarla. Il
centro è l'unico punto che non dipende da dove si trova il titolo.

Le dimensioni le detta il testo — larga quanto il verso più lungo, alta
quanto la poesia. Quando non ci sta, `adatta()` in `poesie.js` prova, in
quest'ordine:

1. **colonne** (fino a quattro, quante ne stanno in larghezza), tenendo
   intere le strofe;
2. le stesse colonne **lasciando che le strofe si spezzino** — una poesia
   scritta senza righe vuote è una strofa sola, e se restasse indivisibile
   riempirebbe una colonna lasciando vuote le altre;
3. **corpo più piccolo**, da 15px fino a 12px.

Se nemmeno così ci sta, si passa a **una colonna sola al corpo pieno e si
scorre**: con la rotella del mouse, con due dita sul touchpad, o da tastiera
con le frecce, `PagSu`/`PagGiù`, `Inizio`/`Fine`. Due sfumature ai bordi
dicono da che parte il testo continua.

Una colonna e non quattro, perché scorrendo le colonne diventano un
supplizio: si arriva in fondo alla prima e bisogna risalire tutto per
cominciare la seconda.

Lo scorrimento passa da un ascoltatore esplicito su `wheel`, non dal
comportamento nativo: la finestra è `pointer-events: none` e il puntatore
sta comunque sul titolo, quindi nessuno dei due riceverebbe mai l'evento per
conto proprio. Serve `{ passive: false }`, altrimenti il browser considera
l'ascoltatore una promessa di non interferire e ignora `preventDefault()`.
Quando la poesia ci sta tutta la rotella non viene toccata e la pagina
scorre come sempre.

Serve a far leggere i versi senza che si prendano con un gesto solo. Due
regole fanno il lavoro, in `.au-versi-finestra`:

- `user-select: none` toglie la selezione;
- `pointer-events: none` rende la finestra **inafferrabile**: il puntatore la
  attraversa e resta sul titolo, quindi non la si può cliccare, trascinare,
  né aprirci sopra il menu contestuale.

I versi **non entrano nell'indice** dell'Intelligenza Artificiosa — che è un
file pubblico e leggibile: delle poesie si indicizzano titolo e `nota`, mai
il corpo (`riservato: true` in `eleventy.config.js`).

> **Che cosa questo non è.** Il testo viaggia comunque nel documento, e chi
> lo cerca nel sorgente della pagina lo trova. Su un sito statico non esiste
> modo di mostrare qualcosa senza mandarlo, e ogni tentativo di nasconderlo
> davvero finirebbe per nasconderlo anche a chi legge con la tastiera o con
> un lettore di schermo. È un attrito contro la copia distratta, non una
> serratura — ed è bene saperlo prima di contarci.

Per questo il titolo è raggiungibile con `Tab` e la finestra si apre anche
al fuoco da tastiera: chi non ha un puntatore da posare deve poter leggere
lo stesso, e non toglie nulla al deterrente.

### Un mazzo di Magic — `src/content/mtg/` (archivio)

Ogni mazzo è una pagina HTML completa, fatta a parte — l'elenco delle
carte, le immagini e i prezzi presi da Scryfall — e si pubblica così com'è
all'indirizzo `/mtg/<nome-del-file>/`. Nella sezione **MTG** compare
l'elenco dei mazzi, e il nome di ciascuno porta alla sua pagina.

Per aggiungerne uno basta un file `.html` in questa cartella: in testa un
front matter che dice come presentarlo nell'elenco, sotto il documento
intero, da `<!DOCTYPE html>` in giù.

```yaml
---
templateEngineOverride: html     # obbligatorio: vedi sotto
nome: "Oloro, Ageless Ascetic"    # il titolo nell'elenco, cioè il comandante
formato: "Commander"
colori: "Bianco, blu e nero"
coloriEn: "White, blue and black"                  # facoltativa
sommario: "100 carte · bracket 3, nessun Game Changer"
sommarioEn: "100 cards · bracket 3, no Game Changers"   # facoltativa
ordine: 1                         # posizione nell'elenco, dal più piccolo
---
<!DOCTYPE html>
…
```

`templateEngineOverride: html` spegne Nunjucks, e senza la pagina si
rompe: il CSS di questi documenti contiene sequenze come `{#M{`, che
Nunjucks prende per l'inizio di un commento. Deve stare nel front matter
di ogni file, perché è lì che Eleventy lo legge.

Al documento il sito aggiunge da sé, in testa, ciò che dà a ogni pagina —
lo fa `layouts/mazzo.njk`:

- la **Content Security Policy**, con le impronte degli script e degli
  stili del documento calcolate a ogni compilazione. Si può cambiare una
  carta nell'elenco, che sta proprio nello script, senza toccare altro;
- l'**icona** del sito;
- il **conteggio** di GoatCounter, che la registra come `/mtg/<mazzo>/`.

Va fatto a mano, nel documento, ciò che riguarda il suo disegno:

- **i caratteri** stanno in `assets/font/` e non su Google, come quelli
  del sito: al posto del `<link>` a Google Fonts, le regole `@font-face`
  che puntano a `../../assets/font/`. Cinzel e Source Sans 3, che usa il
  mazzo di Oloro, ci sono già. Un carattere che non sta lì la policy non
  lo lascia arrivare, e la pagina ricade su quello di riserva;
- **la riga di ritorno** in cima — «← Tutti i mazzi» verso `../../#mtg`
  e il nome del sito verso `../../` — copiata dal mazzo di Oloro.

La policy ammette **Scryfall e nient'altro**: `api.scryfall.com` per i
prezzi e le immagini, `cards.scryfall.io` dove le immagini rimbalzano. Un
mazzo che chiedesse altro altrove — un altro servizio di prezzi, un'altra
fonte di immagini — va aggiunto alla policy in `layouts/mazzo.njk`.

### Una pagina di giornale — `src/content/giornale/`

> **Fuori dal sito dal 26 ottobre 2026**, come gli appunti: i file restano
> qui ma non compaiono da nessuna parte. Quel che segue dice com'era, ed è
> come tornerebbe a essere.

```markdown
---
titolo: "Titolo della pagina"
data: "2026-05-01"          # giorno, mese e anno
---

Il testo, diviso nei paragrafi che servono.
```

La voce più recente compare anche nella colonna a fianco della home.
La cartella `appunti/` funziona allo stesso modo, ma senza colonna.

Queste due sezioni si leggono **dall'ultimo scritto in giù**, e usano il
filtro `cronologia` invece di `ordina`. La sola `data` è il giorno, e due
pezzi dello stesso giorno risulterebbero pari: l'ultimo arrivato finirebbe
sotto al precedente per puro caso. Il campo facoltativo `istante` — che la
redazione compila da sé, e non compare da nessuna parte — scioglie il
pareggio portando ora e fuso di chi ha scritto:

```yaml
data: "2026-08-09"
istante: "2026-08-09T01:20:00+02:00"
```

> **La data è quella di chi scrive, non di Greenwich.** La redazione usava
> `toISOString()`, che dà l'ora UTC: scrivendo dopo le ventidue — cioè fin
> troppo spesso — il pezzo si ritrovava datato al giorno prima, finiva
> sotto al precedente e mostrava sul sito una data sbagliata.

Le date restano fra virgolette: sono stringhe, e vengono composte in
italiano al momento della compilazione.

## Sezioni della versione precedente (archivio)

Le sezioni non nascono da sole come i contenuti: vanno dichiarate in tre
punti, che è bene tenere allineati.

1. `src/_data/site.json` — una voce in `sezioni`, che genera il menu.
   Con accanto il suo `en`, se il nome si traduce: vedi *Le due lingue*.
2. `src/altro.njk` — il blocco `<section class="au-section" id="sec-…">`,
   con `data-en-etichetta` sul suo `aria-label`.
3. `src/assets/css/style.css` — l'identificativo va aggiunto ai due
   elenchi di selettori che rispondono a `[data-sez]`: quello che rende
   visibile la sezione e quello che accende la linguetta nel menu.

### Un'intestazione propria

Una sezione può sostituire `Luca Antonini` e il motto con un titolo proprio,
centrato — lo fa *Intelligenza Artificiosa*, e lo faceva *Il Diavolo veste
Pravda*. Basta aggiungere alla sua voce in `site.json`:

```json
{
  "id": "artificiosa",
  "etichetta": "I.A.",
  "titolo": "Intelligenza Artificiosa",
  "sottotitolo": ["Prima frase.", "Seconda frase."]
}
```

`titolo` è obbligatorio perché l'intestazione compaia; `sottotitolo` è
facoltativo, e ogni voce dell'elenco prende una riga per sé.

Il ricambio lo governa il CSS a partire da `[data-sez]`, che lo script del
`<head>` scrive prima del primo disegno: non c'è un istante in cui si veda
l'intestazione sbagliata. Il CSS però non sa confrontare due attributi fra
loro, quindi la corrispondenza fra la sezione accesa e la sua intestazione
va scritta a mano — due righe nei selettori di `.au-header-sezione`.

## Le due lingue

Il sito si legge in italiano o in inglese, e la scelta sta fra i comandi
in alto a destra — accanto allo stile e alla luce, con lo stesso gesto.
Viene ricordata in `localStorage` alla chiave `au-lingua` e vale per
tutte le pagine.

Chi decide, in ordine — il primo che risponde chiude la questione:

1. **L'indirizzo**, se porta `?lingua=`. Vedi *La lingua nell'indirizzo*.
2. **La scelta ricordata**, se qualcuno ha già toccato il pannello.
3. **Il browser**, che è il caso di quasi tutti quelli che arrivano la
   prima volta.
4. L'italiano, se il browser non dice nulla.

Del browser si legge `navigator.languages` nell'ordine in cui è
dichiarato, e vince la prima delle due lingue che vi compare: chi mette
l'inglese davanti all'italiano preferisce l'inglese, e chi non nomina né
l'una né l'altra — il tedesco, il francese — legge di sicuro meglio
l'inglese che l'italiano. È una supposizione, e per questo **non viene
ricordata**: nessuno l'ha chiesta, vale finché una scelta non la
smentisce, e la scelta vince sempre.

Il prezzo è che un italiano col browser in inglese trova il sito in
inglese: gli basta un clic sul pannello, e da lì in poi è ricordato.
Vale anche per chi indicizza: un motore che dichiara l'inglese vede
l'impalcatura inglese attorno a testi che restano italiani e che lo
dichiarano con `lang`, mentre titolo, descrizione e canonical della
pagina restano quelli di sempre.

**Si traduce l'impalcatura, e il modo in cui i pezzi si presentano.**
Da una parte i nomi delle sezioni, i comandi, le etichette dei moduli, le
righe del piede: tutto ciò che serve a muoversi. Dall'altra i titoli
degli articoli e dei testi, con i loro sommari e le loro note — e le date
degli elenchi, che stanno accanto a quei titoli: sono il modo in cui un
pezzo si presenta a chi passa, e in una lingua che non si conosce non
presentano nulla.

**Non si traducono i pezzi.** I versi delle poesie, l'abstract della
tesi e le risposte dell'oracolo restano nella lingua in cui sono stati
scritti.
Tradurli non sarebbe tradurli: sarebbe riscriverli. Restano com'erano
anche i nomi di chi li ospita — le testate, i premi — che sono di chi li
porta.

I nodi che portano un testo dichiarano la sua lingua con `lang`, così chi
legge con una voce di sintesi la sente pronunciata come va pronunciata
anche quando il sito attorno parla l'altra. Quasi sempre è `it`; per la
tesi, scritta in inglese, è `en` — lo dice il suo `linguaTesto`.

### La lingua nell'indirizzo

**Non c'è bisogno di scriverla a mano.** Appena la si sceglie dal
pannello, l'indirizzo lo dice — e continua a dirlo camminando per il
sito, sezione dopo sezione e pezzo dopo pezzo:

```
https://www.nzetaq.it/?lingua=en
https://www.nzetaq.it/?lingua=en#articoli
https://www.nzetaq.it/?lingua=en#tesi
```

Per mandare il sito in inglese basta scegliere English e copiare
l'indirizzo dalla barra. Chi lo apre vede la Home in inglese, anche
se l'indirizzo copiato contiene il nome di un'altra sezione.

Si scrive solo quando la lingua è una scelta. La supposizione che il
sito ricava dal browser resta fuori dall'indirizzo: non l'ha chiesta
nessuno, e un indirizzo che la contenesse la imporrebbe a chiunque lo
aprisse. Chi arriva su un indirizzo pulito continua ad avere la lingua
del proprio browser.

Vale su ogni pagina, prima del primo disegno: chi apre il collegamento
non vede comparire l'italiano per poi correggersi sotto gli occhi. Ed è
l'unico modo di essere certi della lingua in cui il sito si aprirà:
senza, decide il browser di chi riceve — che quasi sempre ha ragione,
ma non si può sapere prima. `?lingua=it` fa il contrario, e vince su
tutto, compresa una scelta inglese già ricordata. Un valore che non
esiste viene ignorato, e resta quel che c'era.

`?lang=en` funziona allo stesso modo: è la parola che viene in mente a
chi l'indirizzo lo riscrive a mano e non parla italiano — cioè proprio a
chi questi indirizzi sono destinati. Aprendolo si normalizza in
`?lingua=en`, perché di scritture ne basta una. Le altre domande
dell'indirizzo — un `?utm=` che arriva da fuori — restano dov'erano.

La scelta viene ricordata come se il pannello fosse stato toccato: i
collegamenti interni non si portano dietro la domanda, ed è la memoria a
tenere la lingua da una pagina all'altra — l'indirizzo si limita a
dichiararla. Chi riceve il collegamento e preferisce l'italiano lo
rimette dal pannello, dove ha rimesso ogni altra cosa.

Nell'indirizzo la lingua è scritta da `lingua.js` con `replaceState`,
non da un secondo passo nella cronologia: non è un posto in cui si va, e
il tasto indietro deve riportare da dove si veniva — non alla stessa
pagina in un'altra lingua.

### Come si traduce una parola

L'inglese non sta in una tabella a parte: sta accanto all'italiano, nel
nodo stesso. Tre attributi, secondo dove il testo abita:

| Attributo | Cosa cambia |
| --- | --- |
| `data-en` | il testo dentro il nodo |
| `data-en-segnaposto` | il `placeholder` di un campo |
| `data-en-etichetta` | l'`aria-label`, che sentono i lettori di schermo |

```html
<button data-en="Search">Cerca</button>
```

Il nodo marcato con `data-en` deve contenere *solo* quel testo: la
traduzione ne riscrive il contenuto, e un collegamento o un `<span>` lì
dentro verrebbero portati via. Dove la frase ne contiene uno — il piede,
il titolo della 404 — la prosa sta in un `<span>` suo
e il resto fuori.

Le parole che vengono da `site.json` — sezioni, stili, temi — hanno il
proprio inglese accanto, nella stessa voce:

```json
{ "id": "tesi", "etichetta": "Tesi", "en": { "etichetta": "Theses" } }
```

Dove manca `en`, resta l'italiano: è così per i nomi delle testate e dei
premi, che sono di chi li porta.

### Come si traduce un contenuto

Nel front matter, accanto al campo italiano:

| Campo | Che cos'è | Dove |
| --- | --- | --- |
| `titoloEn` | il titolo in inglese | articoli, poesie |
| `sommarioEn` | la riga o due che presentano il pezzo | articoli |
| `notaEn` | la nota del premio | poesie |
| `tipoEn` | «Poesia», «Tesi di Laurea Magistrale» | poesie, tesi |
| `gruppoEn`, `gruppoLinkTestoEn`, `linkTestoEn` | intestazione e testo dei collegamenti | dove ci sono i gemelli italiani |
| `linguaTesto` | la lingua in cui il pezzo è scritto, se non è l'italiano | tesi |

Dove il campo manca, resta l'italiano e il nodo lo dichiara: un pezzo
senza `titoloEn` compare col suo titolo italiano anche nella pagina
inglese, e non si rompe nulla. **Il corpo del file non si traduce mai**:
per un articolo è il sommario, e per quello c'è `sommarioEn`; per una
poesia sono i versi, e i versi sono la poesia.

Il sommario di un articolo viene dal Markdown e può essere più d'un
paragrafo: lì non c'è un testo solo da scambiare, e la pagina rende
*due blocchi* marcati `data-solo="it"` e `data-solo="en"`, di cui il
foglio di stile mostra quello che vale. Senza JavaScript `data-lingua`
non viene scritto, e resta in pagina l'italiano.

Le date degli elenchi seguono la lingua — «Agosto 2026» diventa «August
2026» — attraverso i filtri `meseEn` e `dataEstesaEn`. Le date dei pezzi
che restano in italiano no: là la data appartiene al pezzo, come la sua
prima riga.

La ricerca conosce entrambi i titoli: l'indice porta `tEn` accanto a `t`,
li pesa allo stesso modo — chi cerca in inglese cerca le parole che ha
davanti agli occhi — e mostra quello della lingua in vigore.

Le poche parole che il JavaScript scrive da sé — «tre risultati»,
«Invio…», il nome della sezione sul pulsante del menu — non stanno nel
documento e non possono essere marcate. Sono tutte in
`src/assets/js/lingua.js`, ciascuna accanto alla propria gemella.

**Le citazioni dei filosofi** — quelle che compaiono col doppio clic
sul nome in cima — fanno eccezione alla regola dei pezzi, e stanno in
due lingue dentro `src/assets/js/citazioni.js`. La ragione è che qui
nessuna delle due è l'originale: Marx e Wittgenstein hanno scritto in
tedesco, Vološinov in russo, e la riga italiana è già una traduzione.
Quella inglese è la traduzione canonica da cui l'italiana viene, non
una traduzione della traduzione. Cambiano anche le virgolette, che sono
un segno della lingua: sergenti in italiano, alte in inglese. Il nodo
che porta la frase dichiara ogni volta quale delle due sta mostrando.

### Dove gira

Il cambio a pagina aperta lo fa `window.nzqTraduci`, che è definito in un
blocco inline in fondo al corpo della pagina — l'unico posto da cui si
possa vedere il documento intero prima che venga disegnato. Chi torna
avendo scelto l'inglese non vede mai comparire l'italiano per poi
correggersi sotto gli occhi. Lo stesso blocco è dichiarato per impronta
nella Content Security Policy, come quello del `<head>`: l'impronta si
ricalcola a ogni compilazione, quindi non può divergere dal codice.

La pagina della redazione — `/scrivi/` — resta in italiano: è uno
strumento di chi scrive il sito, non una via per chi lo legge.

## La redazione — `/scrivi/`

Una pagina per scrivere un contenuto e depositarlo nel repository senza
passare da GitHub. Non è collegata da nessuna parte, è esclusa da
`robots.txt` e porta `noindex`.

**Non è nascosta, è inerte.** Su un sito statico non esiste una pagina
privata: chiunque la apra la vede. Ciò che non ha è la chiave, e senza
chiave non fa nulla.

### La chiave

Un **token a grana fine** di GitHub, con `Contents: Read and write` sul solo
`nzetaq/ilmiosito`. Si incolla una volta e resta in `localStorage` di quel
browser. «Dimentica la chiave» lo cancella; revocarlo su GitHub è un clic e
non tocca nient'altro dell'account.

> È il punto debole dichiarato: un token in `localStorage` sarebbe leggibile
> da codice ostile che finisse in questa pagina. A difendere quella porta c'è
> la Content Security Policy, che **solo qui** si allarga ad `api.github.com`
> — verificato che sulle altre pagine quella stessa chiamata venga rifiutata.

### Come funziona

Non c'è alcun server: l'API di GitHub accetta chiamate dal browser
(`access-control-allow-origin: *`, `PUT` e `Authorization` ammessi), quindi
la pagina scrive i file da sé e l'azione di pubblicazione fa il resto.

- **Pubblica** scrive in `src/content/<sezione>/` e il pezzo è in linea in
  circa un minuto.
- **Salva come bozza** scrive in `bozze/<sezione>/`, che Eleventy non legge:
  resta nel repository senza andare in linea. «Riprendi una bozza» la
  ricarica nel modulo, e pubblicandola la bozza viene rimossa.
- **«Modifica un pezzo pubblicato»** riapre nel modulo un pezzo già in linea.
  Il pulsante diventa «Aggiorna il pezzo» e il file viene sovrascritto
  **dov'è**: l'indirizzo pubblico non cambia neanche cambiando il titolo,
  perché è quello che i collegamenti altrui si aspettano di trovare. Se il
  titolo cambia al punto da cambiare l'indirizzo, compare una casella che
  permette di spostarlo davvero — scritto per esteso cosa comporta.

  Riaprendo un file, i campi del front matter che il modulo non mostra
  vengono messi da parte e riscritti tali e quali. Serve soprattutto a
  `istante`: senza, correggere una virgola a un pezzo di mesi fa lo
  rimetterebbe in cima. L'unica eccezione è l'istante stesso quando la data
  cambia — allora viene rifatto, perché è l'istante a sciogliere i pari
  merito fra pezzi dello stesso giorno.

A deposito riuscito il pulsante **si spegne** e cambia etichetta in
«Pubblicato ✓» o «Bozza salvata ✓», e la conferma compare **accanto ai
pulsanti** con il collegamento al file su GitHub. Alla prima modifica il
pulsante torna valido. Dopo una pubblicazione appare «Comincia un altro»,
che svuota il modulo tenendo i valori predefiniti.

> L'esito sta lì e non in cima alla pagina perché in cima **non si vedeva**:
> fra la riga di stato e i pulsanti corrono oltre mille pixel, quindi la
> conferma arrivava fuori dallo schermo di chi aveva appena premuto. Vale
> anche per gli avvisi di campo mancante, che oltre a comparire lì portano
> il fuoco sul primo campo vuoto.

Il modulo conosce il front matter di ogni sezione: propone le fonti e i
gruppi già in uso, calcola l'`ordine` successivo, deriva `fonteId` dalla
fonte e compone il nome del file secondo la convenzione della cartella
(`slug` oppure `data-slug`).

### L'anteprima

Rende il Markdown — corsivo, grassetto, codice, collegamenti, titoli,
elenchi, citazioni — **costruendo nodi**, mai passando da `innerHTML`. La
differenza conta su una pagina che custodisce un token: non esiste stringa
che possa diventare HTML, perché nessuna stringa viene mai letta come HTML.
HTML scritto a mano nel testo resta testo, e un collegamento che non
cominci per `http`/`https` non diventa un'ancora.

Somiglia al risultato e non al file: le andate a capo singole si uniscono
con uno spazio, come fa il Markdown del sito, e `nome_del_file` non diventa
un corsivo.

**Nelle poesie non interpreta niente**, ed è voluto: là il sito mostra i
versi grezzi — la lente legge il testo come lo scrivi e il filtro `versi`
si limita a togliere i segni di enfasi. Renderli in corsivo qui sarebbe
un'anteprima che mente. La nota sotto il titolo lo dice, e cambia con la
sezione.

### Aggiungere una sezione alla redazione

Si descrive in `src/_data/redazione.json` e basta: il template genera i
campi, e `scrivi.js` li legge dal documento invece di ripeterne lo schema.

## Galleria — fuori dal sito

> **Fuori dal sito dal 26 ottobre 2026.** Le fotografie restano in `foto/`
> ma non vengono pubblicate: il file che le preparava alla compilazione,
> `src/_data/galleria.js`, è stato tolto, e con lui la sezione. Lo strumento
> che le riduce e le ripulisce, `strumenti/foto.mjs`, è ancora qui. Quel che
> segue dice com'era, ed è come tornerebbe a essere.

Le fotografie stanno in **`foto/`**, fuori da `src/`: Eleventy tratta come
modello ogni file che trova nella cartella d'ingresso, e un JPEG non è un
modello. Basta metterci i file — compaiono in ordine di nome. Un prefisso
numerico decide l'ordine senza rinominare altro.

Le didascalie sono facoltative, in `foto/didascalie.json`, con il nome del
file come chiave:

```json
{ "01-bologna-portico.jpg": "Sotto i portici, verso sera" }
```

**Gli originali non arrivano mai in linea.** Alla compilazione, `sharp`
prepara di ciascuno due copie in WebP e serve quelle: una da 700 punti per il
riquadro nella griglia, una da 1600 per quando la foto si apre. Gli originali
restano nel repository.

Nel passaggio succedono tre cose:

- **si raddrizzano.** Una foto scattata tenendo il telefono di traverso non
  viene ruotata: i pixel restano come sono usciti dal sensore e nel file si
  scrive da che parte sta l'alto. La rotazione viene applicata ai pixel, e
  dopo la foto è dritta davvero;
- **si spogliano.** Luogo, ora, apparecchio e numero di serie restano
  nell'originale e non arrivano in linea. Pubblicare una foto così com'è
  significa mettere la posizione di casa propria a due clic da chiunque
  scarichi il file;
- **si rimpiccioliscono.** È la ragione per cui tutto questo esiste: tredici
  fotografie a piena misura facevano trenta megabyte.

```
originali    13 file   29.6 MB   restano qui
copie 700    13 file      491 KB  la griglia intera, scorsa fino in fondo
copie 1600   13 file     2212 KB  una sola per volta, 170 KB in media
```

Le misure della copia piccola finiscono in `width`/`height`: senza, il browser
non sa quanto spazio riservare e la pagina sobbalza mentre le immagini
arrivano.

Solo WebP, senza ripiego in JPEG: il sito usa già le *container query* per la
barra delle sezioni, che chiedono Safari 16, e WebP è sostenuto da Safari 14.
Il ripiego avrebbe protetto da nulla, raddoppiando i file.

### Se le fotografie stanno in una repository privata

Il flusso di pubblicazione le preleva da lì e le posa in `foto/` prima di
compilare. Serve, nelle impostazioni del repository:

- una **variabile** `FOTO_REPO` col nome della repository privata, per esempio
  `nzetaq/fotografie`;
- un **segreto** `FOTO_CHIAVE`, un token a grana fine con *Contents: Read* su
  quella sola.

Senza quelle due impostazioni il passo non fa nulla e valgono le foto presenti
qui. Vale la pena ricordare che **le foto pubblicate sono pubbliche
comunque**: la repository privata protegge gli originali — quelli grandi,
quelli scartati, quelli col luogo dentro — non le copie che finiscono in
linea.

## Contatti — `#contatti` (archivio)

Un modulo che inoltra per posta, appoggiato a **FormSubmit**: gratuito, senza
registrazione, e senza che questo sito debba avere un server.

**L'indirizzo non compare da nessuna parte.** Al suo posto, in
`site.json → contatti.formsubmit`, c'è un **alias**: una stringa casuale che
FormSubmit manda per posta dopo la prima attivazione e che non rivela nulla.
Finché quella voce è vuota, il modulo non compare — meglio niente che un
modulo che non recapita.

### Attivarlo, senza esporre l'indirizzo

L'alias arriva solo dopo un primo invio. Farlo dal sito significherebbe
mettere l'indirizzo vero in `site.json`, cioè nel repository pubblico **e nel
registro dei commit, che non dimentica**. Si fa invece da un file locale, mai
versionato, che manda quel primo messaggio; poi si incolla nel sito la sola
stringa ricevuta.

### Come è protetto

- **`form-action`** nella policy ammette la sola `https://formsubmit.co`, e
  solo sulla pagina che ne ha bisogno: ovunque altro resta `'none'`.
  Verificato che una destinazione diversa venga rifiutata dal browser.
- **Niente reCAPTCHA** (`_captcha=false`): chiamerebbe in causa Google, e
  questo sito non ha terzi. Al suo posto il campo esca `_honey`, fuori dallo
  schermo e invisibile anche ai lettori vocali: un riempitore automatico lo
  compila e il messaggio viene buttato via.
- `_next` riporta su `/grazie/`, una pagina del sito, invece che sulla
  schermata di FormSubmit.

Se lo spam dovesse comunque arrivare, `_blacklist` accetta un elenco di frasi
da filtrare, fino a una ventina.

## Analisi del traffico

Il conteggio si appoggia a [GoatCounter](https://www.goatcounter.com/):
gratuito, senza cookie e senza dati personali, quindi **non serve alcun
banner di consenso**. Finché non è configurato non viene caricato nulla:
nessuno script di terze parti finisce nella pagina.

### Messa in opera

1. Aprire un conto su goatcounter.com e scegliere il codice del sito
   (il sottodominio, per esempio `nzetaq`).
2. Scriverlo in `src/_data/site.json`, alla voce `analisi.goatcounter`.
   Da quel momento la pagina comincia a contare.
3. Nel proprio conto GoatCounter, creare una chiave API con il permesso
   di **lettura delle statistiche**.
4. Su GitHub, in *Settings → Secrets and variables → Actions*:
   - variabile `GOATCOUNTER_CODICE` — lo stesso codice del punto 2;
   - segreto `GOATCOUNTER_TOKEN` — la chiave del punto 3.

Senza il punto 4 il workflow non fallisce: si limita a non fare nulla.

### I rapporti

`.github/workflows/rapporto.yml` gira ogni giorno alle 05:10 UTC e
deposita in `analisi/` un rapporto per giornata — sezioni lette, paesi,
provenienze, browser, sistemi — più un riepilogo aggiornato degli ultimi
sessanta giorni.

**L'archivio si ripara da sé.** Ogni esecuzione rifà ieri e recupera i
giorni che mancano negli ultimi trenta: se GitHub salta un turno, o
GoatCounter non risponde, il buco si chiude alla volta successiva. I
giorni riusciti si depositano anche quando qualcuno è fallito; il run
finisce in rosso solo perché lo si noti.

Non serve però aspettare la notte per il primo: dalla scheda *Actions →
Rapporto analisi → Run workflow* si ottiene subito, indicando nel campo
del giorno la data che interessa — **oggi stesso**, se si vuole vedere
quanto raccolto finora. Lasciando vuoti i campi fa ciò che fa ogni
notte. Il campo *dal* rifà invece ogni giorno da quella data a ieri,
compresi quelli già presenti: serve dopo una correzione dello script,
per riscrivere l'archivio intero.

Rieseguire lo stesso giorno è innocuo: il file viene semplicemente
riscritto con i dati aggiornati. Un rapporto generato a metà giornata
sarà quindi completato dall'esecuzione automatica del mattino dopo.

#### Le stranezze dell'API

- **Quattro richieste al secondo e cinquecento l'ora.** Oltre, GoatCounter
  risponde 429 e dice quanto aspettare. Lo script chiede le sei voci di
  ogni giorno una alla volta, distanziate, e a un 429 aspetta il tempo
  indicato — anche quasi un'ora, quando a esaurirsi è la quota oraria —
  poi riprende da dove era. La quota conta solo nei recuperi lunghi:
  cinquecento richieste coprono un'ottantina di giorni, e rifare
  l'archivio da agosto richiede quindi un'attesa a metà strada.
- **Un giorno è completo o non c'è.** Se una delle sei risposte manca
  anche dopo i tentativi, il giorno non viene scritto e resta fra quelli
  da recuperare: «Nessun dato» in una sezione vuol dire nessuna visita,
  mai una risposta mancata.
- **Un 404 ogni ventiquattr'ore.** La prima richiesta che arriva a più
  di un giorno dall'ultima viene respinta con `404 not found`, mentre
  GoatCounter aggiorna la data d'uso della chiave; ripetuta pochi secondi
  dopo, passa. Lo script riprova fino a tre volte, dopo 5, 20 e 60
  secondi. Fino al 18 dicembre 2026 si arrendeva al primo errore: due
  giorni su tre sono rimasti senza rapporto, e i giorni riusciti
  perdevano due sezioni su cinque per il limite al secondo.

Per provarlo dal proprio computer, senza scrivere nulla su disco:

```bash
GOATCOUNTER_CODICE=... GOATCOUNTER_TOKEN=... \
  node strumenti/rapporto-analisi.mjs --prova
```

Aggiungendo `--grezzo` si vede il JSON restituito dall'API, utile se un
elenco risultasse vuoto.

### Due avvertenze

- **Questo repository è pubblico:** i rapporti depositati in `analisi/`
  sono leggibili da chiunque, come i registri delle azioni.
- **I numeri sono per difetto:** chi usa un blocco degli script non
  viene conteggiato, perché `gc.zgo.at` compare in diversi elenchi di
  domini bloccati.
- **Do Not Track e Global Privacy Control non sospendono il conteggio.**
  È una scelta deliberata, spiegata in `src/assets/js/analisi.js`: sono
  segnali che GoatCounter stesso ignora, e rispettarli rendeva invisibili
  al proprietario del sito perfino le proprie visite. Si ripristina con
  poche righe, se si cambia idea.
- GitHub sospende i workflow pianificati nei repository fermi da sessanta
  giorni. Un commit qualsiasi li riattiva.

## Intelligenza Artificiosa (archivio)

La sezione `I.A.` è un oracolo che non capisce la domanda. **Non c'è alcun
modello linguistico**, né qui né altrove: nessuna chiave, nessun servizio
esterno, nessun dato di chi scrive che lasci la pagina.

Risponde in due modi, e prova sempre il primo.

### 1. Ritrovamento

Cerca fra i testi di questo sito il passo che più somiglia alla domanda e lo
cita, dicendo da dove viene. **La coerenza non è prodotta: è già nella frase**,
perché la frase l'ha scritta una persona. Un sistema che ritrova non può
inventare — non è una garanzia di prudenza, è una proprietà strutturale.

- L'indice si costruisce durante la compilazione (`indice` in `eleventy.config.js`,
  emesso da `src/indice.njk` in `assets/indice.json`). Oggi pesa **circa 5 KB**.
- Si scarica **alla prima domanda**, non al caricamento della pagina: chi passa
  di qui senza chiedere nulla non lo paga. È l'unica richiesta di rete della
  sezione, e va verso questo stesso sito — da cui `connect-src 'self'` nella policy.
- La graduatoria è **BM25** (`src/assets/js/ricerca.js`): frequenza del termine,
  rarità nell'insieme, lunghezza del testo. Titolo, testata e categoria pesano
  più del corpo. Un accenno di morfologia riduce le parole a radice, così
  «magistratura» trova «magistrature».
- Dei testi lunghi si cita **la frase pertinente**, non tutto: dell'abstract
  della tesi interessano due righe, non millecinquecento battute.

Il **segnaposto non viene indicizzato**. Un pezzo che è ancora Lorem ipsum
resta fuori da solo, senza doverlo scrivere altrove: ritrovare latino finto
sarebbe peggio che non ritrovare nulla.

Si indicizzano articoli, poesie e tesi. Il Diavolo veste Pravda e gli
appunti, da quando sono fuori dal sito, non entrano nell'indice: il
ritrovamento manderebbe chi cerca verso pagine che non ci sono.

> Il collo di bottiglia non è il codice, è il corpus. Oggi sono **14 voci per
> circa 400 parole** di italiano vero. Ogni testo aggiunto migliora il
> ritrovamento senza che si debba riaddestrare niente — è l'unico modo in cui
> «più dati» rende davvero, su un sito statico.

### 2. Insensatezza

Quando non trova nulla — e con un corpus così capita spesso — l'oracolo torna
a essere quello che era: una grammatica generativa che compone frasi
sintatticamente impeccabili e semanticamente vuote.

**Il ripiego non è una toppa: è ciò che tiene in piedi la premessa.** L'oracolo
non dice mai di sapere. O cita qualcuno, o straparla. Le formule che
introducono le citazioni («Non lo so. Ma di questo, qui, c'è scritto:») lo
dichiarano ogni volta: è quella cornice a rendere un ritrovamento impreciso
una citazione onesta anziché una risposta falsa.

Le **risposte scritte a mano** precedono entrambi gli strati. A «sei
un'intelligenza artificiale?» l'indice risponderebbe con i due articoli
sull'IA, che è pertinente e insieme sbagliato: la domanda era rivolta a lui,
non alla bibliografia.

La grammatica funziona su tre strati:

1. **Risposte fisse** per i casi prevedibili (`chi sei`, `ciao`, gli insulti,
   l'invio a vuoto, la stessa domanda posta due volte). Sono le battute
   migliori perché mirate.
2. **L'eco**: si ripesca un sostantivo dalla domanda e lo si incastona nella
   frase. È ciò che dà l'illusione dell'ascolto.
3. **La morfologia**: articoli, elisioni, preposizioni articolate, accordo di
   genere e numero. È la parte noiosa e l'unica che separa il divertente dal
   guasto — una frase che dice «del selva oscura» non è surreale, è rotta.

Senza un analizzatore grammaticale non si distingue `scrivi` (verbo) da
`scritti` (nome), né `la merce` (singolare) da `le stelle` (plurale). La
soluzione è rovesciare l'onere della prova: **l'eco ripesca soltanto ciò che
riconosce** — un elenco di nomi noti, un suffisso inequivocabile, e una tabella
di parole la cui terminazione inganna. In ogni altro caso tace e usa il lessico
interno. Chi legge non vede il rifiuto: è precisamente il modo in cui deve
fallire.

### Il lessico e la sua provenienza

L'attrito è fra due registri che non dovrebbero stare insieme: l'impalcatura
viene dalla teoria critica novecentesca, i sostantivi dalla poesia italiana.
Questi ultimi sono stati raccolti da [Wikisource](https://it.wikisource.org/) —
Dante, Petrarca, Leopardi, Foscolo, Pascoli, Carducci — su un corpus di circa
7.700 parole, e poi scelti a mano.

**Tutti gli autori usati sono in pubblico dominio.** In Italia il diritto
d'autore dura la vita più settant'anni, il che esclude i grandi del Novecento:
Saba fino al 2028, Quasimodo al 2039, Ungaretti al 2041, Montale al 2052. Non
sono stati usati e non vanno aggiunti.

Nel repository **non stanno i testi**, solo le parole scelte: la raccolta è uno
strumento a monte, non una dipendenza del sito.

### Se un giorno il corpus crescesse

Il lessico è scritto a mano perché la comicità ha bisogno di parole scelte per
come suonano, non per come sono frequenti. Ma `src/content/` contiene oggi
circa 170 parole di prosa italiana — il resto è testo segnaposto o l'abstract
inglese della tesi. Quando ci sarà più testo vero, vale la pena riprendere in
mano il lessico e lasciarvi entrare i termini di casa.

## Sicurezza

Il sito è statico: nessun database, nessun codice che gira su un
server, nessun modulo da compilare, nessun dato di chi legge. Le
vulnerabilità più comuni non hanno appiglio. Ciò che resta da
proteggere è la possibilità che qualcuno pubblichi al posto tuo, e si
difende fuori di qui: due fattori su GitHub, due fattori e blocco al
trasferimento presso il registrar del dominio.

Nel codice sono state prese queste misure:

- **Nessuna risorsa di terzi.** I caratteri stanno in `assets/font/` e
  il contatore di GoatCounter in `assets/js/count.js`. Nessun lettore
  rivela il proprio indirizzo a Google o a `gc.zgo.at` per il solo
  fatto di aprire la pagina, e nessun terzo può cambiare ciò che gira
  nel suo browser. Le copie però non si aggiornano da sé: in cima a
  `count.js` sono annotate provenienza, data e impronta dell'originale.
- **Content Security Policy** dichiarata nel `<meta>` di `base.njk` —
  su GitHub Pages non si possono impostare intestazioni HTTP. Tutto
  proviene da `'self'`; i tre blocchi inline (lo script che decide tema,
  lingua e sezione, quello che traduce l'impalcatura in fondo al corpo,
  lo stile di riserva senza JavaScript) sono ammessi per impronta,
  ricalcolata a ogni compilazione dal filtro `impronta`, mai con
  `'unsafe-inline'`. L'unica destinazione esterna consentita è il
  conteggio delle visite.
- **Le pagine dei mazzi** (`/mtg/…/`) sono l'unica eccezione, ed è
  dichiarata: per mostrare le carte e i loro prezzi devono parlare con
  Scryfall, e la loro policy ammette `api.scryfall.com` e
  `cards.scryfall.io` oltre al conteggio. Nient'altro — i caratteri
  restano qui — e nessun `'unsafe-inline'`: script e stili del documento
  sono ammessi per impronta, calcolata a ogni compilazione dai filtri
  `impronteInline` e `inTesta`. Vedi *Un mazzo di Magic*.
- **Azioni ancorate all'identificativo del commit** invece che a
  un'etichetta come `@v4`, che chi controlla quel repository può
  spostare su codice diverso. `dependabot.yml` propone gli
  aggiornamenti una volta al mese, così l'ancoraggio non invecchia.
- `npm ci` in fase di pubblicazione: installa esattamente quanto è nel
  lockfile. Il workflow che usa il token di GoatCounter non installa
  alcun pacchetto, quindi nessun codice di terzi gli si avvicina.

Due limiti da conoscere:

- **Clickjacking:** `frame-ancestors` non è ammesso in un `<meta>` e su
  Pages non si possono impostare intestazioni. Non c'è modo di impedire
  che il sito venga incluso nella cornice di un altro. Senza pulsanti
  che compiano azioni, il danno possibile è prossimo a zero.
- Aprendo `dist/index.html` con l'anteprima di macOS la pagina appare
  senza stile: in quel contesto `'self'` non corrisponde a nulla. Per
  vedere il sito basta `npm start`.

## Note tecniche

- **Navigazione**. Ogni apertura o ricarica parte dalla Home. Durante
  la visita gli indirizzi `#articoli` e `#tesi` consentono di usare
  i tasti Avanti e Indietro del browser.
- **Quanto è grande**: i due pulsanti `SCALA` regolano l'intera veste, dal
  100% (il disegno originale) al 300%, a passi del 5%. Serve a due cose insieme: riempire uno
  schermo grande — un 34 pollici resta al 32% della sua larghezza a scala
  piena — e dare a chi ha poca vista un ingrandimento che *conserva* la
  composizione, invece dello zoom del browser.

  | cursore | corpo radice | colonna su 15" | colonna su 34" |
  |---|---|---|---|
  | 100% | 16px | 1100px (73%) | 1100px (32%) |
  | 150% | 24px | 1416px (94%) | 1650px (48%) |
  | 200% | 32px | 1384px (92%) | 2200px (64%) |
  | 300% | 48px | 1320px (87%) | 3248px (94%) |

  Il perno è `html { font-size: calc(100% * var(--scala)) }`, e quel `100%`
  è **il corpo che il browser considera predefinito**: chi lo ha alzato
  nelle proprie preferenze se lo vede moltiplicato, non sostituito. Da lì
  segue tutto, perché ogni misura del foglio è in `rem` — corpi, spaziature,
  larghezza della colonna. Le proporzioni non possono rompersi, perché
  nessuna misura è indipendente dalle altre: sul 34 pollici la riga di testo
  resta di 39 caratteri a ogni ingrandimento.

  > **Perché due pulsanti e non un cursore.** Cambiando la scala cambia la
  > pagina, e con essa il comando: trascinando, il pollice del cursore
  > scappa da sotto il puntatore. Un clic invece è istantaneo. Resta una
  > deriva — misurata, ~24px per clic su schermo da 15 pollici, perché la
  > colonna centrata cresce in entrambe le direzioni — quindi il primo clic
  > cade sempre a segno ma il secondo no. Per questo dopo il clic il fuoco
  > resta sul pulsante: si continua con Invio senza inseguire nulla.

  > **Il tranello.** Una proprietà **in transizione** resta congelata al
  > valore calcolato prima, se a cambiare è il corpo della radice invece
  > della proprietà stessa. I testi crescevano e la colonna no, perché
  > `.au-center` ha `transition: max-width`. Per questo `applica()` mette
  > `[data-scalando]` sulla radice, che spegne ogni transizione, forza un
  > ricalcolo leggendo una misura, e la toglie. Serve anche di suo:
  > trascinando il cursore si vuole vedere la misura, non inseguirla.

- **Il tetto del nome**: il corpo di `.au-name` finisce dentro un
  `min(clamp(…), Nvw)`. Il `clamp` dà la misura, la scala la moltiplica,
  e il tetto in `vw` ha l'ultima parola: un nome è fatto di parole, e una
  parola non si spezza — ingrandendo il sito una parola lunga usciva dal bordo
  destro e la pagina prendeva a scorrere in orizzontale, che è il difetto
  peggiore di tutti perché sposta ogni riga e non solo quella che l'ha
  causato. Il tetto è diverso per ogni veste, perché ogni veste dà al
  nome una spaziatura diversa. Sotto il 150% di scala non morde mai.
  Accanto al tetto c'è `max-width: 100%`, che è l'altra metà del
  rimedio: il riquadro del nome si stringe sul testo ma non può crescere
  oltre la colonna che lo ospita — quella dell'intestazione cede il
  posto ai comandi che le stanno accanto, e un nome più largo di lei le
  passerebbe sopra senza far scorrere niente, cioè senza che nessuna
  misura se ne accorga.

- **L'orologio da taschino**: l'innesco è `position: absolute` e non
  `fixed`, quindi l'angolo è quello della **pagina** e non della finestra:
  scorrendo se ne va con il resto, e per trovarlo bisogna essere in cima.
  È anche l'unica misura del foglio dichiarata in **pixel** invece che in
  `rem`: crescendo con la scala, a 300% il suo quadrato arrivava a 555px e
  copriva il nome in cima, rubandogli il doppio clic della citazione — e il titolo
  non può difendersi alzando il proprio `z-index`, perché `.au-wrap` apre
  un contesto di impilamento che tiene i suoi discendenti sotto l'innesco.
  Del resto è un'area sensibile, non un contenuto.

- **Quanto movimento**: il cursore `MOTO` sotto l'interruttore del tema
  regola tutte le transizioni fra sezioni. La percentuale è la
  **velocità**: il 100% — il valore di partenza — è quella tarata a mano,
  di sempre, e scendendo il passaggio rallenta nella stessa proporzione.

  Velocità e tempo sono l'uno l'inverso dell'altro, quindi il
  moltiplicatore è `100 / percentuale` e non `percentuale / 100`: a metà
  velocità il passaggio dura il **doppio**. Sembra un dettaglio, ma è la
  differenza fra un passaggio che rallenta e uno che si accorcia.

  | cursore | moltiplicatore | durata | passaggio completo, dieci elementi |
  |---|---|---|---|
  | 0% | 0 | 0 ms | istantaneo |
  | 25% | ×4 | 1360 ms | ~2,7 s |
  | 50% | ×2 | 680 ms | ~1,4 s |
  | 75% | ×1,33 | 453 ms | ~0,9 s |
  | 100% *(partenza)* | ×1 | 340 ms | ~0,68 s |

  Lo **0% è fuori regola**, e deliberatamente: velocità nulla varrebbe
  durata infinita, e vale invece «nessun movimento». Ne segue che il punto
  più lento del cursore è il 25% e non lo 0%.

  **Cinque scatti e non un continuo** (`step="25"`): le vie di mezzo fra due
  scatti non si distinguono a occhio, e una scelta fatta di posizioni
  riconoscibili si ritrova. Un valore intermedio viene riportato allo scatto
  più vicino, e le frecce della tastiera si muovono di 25 alla volta.
  Passa da una sola variabile, `--moto`, per cui sono
  espressi tutti e quattro i tempi (`calc(0.34s * var(--moto))` e simili):
  si accorciano insieme, e la composizione a scalare continua a funzionare
  perché dipende dalla loro proporzione, non dai valori assoluti. Restano
  fisse le micro-interazioni — pulsanti, finestra delle poesie — che sono
  risposte a un gesto e non passaggi di pagina.
  La scelta sta in `localStorage` e viene applicata dallo script del
  `<head>` **prima del primo disegno**, altrimenti la prima transizione
  della visita andrebbe alla velocità piena comunque. Si scrive col CSSOM
  (`style.setProperty`), che la Content Security Policy ammette, non con
  uno `<style>` aggiunto, che rifiuta.
  Chi ha chiesto al sistema operativo di **ridurre le animazioni** ha già
  tutto fermo per via di `prefers-reduced-motion`, che vince con
  `!important` su qualunque valore: in quel caso il cursore si spegne e lo
  dichiara, invece di fingere di funzionare.
- **Impronta negli indirizzi**: il foglio di stile e `main.js` sono chiesti
  con `?v=` seguito dall'impronta del loro contenuto (filtro `versione` in
  `eleventy.config.js`). GitHub Pages dichiara `max-age=600` e non permette
  di cambiarlo: per dieci minuti un browser può tenersi un file e chiederne
  un altro. È successo davvero — rinominate le classi dell'intestazione, chi
  aveva il foglio vecchio in cache lo ha accoppiato all'HTML nuovo, e le
  regole che nascondono le intestazioni alternative non combaciavano più con
  i nomi usati nella pagina: comparivano tutte insieme, su ogni sezione.
  Con l'impronta, se il file cambia cambia il suo indirizzo, e nessuna copia
  vecchia può rispondere per la nuova.
  *Resta scoperto un caso*: i moduli importati da `main.js` (`router.js`,
  `poesie.js`, …) sono chiesti con il loro nome nudo, e versionarli
  vorrebbe dire riscrivere gli `import`. Cambiando un nome di classe usato
  dal JavaScript la finestra dei dieci minuti si riapre.
- **Sezione corrente**: vive in un solo posto, l'attributo `data-sez` su
  `<html>`. Lo scrive uno script nel `<head>`, prima del primo disegno,
  e da lì il foglio di stile ricava tutto: quale sezione è visibile,
  quale linguetta è accesa, quale intestazione compare. Così al
  ricaricamento la pagina appare già nella sezione giusta, senza passare
  un istante dalla home. Il router in JavaScript si limita ad aggiornare
  l'attributo e ad animare i passaggi.
- **Passaggi fra sezioni**: la sezione entrante si compone a scalare, un
  elemento dopo l'altro; il router assegna a ciascuno il proprio posto in
  fila nella variabile `--i`. Intanto la linguetta del menu si accende per
  dissolvenza. Tutti i tempi sono
  raccolti in cima a `style.css` (`--durata-voce`, `--passo-composizione`,
  `--durata-impaginazione`): per rendere il movimento più rapido o più
  lento basta cambiare quelli.
- **Schermi stretti**: sotto i 700px le sette voci del menu non stanno più su
  una riga — sommate misurano 627px — e diventano blocchi che vanno a capo,
  ciascuno col proprio contorno, alti abbastanza da essere colpiti con un
  dito. Prima le ultime tre finivano oltre il bordo e, con `overflow-x`
  nascosto sul corpo, restavano irraggiungibili dal telefono.
- **Senza JavaScript**: la pagina mostra tutte le sezioni una dopo l'altra
  invece di restare vuota.
- **Movimento ridotto**: chi lo ha chiesto al sistema operativo non vede
  né composizione né raccordi; i contenuti compaiono e basta.
- **Temi**: chiaro e scuro condividono le stesse regole e differiscono solo
  per le variabili colore definite in cima a `style.css`. La scelta è
  ricordata dal browser e applicata prima del primo disegno.
