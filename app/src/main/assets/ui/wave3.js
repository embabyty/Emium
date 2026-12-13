/* Binkx — shared by Windows + Android:
   pinned AIs, the painted-logo intro + setup wizard, languages, holiday logos, Binkx Link radar, legal. */

/* ---------------- AIs ---------------- */
const AIS = [
  { id: 'chatneo', name: 'ChatNeo', url: 'https://chatneoai.vercel.app', bg: '#111', fg: '#fff', logo: 'ai-chatneo.png', blurb: 'Fast, friendly and made for Binkx', rec: true },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', bg: '#10a37f', fg: '#fff', blurb: 'The famous all-rounder' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', bg: 'linear-gradient(135deg,#4285f4,#9b72cb 55%,#d96570)', fg: '#fff', blurb: 'Google’s AI, great with Google apps' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new', bg: '#d97757', fg: '#fff', blurb: 'Thoughtful writing and coding help' },
  { id: 'grok', name: 'Grok', url: 'https://grok.com', bg: '#000', fg: '#fff', blurb: 'Quick, witty answers' },
  { id: 'perplexity', name: 'Perplexity', url: 'https://www.perplexity.ai', bg: '#20808d', fg: '#fff', blurb: 'Answers with sources' },
  { id: 'muse', name: 'Muse', url: 'https://muse.ai', bg: '#0866ff', fg: '#fff', blurb: 'Meta’s AI helper' }
];
const aiHost = (ai) => { try { return new URL(ai.url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const aiIcon = (ai) => ai.logo || `https://www.google.com/s2/favicons?domain=${aiHost(ai)}&sz=64`;
function pinnedAI(s) { return AIS.find((a) => a.id === (s && s.ai)) || AIS[0]; }
const isAIUrl = (u, ai) => { try { const h = new URL(u).hostname.replace(/^www\./, ''); return h === aiHost(ai) || h.endsWith('.' + aiHost(ai)); } catch (e) { return false; } };
function aiBadgeHtml(ai, size = 28) {
  return `<span class="ai-badge" style="--ai-bg:${ai.bg};--ai-fg:${ai.fg};width:${size}px;height:${size}px"><img src="${aiIcon(ai)}" alt=""></span>`;
}
// settings card: pick your pinned AI
function aiCard(body, settings, onPick) {
  const c = document.createElement('div');
  c.className = 'set-card ai-card';
  c.innerHTML = `<h3>${t('Pinned AI')}</h3><p>${t('Your AI button opens this one. ChatNeo is our pick.')}</p><div class="ai-grid"></div>`;
  const g = c.querySelector('.ai-grid');
  AIS.forEach((ai) => {
    const b = document.createElement('button');
    b.className = 'ai-opt' + (pinnedAI(settings).id === ai.id ? ' sel' : '');
    b.innerHTML = `${aiBadgeHtml(ai, 36)}<span class="ai-name">${ai.name}</span>${ai.rec ? `<span class="ai-rec">${t('Recommended')}</span>` : ''}`;
    b.onclick = () => { settings.ai = ai.id; g.querySelectorAll('.ai-opt').forEach((x) => x.classList.toggle('sel', x === b)); onPick && onPick(ai); };
    g.appendChild(b);
  });
  body.appendChild(c);
  return c;
}

/* ---------------- languages ---------------- */
const LANGS = [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['pt', 'Português']];
// [english, es, fr, de, it, pt]
const DICT_ROWS = [
  ['Search or type a web address', 'Busca o escribe una dirección web', 'Rechercher ou saisir une adresse web', 'Suchen oder Webadresse eingeben', 'Cerca o digita un indirizzo web', 'Pesquise ou digite um endereço'],
  ['Search Google or type a web address', 'Busca en Google o escribe una dirección', 'Rechercher sur Google ou saisir une adresse', 'Mit Google suchen oder Adresse eingeben', 'Cerca con Google o digita un indirizzo', 'Pesquise no Google ou digite um endereço'],
  ['Search privately', 'Buscar en privado', 'Recherche privée', 'Privat suchen', 'Cerca in privato', 'Pesquisa privada'],
  ['New tab', 'Nueva pestaña', 'Nouvel onglet', 'Neuer Tab', 'Nuova scheda', 'Nova aba'],
  ['New ghost tab', 'Nueva pestaña fantasma', 'Nouvel onglet fantôme', 'Neuer Geister-Tab', 'Nuova scheda fantasma', 'Nova aba fantasma'],
  ['Bookmarks', 'Marcadores', 'Favoris', 'Lesezeichen', 'Preferiti', 'Favoritos'],
  ['History', 'Historial', 'Historique', 'Verlauf', 'Cronologia', 'Histórico'],
  ['Downloads', 'Descargas', 'Téléchargements', 'Downloads', 'Download', 'Downloads'],
  ['Settings', 'Ajustes', 'Paramètres', 'Einstellungen', 'Impostazioni', 'Definições'],
  ['Desktop site', 'Versión de escritorio', 'Version ordinateur', 'Desktopversion', 'Sito desktop', 'Site para computador'],
  ['Back', 'Atrás', 'Retour', 'Zurück', 'Indietro', 'Voltar'],
  ['Forward', 'Adelante', 'Suivant', 'Vorwärts', 'Avanti', 'Avançar'],
  ['Bookmark', 'Guardar', 'Favori', 'Merken', 'Salva', 'Favorito'],
  ['Saved', 'Guardado', 'Enregistré', 'Gemerkt', 'Salvato', 'Salvo'],
  ['Reload', 'Recargar', 'Actualiser', 'Neu laden', 'Ricarica', 'Recarregar'],
  ['Share', 'Compartir', 'Partager', 'Teilen', 'Condividi', 'Partilhar'],
  ['Sign in', 'Iniciar sesión', 'Se connecter', 'Anmelden', 'Accedi', 'Entrar'],
  ['Sign in with Google', 'Iniciar sesión con Google', 'Se connecter avec Google', 'Mit Google anmelden', 'Accedi con Google', 'Entrar com o Google'],
  ['Sign out', 'Cerrar sesión', 'Se déconnecter', 'Abmelden', 'Esci', 'Sair'],
  ['Account & Binkx Link', 'Cuenta y Binkx Link', 'Compte et Binkx Link', 'Konto & Binkx Link', 'Account e Binkx Link', 'Conta e Binkx Link'],
  ['You', 'Tú', 'Vous', 'Du', 'Tu', 'Você'],
  ['Look & feel', 'Aspecto', 'Apparence', 'Aussehen', 'Aspetto', 'Aparência'],
  ['Appearance', 'Modo', 'Mode', 'Modus', 'Modalità', 'Modo'],
  ['System', 'Sistema', 'Système', 'System', 'Sistema', 'Sistema'],
  ['Light', 'Claro', 'Clair', 'Hell', 'Chiaro', 'Claro'],
  ['Dark', 'Oscuro', 'Sombre', 'Dunkel', 'Scuro', 'Escuro'],
  ['Animations', 'Animaciones', 'Animations', 'Animationen', 'Animazioni', 'Animações'],
  ['Smooth', 'Suaves', 'Fluides', 'Flüssig', 'Fluide', 'Suaves'],
  ['Off', 'No', 'Non', 'Aus', 'No', 'Não'],
  ['OLED black', 'Negro OLED', 'Noir OLED', 'OLED-Schwarz', 'Nero OLED', 'Preto OLED'],
  ['New tab page', 'Página de nueva pestaña', 'Page Nouvel onglet', 'Neuer-Tab-Seite', 'Pagina Nuova scheda', 'Página de nova aba'],
  ['Greeting', 'Saludo', 'Salutation', 'Begrüßung', 'Saluto', 'Saudação'],
  ['Shortcuts', 'Accesos directos', 'Raccourcis', 'Verknüpfungen', 'Scorciatoie', 'Atalhos'],
  ['Add shortcut', 'Añadir acceso', 'Ajouter un raccourci', 'Verknüpfung hinzufügen', 'Aggiungi scorciatoia', 'Adicionar atalho'],
  ['When Binkx opens', 'Al abrir Binkx', 'À l’ouverture de Binkx', 'Beim Öffnen von Binkx', 'All’apertura di Binkx', 'Ao abrir o Binkx'],
  ['When Binkx starts', 'Al iniciar Binkx', 'Au démarrage de Binkx', 'Beim Start von Binkx', 'All’avvio di Binkx', 'Ao iniciar o Binkx'],
  ['My tabs', 'Mis pestañas', 'Mes onglets', 'Meine Tabs', 'Le mie schede', 'As minhas abas'],
  ['Search', 'Búsqueda', 'Recherche', 'Suche', 'Ricerca', 'Pesquisa'],
  ['Search engine', 'Buscador', 'Moteur de recherche', 'Suchmaschine', 'Motore di ricerca', 'Motor de pesquisa'],
  ['Search suggestions', 'Sugerencias', 'Suggestions', 'Suchvorschläge', 'Suggerimenti', 'Sugestões'],
  ['Browsing', 'Navegación', 'Navigation', 'Surfen', 'Navigazione', 'Navegação'],
  ['Text size', 'Tamaño del texto', 'Taille du texte', 'Textgröße', 'Dimensione testo', 'Tamanho do texto'],
  ['Dark websites', 'Webs oscuras', 'Sites sombres', 'Dunkle Websites', 'Siti scuri', 'Sites escuros'],
  ['Desktop sites', 'Webs de escritorio', 'Sites ordinateur', 'Desktop-Websites', 'Siti desktop', 'Sites de computador'],
  ['Block ads & trackers', 'Bloquear anuncios y rastreadores', 'Bloquer pubs et traqueurs', 'Werbung & Tracker blockieren', 'Blocca pubblicità e tracker', 'Bloquear anúncios e rastreadores'],
  ['Privacy', 'Privacidad', 'Confidentialité', 'Datenschutz', 'Privacy', 'Privacidade'],
  ['Clear browsing data', 'Borrar datos', 'Effacer les données', 'Browserdaten löschen', 'Cancella dati', 'Limpar dados'],
  ['About', 'Acerca de', 'À propos', 'Über', 'Info', 'Sobre'],
  ['Search settings', 'Buscar ajustes', 'Rechercher un paramètre', 'Einstellungen suchen', 'Cerca impostazioni', 'Pesquisar definições'],
  ['Pinned AI', 'IA fijada', 'IA épinglée', 'Angeheftete KI', 'IA fissata', 'IA fixada'],
  ['Your AI button opens this one. ChatNeo is our pick.', 'Tu botón de IA abre esta. ChatNeo es nuestra favorita.', 'Votre bouton IA ouvre celle-ci. ChatNeo est notre choix.', 'Dein KI-Knopf öffnet diese. ChatNeo ist unser Tipp.', 'Il pulsante IA apre questa. ChatNeo è la nostra scelta.', 'O botão de IA abre esta. A ChatNeo é a nossa escolha.'],
  ['Recommended', 'Recomendada', 'Recommandée', 'Empfohlen', 'Consigliata', 'Recomendada'],
  ['Language', 'Idioma', 'Langue', 'Sprache', 'Lingua', 'Idioma'],
  ['Copy link', 'Copiar enlace', 'Copier le lien', 'Link kopieren', 'Copia link', 'Copiar link'],
  ['Paste', 'Pegar', 'Coller', 'Einfügen', 'Incolla', 'Colar'],
  ['Paste & go', 'Pegar e ir', 'Coller et aller', 'Einfügen & los', 'Incolla e vai', 'Colar e ir'],
  ['Paste and go', 'Pegar e ir', 'Coller et aller', 'Einfügen & los', 'Incolla e vai', 'Colar e ir'],
  ['Link copied', 'Enlace copiado', 'Lien copié', 'Link kopiert', 'Link copiato', 'Link copiado'],
  ['Open in new tab', 'Abrir en pestaña nueva', 'Ouvrir dans un nouvel onglet', 'In neuem Tab öffnen', 'Apri in nuova scheda', 'Abrir em nova aba'],
  ['Open in ghost tab', 'Abrir en pestaña fantasma', 'Ouvrir en onglet fantôme', 'In Geister-Tab öffnen', 'Apri in scheda fantasma', 'Abrir em aba fantasma'],
  ['Download image', 'Descargar imagen', 'Télécharger l’image', 'Bild herunterladen', 'Scarica immagine', 'Transferir imagem'],
  ['Share link', 'Compartir enlace', 'Partager le lien', 'Link teilen', 'Condividi link', 'Partilhar link'],
  ['Update now', 'Actualizar ahora', 'Mettre à jour', 'Jetzt aktualisieren', 'Aggiorna ora', 'Atualizar agora'],
  ['Good morning', 'Buenos días', 'Bonjour', 'Guten Morgen', 'Buongiorno', 'Bom dia'],
  ['Good afternoon', 'Buenas tardes', 'Bon après-midi', 'Guten Tag', 'Buon pomeriggio', 'Boa tarde'],
  ['Good evening', 'Buenas noches', 'Bonsoir', 'Guten Abend', 'Buonasera', 'Boa noite'],
  ['Still up', '¿Aún despierto?', 'Encore debout', 'Noch wach', 'Ancora sveglio', 'Ainda acordado'],
  ['Tabs', 'Pestañas', 'Onglets', 'Tabs', 'Schede', 'Abas'],
  ['Copyright & legal', 'Copyright y legal', 'Droits et mentions légales', 'Copyright & Rechtliches', 'Copyright e note legali', 'Direitos e informação legal'],
  ['Holiday logos', 'Logos festivos', 'Logos de fêtes', 'Feiertags-Logos', 'Loghi delle feste', 'Logótipos festivos'],
  ['Auto', 'Auto', 'Auto', 'Auto', 'Auto', 'Auto'],
  ['Advanced blocking', 'Bloqueo avanzado', 'Blocage avancé', 'Erweitertes Blockieren', 'Blocco avanzato', 'Bloqueio avançado'],
  ['Next', 'Siguiente', 'Suivant', 'Weiter', 'Avanti', 'Seguinte'],
  ['Skip', 'Saltar', 'Passer', 'Überspringen', 'Salta', 'Saltar'],
  ['Done', 'Listo', 'Terminé', 'Fertig', 'Fatto', 'Concluído'],
  ['Let’s go', '¡Vamos!', 'C’est parti', 'Los geht’s', 'Andiamo', 'Vamos lá'],
  ['Pick your language', 'Elige tu idioma', 'Choisissez votre langue', 'Wähle deine Sprache', 'Scegli la lingua', 'Escolha o idioma'],
  ['Welcome to Binkx', 'Te damos la bienvenida a Binkx', 'Bienvenue sur Binkx', 'Willkommen bei Binkx', 'Benvenuto in Binkx', 'Bem-vindo ao Binkx'],
  ['A colourful, bouncy browser that’s all yours. Let’s make it feel like home — it takes about a minute.', 'Un navegador colorido y alegre, todo tuyo. Vamos a dejarlo a tu gusto: tarda un minuto.', 'Un navigateur coloré et pétillant, rien qu’à vous. Personnalisons-le — ça prend une minute.', 'Ein bunter, verspielter Browser nur für dich. Lass ihn uns einrichten – dauert eine Minute.', 'Un browser colorato e vivace, tutto tuo. Rendiamolo tuo: ci vuole un minuto.', 'Um navegador colorido e divertido, todo seu. Vamos personalizá-lo — demora um minuto.'],
  ['Pick your colours', 'Elige tus colores', 'Choisissez vos couleurs', 'Wähle deine Farben', 'Scegli i colori', 'Escolha as cores'],
  ['Rainbow gives every tab its own colour.', 'Arcoíris da a cada pestaña su propio color.', 'Arc-en-ciel donne une couleur à chaque onglet.', 'Regenbogen gibt jedem Tab eine eigene Farbe.', 'Arcobaleno dà a ogni scheda il suo colore.', 'Arco-íris dá uma cor a cada aba.'],
  ['Light or dark?', '¿Claro u oscuro?', 'Clair ou sombre ?', 'Hell oder dunkel?', 'Chiaro o scuro?', 'Claro ou escuro?'],
  ['OLED is pure black — perfect for night time.', 'OLED es negro puro, ideal para la noche.', 'OLED, c’est du noir pur — parfait la nuit.', 'OLED ist tiefschwarz – perfekt für die Nacht.', 'OLED è nero puro, perfetto di notte.', 'OLED é preto puro — perfeito à noite.'],
  ['Pick your AI', 'Elige tu IA', 'Choisissez votre IA', 'Wähle deine KI', 'Scegli la tua IA', 'Escolha a sua IA'],
  ['One tap on the AI button opens it. You can change it any time.', 'Un toque en el botón de IA la abre. Puedes cambiarla cuando quieras.', 'Un appui sur le bouton IA l’ouvre. Modifiable à tout moment.', 'Ein Tipp auf den KI-Knopf öffnet sie. Jederzeit änderbar.', 'Un tocco sul pulsante IA la apre. Puoi cambiarla quando vuoi.', 'Um toque no botão de IA abre-a. Pode mudar quando quiser.'],
  ['How do you search?', '¿Cómo buscas?', 'Comment cherchez-vous ?', 'Wie suchst du?', 'Come cerchi?', 'Como pesquisa?'],
  ['Bring your stuff', 'Trae tus cosas', 'Apportez vos affaires', 'Nimm deine Sachen mit', 'Porta le tue cose', 'Traga as suas coisas'],
  ['Sign in with Google to send tabs, links and files between your phone and computer with Binkx Link.', 'Inicia sesión con Google para enviar pestañas, enlaces y archivos entre tu móvil y tu ordenador con Binkx Link.', 'Connectez-vous avec Google pour envoyer onglets, liens et fichiers entre téléphone et ordinateur avec Binkx Link.', 'Melde dich mit Google an, um mit Binkx Link Tabs, Links und Dateien zwischen Handy und Computer zu senden.', 'Accedi con Google per inviare schede, link e file tra telefono e computer con Binkx Link.', 'Entre com o Google para enviar abas, links e ficheiros entre telemóvel e computador com o Binkx Link.'],
  ['Maybe later', 'Quizá luego', 'Plus tard', 'Später', 'Più tardi', 'Mais tarde'],
  ['Little things you’ll love', 'Detalles que te encantarán', 'Des petits plus que vous allez adorer', 'Kleinigkeiten, die du lieben wirst', 'Piccole cose che amerai', 'Pequenos detalhes que vai adorar'],
  ['You’re all set!', '¡Todo listo!', 'Tout est prêt !', 'Alles bereit!', 'Tutto pronto!', 'Está tudo pronto!'],
  ['Enjoy Binkx. Everything you picked can be changed in Settings.', 'Disfruta de Binkx. Puedes cambiarlo todo en Ajustes.', 'Profitez de Binkx. Tout se modifie dans Paramètres.', 'Viel Spaß mit Binkx. Alles lässt sich in den Einstellungen ändern.', 'Goditi Binkx. Puoi cambiare tutto nelle Impostazioni.', 'Aproveite o Binkx. Pode mudar tudo nas Definições.'],
  ['Start browsing', 'Empezar a navegar', 'Commencer', 'Lossurfen', 'Inizia a navigare', 'Começar a navegar'],
  ['Ghost tabs', 'Pestañas fantasma', 'Onglets fantômes', 'Geister-Tabs', 'Schede fantasma', 'Abas fantasma'],
  ['Browse without leaving a trace.', 'Navega sin dejar rastro.', 'Naviguez sans laisser de trace.', 'Surfen, ohne Spuren zu hinterlassen.', 'Naviga senza lasciare tracce.', 'Navegue sem deixar rasto.'],
  ['Tab Pairs', 'Pares de pestañas', 'Paires d’onglets', 'Tab-Paare', 'Coppie di schede', 'Pares de abas'],
  ['Drop a tab onto another to see both side by side.', 'Suelta una pestaña sobre otra para verlas juntas.', 'Déposez un onglet sur un autre pour les voir côte à côte.', 'Zieh einen Tab auf einen anderen, um beide nebeneinander zu sehen.', 'Trascina una scheda su un’altra per vederle affiancate.', 'Largue uma aba sobre outra para as ver lado a lado.'],
  ['Smart bar', 'Barra inteligente', 'Barre intelligente', 'Smarte Leiste', 'Barra intelligente', 'Barra inteligente'],
  ['Slims down so it never covers a website’s buttons.', 'Se hace más fina para no tapar los botones de las webs.', 'S’affine pour ne jamais cacher les boutons d’un site.', 'Wird schmal, damit sie nie Knöpfe einer Website verdeckt.', 'Si assottiglia per non coprire mai i pulsanti dei siti.', 'Fica mais fina para nunca tapar os botões dos sites.'],
  ['Ad blocker', 'Bloqueador de anuncios', 'Bloqueur de pubs', 'Werbeblocker', 'Blocco pubblicità', 'Bloqueador de anúncios'],
  ['Faster pages with fewer ads.', 'Páginas más rápidas y con menos anuncios.', 'Des pages plus rapides, moins de pubs.', 'Schnellere Seiten mit weniger Werbung.', 'Pagine più veloci, meno pubblicità.', 'Páginas mais rápidas com menos anúncios.']
];
const DICT = {};
DICT_ROWS.forEach((r) => LANGS.forEach(([code], i) => { if (i) (DICT[code] = DICT[code] || {})[r[0]] = r[i]; }));
let LANG = 'en';
try { LANG = (JSON.parse(localStorage.getItem('binkx:settings') || localStorage.getItem('bloom:settings') || '{}').lang) || 'en'; } catch (e) {}
function t(s) { return (LANG !== 'en' && DICT[LANG] && DICT[LANG][s]) || s; }
const ORIG = new WeakMap();
function translateNode(root) {
  const d = DICT[LANG] || {};
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (ORIG.has(n)) n.nodeValue = ORIG.get(n);
    if (LANG === 'en') continue;
    const raw = n.nodeValue, s = raw.trim();
    if (s && (d[s] || /^([^,]+),/.test(s))) ORIG.set(n, raw);
    if (!s || s.length > 140) continue;
    if (d[s]) { n.nodeValue = raw.replace(s, d[s]); continue; }
    const m = s.match(/^([^,]+)(,.*)$/); // "Good morning, Sam"
    if (m && d[m[1]]) n.nodeValue = raw.replace(m[1], d[m[1]]);
  }
  (root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : []).forEach((el) => {
    ['placeholder', 'title', 'aria-label'].forEach((a) => {
      const k = 'i18n' + a.replace('-', '');
      if (el.dataset[k]) el.setAttribute(a, el.dataset[k]);
      const v = el.getAttribute(a);
      if (LANG !== 'en' && v && d[v]) { el.dataset[k] = v; el.setAttribute(a, d[v]); }
    });
  });
}
function setLanguage(code) {
  const changed = code !== LANG;
  LANG = code;
  document.documentElement.lang = code;
  translateNode(document.body);
  return changed;
}
let i18nBusy = false;
new MutationObserver((muts) => {
  if (LANG === 'en' || i18nBusy) return;
  i18nBusy = true;
  muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) translateNode(n); else if (n.nodeType === 3 && n.parentNode) translateNode(n.parentNode); }));
  i18nBusy = false;
}).observe(document.documentElement, { childList: true, subtree: true });
addEventListener('DOMContentLoaded', () => setLanguage(LANG));
function langCard(body, settings, onPick) {
  const c = document.createElement('div');
  c.className = 'set-card';
  c.innerHTML = `<h3>${t('Language')}</h3><div class="lang-grid"></div>`;
  LANGS.forEach(([code, name]) => {
    const b = document.createElement('button');
    b.className = 'lang-opt' + (LANG === code ? ' sel' : '');
    b.textContent = name;
    b.onclick = () => { settings.lang = code; onPick && onPick(code); };
    c.querySelector('.lang-grid').appendChild(b);
  });
  body.appendChild(c);
}

/* ---------------- holiday logos ---------------- */
function holidayNow(pref) {
  if (pref === 'off') return '';
  if (pref === 'xmas' || pref === 'newyear') return pref;
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 && day >= 20 && day <= 27) return 'xmas';
  if ((m === 12 && day >= 29) || (m === 1 && day <= 2)) return 'newyear';
  return '';
}
const SANTA_HAT = `<svg class="fest-hat" viewBox="0 0 100 80"><path d="M8 62 C20 30 44 6 70 10 C84 12 92 26 90 40 C84 30 74 26 66 30 C58 36 54 48 52 62 Z" fill="#e53935"/><rect x="2" y="56" width="62" height="16" rx="8" fill="#fff"/><circle cx="91" cy="44" r="9" fill="#fff"/></svg>`;
function applyHoliday(pref) {
  const h = holidayNow(pref);
  const root = document.documentElement;
  root.classList.toggle('fest-xmas', h === 'xmas');
  root.classList.toggle('fest-newyear', h === 'newyear');
  document.querySelectorAll('.fest-deco').forEach((e) => e.remove());
  if (!h) return;
  document.querySelectorAll('.wm-letter:first-child').forEach((l) => {
    const wm = l.parentElement;
    if (!wm || wm.closest('.update-gate, .bx-setup')) return;
    if (getComputedStyle(wm).position === 'static') wm.style.position = 'relative';
    const deco = document.createElement('span');
    deco.className = 'fest-deco';
    deco.innerHTML = h === 'xmas' ? SANTA_HAT : '<i></i><i></i><i></i><i></i><i></i>';
    wm.appendChild(deco);
  });
  const ntp = document.querySelector('#ntp');
  if (ntp && !ntp.querySelector('.fest-sky')) {
    const sky = document.createElement('div');
    sky.className = 'fest-sky fest-deco';
    sky.innerHTML = Array.from({ length: h === 'xmas' ? 36 : 18 }, (_, i) =>
      `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 0.73) % 9}s;animation-duration:${7 + (i % 5)}s;--s:${0.5 + (i % 4) * 0.25}"></i>`).join('');
    ntp.prepend(sky);
  }
}

/* ---------------- Binkx Link radar ---------------- */
function linkRadarHtml(devices, self) {
  const n = devices.length;
  const dots = devices.slice(0, 6).map((d, i) => {
    const a = (i / Math.max(1, Math.min(n, 6))) * 360 - 90;
    return `<span class="lr-dev" style="--a:${a}deg;--d:${i * 0.15}s"><svg><use href="#i-${d.platform === 'android' ? 'phone' : 'laptop'}"/></svg></span>`;
  }).join('');
  return `<div class="link-radar"><i class="lr-ring"></i><i class="lr-ring r2"></i><i class="lr-ring r3"></i>
    <span class="lr-me"><svg><use href="#i-${self === 'android' ? 'phone' : 'laptop'}"/></svg></span>${dots}
    <div class="lr-cap"><b>Binkx Link</b><small>${n ? `${n} device${n === 1 ? '' : 's'} linked` : 'Looking for your devices…'}</small></div></div>`;
}

/* ---------------- copyright & legal ---------------- */
function legalCard(body, extra = '') {
  const c = document.createElement('div');
  c.className = 'set-card legal';
  c.innerHTML = `<h3>${t('Copyright & legal')}</h3>
    <p><b>Binkx Browse</b> © ${new Date().getFullYear()} OWKR. All rights reserved.</p>
    <p>Binkx runs on the open-source Chromium engine (BSD licence)${extra}. The Google Sans Flex font is used under the SIL Open Font License 1.1.</p>
    <p>Site icons are loaded from Google’s favicon service. ChatNeo, ChatGPT, Gemini, Claude, Grok, Perplexity, Muse and all other names and logos belong to their owners — Binkx just links to them and isn’t made or endorsed by them.</p>
    <p>Binkx Link messages are encrypted on your device before they’re sent. Binkx doesn’t sell or share your browsing.</p>`;
  body.appendChild(c);
}

/* ---------------- painted intro + setup ---------------- */
const BinkxSetup = (() => {
  let el, step = 0, steps = [], A = {};
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function intro() {
    // the Binkx logo gets painted on, letter by letter, with brush strokes + splats (~7s)
    const wm = A.wordmark();
    el.innerHTML = `<div class="bx-intro"><div class="bx-paint">${wm}</div>
      <svg class="bx-strokes" viewBox="0 0 600 200" preserveAspectRatio="none">
        <path d="M30 150 C120 60 180 170 270 90 S420 60 470 120 S560 170 590 70" /></svg>
      <div class="bx-splats">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <button class="bx-skip">${t('Skip')}</button></div>`;
    const letters = [...el.querySelectorAll('.bx-paint .wm-letter')];
    letters.forEach((l, i) => { l.style.animationDelay = (0.6 + i * 0.95) + 's'; });
    let gone = false;
    const go = () => { if (gone) return; gone = true; el.querySelector('.bx-intro').classList.add('out'); setTimeout(next, 600); };
    el.querySelector('.bx-skip').onclick = go;
    setTimeout(go, 7000);
  }
  function card(title, sub, inner, opts = {}) {
    el.innerHTML = `<div class="bx-card ${opts.cls || ''}">
      <div class="bx-dots">${steps.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>
      ${opts.top || ''}<h1>${h(title)}</h1>${sub ? `<p class="bx-sub">${h(sub)}</p>` : ''}<div class="bx-body">${inner}</div>
      <div class="bx-nav">${step > 1 ? `<button class="bx-back">${h(t('Back'))}</button>` : '<span></span>'}
        <button class="bx-next">${h(opts.nextLabel || t('Next'))}</button></div></div>`;
    const c = el.querySelector('.bx-card');
    c.animate([{ transform: `translateX(${A.dir > 0 ? 60 : -60}px) scale(.96)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.34,1.25,.64,1)' });
    [...c.querySelectorAll('.bx-body > *, .bx-body .pick')].forEach((x, i) => x.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 80 + i * 35, easing: 'cubic-bezier(.2,0,0,1)', fill: 'backwards' }));
    const b = c.querySelector('.bx-back'); if (b) b.onclick = () => { A.dir = -1; step--; steps[step](); };
    c.querySelector('.bx-next').onclick = () => (opts.onNext ? opts.onNext() : next());
    return c;
  }
  function picks(c, sel, fn) {
    c.querySelectorAll('.pick').forEach((p) => p.onclick = () => { c.querySelectorAll('.pick').forEach((x) => x.classList.toggle('sel', x === p)); fn(p.dataset.v); });
  }
  function next() { A.dir = 1; step++; if (step < steps.length) steps[step](); else finish(); }
  function finish() {
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' }).onfinish = () => { el.remove(); A.onDone && A.onDone(); };
  }
  const S = () => A.settings;
  steps = [
    intro,
    () => { const c = card(t('Pick your language'), '', `<div class="pick-list">${LANGS.map(([k, n]) => `<button class="pick ${LANG === k ? 'sel' : ''}" data-v="${k}">${n}</button>`).join('')}</div>`);
      picks(c, '', (v) => { S().lang = v; A.save(); setLanguage(v); steps[step](); }); },
    () => card(t('Welcome to Binkx'), t('A colourful, bouncy browser that’s all yours. Let’s make it feel like home — it takes about a minute.'), `<div class="bx-hero">${A.wordmark()}</div>`),
    () => { const c = card(t('Pick your colours'), t('Rainbow gives every tab its own colour.'), `<div class="pick-swatches">${A.themes.map((th) => `<button class="pick sw ${S().theme === th.id ? 'sel' : ''}" data-v="${th.id}" style="background:${A.swatchBg(th)}" title="${h(th.name)}"></button>`).join('')}</div>`);
      picks(c, '', (v) => { S().theme = v; A.save(); A.applyTheme(); }); },
    () => { const cur = S().mode === 'dark' && S().oled ? 'oled' : S().mode;
      const c = card(t('Light or dark?'), t('OLED is pure black — perfect for night time.'), `<div class="pick-row">${[['system', 'System'], ['light', 'Light'], ['dark', 'Dark'], ['oled', 'OLED black']].map(([v, l]) => `<button class="pick mode m-${v} ${cur === v ? 'sel' : ''}" data-v="${v}"><i></i>${h(t(l))}</button>`).join('')}</div>`);
      picks(c, '', (v) => { S().oled = v === 'oled'; S().mode = v === 'oled' ? 'dark' : v; A.save(); A.applyMode(); }); },
    () => { const c = card(t('Pick your AI'), t('One tap on the AI button opens it. You can change it any time.'), `<div class="pick-list ai">${AIS.map((ai) => `<button class="pick ai-pick ${pinnedAI(S()).id === ai.id ? 'sel' : ''}" data-v="${ai.id}">${aiBadgeHtml(ai, 40)}<span><b>${ai.name}</b><small>${h(ai.blurb)}</small></span>${ai.rec ? `<em>${h(t('Recommended'))}</em>` : ''}</button>`).join('')}</div>`, { cls: 'wide' });
      picks(c, '', (v) => { S().ai = v; A.save(); A.onAI && A.onAI(); }); },
    () => { const c = card(t('How do you search?'), '', `<div class="pick-list">${Object.entries(A.engines).map(([k, e]) => `<button class="pick ${S().engine === k ? 'sel' : ''}" data-v="${k}">${h(e.name)}</button>`).join('')}</div>`);
      picks(c, '', (v) => { S().engine = v; A.save(); }); },
    () => { const signed = A.account && A.account();
      const c = card(t('Bring your stuff'), t('Sign in with Google to send tabs, links and files between your phone and computer with Binkx Link.'),
        signed ? `<div class="bx-signed">✓ ${h(signed.name || '')}</div>` : `<button class="bx-google"><b>G</b>${h(t('Sign in with Google'))}</button>`,
        { nextLabel: signed ? t('Next') : t('Maybe later') });
      const g = c.querySelector('.bx-google'); if (g) g.onclick = async () => { const ok = await A.signIn(); if (ok) steps[step](); }; },
    () => card(t('Little things you’ll love'), '', `<div class="bx-feats">${(A.features || []).map(([ic, ti, su], i) => `<div class="bx-feat" style="--i:${i}"><span><svg><use href="#i-${ic}"/></svg></span><div><b>${h(t(ti))}</b><small>${h(t(su))}</small></div></div>`).join('')}</div>`),
    () => card(t('You’re all set!'), t('Enjoy Binkx. Everything you picked can be changed in Settings.'), `<div class="bx-hero done">${A.wordmark()}</div>`, { nextLabel: t('Start browsing') })
  ];
  return {
    start(adapter) {
      A = adapter; A.dir = 1; step = 0;
      el = document.createElement('section');
      el.className = 'bx-setup';
      document.body.appendChild(el);
      steps[0]();
    }
  };
})();

/* advanced blocking: hides leftover ad boxes on the page (Windows; Android has the same list natively) */
const ADS_CSS = `.adsbygoogle,ins.adsbygoogle,[id^='google_ads'],[id*='div-gpt-ad'],[id*='taboola'],[id*='outbrain'],[class*='taboola'],[class*='OUTBRAIN'],
.ad-slot,.ad-banner,.ad-container,.ad-wrapper,.advert,.advertisement,[aria-label='Advertisement'],[data-ad-slot],[data-google-query-id],
iframe[src*='doubleclick'],iframe[id^='google_ads_iframe']{display:none!important}`;
