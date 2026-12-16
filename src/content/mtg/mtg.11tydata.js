/**
 * I mazzi di Magic: The Gathering, uno per file.
 *
 * Ogni file è una pagina HTML completa, fatta a parte — l'elenco
 * delle carte, le immagini e i prezzi presi da Scryfall — con in testa
 * un front matter che dice come presentarla nella sezione MTG. La
 * pagina si pubblica così com'è, all'indirizzo /mtg/<nome del file>/:
 * Nunjucks resta spento con `templateEngineOverride: html`, che sta
 * nel front matter di ciascun file perché è lì che Eleventy lo legge.
 *
 * L'impaginato è il loro e non quello del sito: il layout aggiunge
 * soltanto ciò che il sito dà a ogni pagina — la policy di sicurezza
 * e il conteggio delle visite. Vedi layouts/mazzo.njk.
 */
export default {
  tags: 'mazzi',
  layout: 'layouts/mazzo.njk',
  permalink: (data) => `/mtg/${data.page.fileSlug}/index.html`
};
