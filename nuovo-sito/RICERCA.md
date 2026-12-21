# La Prassi o il Nulla

[Anteprima navigabile](index.html) · [Rivista in modalità giorno e notte](confronto.png)

## Una rivista d’autore con un archivio per idee

Il primo testo ha un titolo bibliografico lungo e un incipit che contiene una domanda molto chiara. Mettere in evidenza «Esiste qualcosa al di fuori del capitalismo?» offre una ragione per aprire la recensione. Il titolo del libro rimane subito sotto, mentre nell’archivio compare il titolo bibliografico completo. L’immagine della fabbrica sul palmo suggerisce il rapporto tra lavoro e produzione.

La Home conserva i tre scritti più recenti. L’archivio comprende 14 articoli del 2026, tutti pubblicati altrove. Undici sono su Capibara, due su Marxismo Oggi e uno su DIEMMEDI'. Con questa distribuzione, scegliere una testata aiuta soprattutto chi sa già che cosa cerca. Per chi arriva senza un titolo in mente, propongo quattro percorsi sovrapponibili, ricavati dai titoli e dai sommari.

| Percorso | Scritti | Un possibile ingresso |
|---|---:|---|
| Intelligenza artificiale | 6 | AI: Artificio Intelligente |
| Capitalismo e lavoro | 5 | Etica dell’inflazione |
| Politica e diritto | 6 | Una riflessione sulla riforma della magistratura |
| Verità e linguaggio | 5 | Verità e finzione in senso sociale |

«Il giudice e la statistica» compare in tre percorsi. Si può incontrarlo partendo dall’IA, dal diritto o dalla verità. Le associazioni sono proposte redazionali, da validare con l’autore. La ricerca considera entrambe le lingue dei titoli e dei sommari, i temi e l’abstract della tesi. Non indicizza il testo integrale dei siti esterni.

## Riferimenti e decisioni

| Riferimento consultato | Elemento osservato | Applicazione |
|---|---|---|
| [Il Tascabile](https://www.iltascabile.com/) | Categorie, recensioni e selezioni distinguono più modi di esplorare gli scritti. | Dalla Home si entra nell’archivio per tema. La testata resta un filtro indipendente. |
| [Aeon, Philosophy](https://aeon.co/philosophy) | Argomenti filosofici accanto a titoli e brevi presentazioni. | Quattro temi per un corpus di 14 articoli. Ogni scheda conserva il sommario dell’autore. |
| [The Point](https://thepointmag.com/) | Un numero in primo piano e altri saggi identificati dalla rubrica. | Rivista dà spazio a una sola domanda e a due letture successive. |
| [Stanford Encyclopedia of Philosophy, Metaphysical Grounding](https://plato.stanford.edu/entries/grounding/) | Gli strumenti bibliografici e le informazioni per citare sono distinguibili dal testo. | Tesi separa riferimento copiabile, accesso ad Academia e lettura dell’abstract. Anno e ateneo non sono indicati nella scheda locale e sono omessi. |
| [W3C, Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) | Larghezza della riga, spaziatura e possibilità di ingrandire il testo. | Abstract allineato a sinistra, colonna larga al massimo 62ch, interlinea 1,62 e controlli A− e A+. È un riferimento progettuale, senza certificazione di conformità. |

## Prova di lettura

Per verificare il progetto con lettori, proporrei due compiti senza suggerire la navigazione. Trovare un articolo sull’IA pubblicato fuori da Capibara e recuperare il riferimento bibliografico della tesi. Osserverei il primo clic, gli eventuali ritorni indietro e il completamento.

## Pulsar

[Pulsar](pulsar.html) si apre in modalità notte. Passa sui titoli o usa Tab per leggere un sommario. Fai clic per tenere aperta l’anteprima, oppure tocca il titolo sul telefono. Esc la chiude. Il tasto Pausa ferma sia i titoli sia i filamenti. Se il dispositivo richiede movimento ridotto, la pagina parte ferma.

Articoli offre due viste dello stesso archivio, entrambe filtrabili. La barra in cima a Tesi indica quanta parte dell’abstract è già apparsa sullo schermo.

## Aggiornamento dell’anteprima

`modello.html` e `index.html` mostrano entrambi Rivista. Per modificare la struttura condivisa delle pagine, lavorare su `modello.njk`. Il generatore riscrive i file HTML a ogni esecuzione.

Aprire index.html nel browser. Il pulsante con la luna o il sole cambia il tema. Le immagini WebP sono illustrazioni generate con ImageGen per i tre articoli. I caratteri sono già ospitati nel progetto.

Per aggiornare i dati dalla radice del progetto, eseguire `node nuovo-sito/genera.mjs`. Il generatore legge i Markdown locali tramite le dipendenze di Eleventy. Le associazioni tematiche sono in genera.mjs. Le immagini in img usano il nome del rispettivo Markdown con estensione .webp. Il prototipo resta separato dalla build di produzione.
