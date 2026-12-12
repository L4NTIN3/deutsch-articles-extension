let currentLang = 'fi';

const articleMap = {
  'der': 'der', 'den': 'der', 'dem': 'der', 'des': 'der',
  'einen': 'der', 'einem': 'der', 'eines': 'der',
  'dieser': 'der', 'diesen': 'der', 'diesem': 'der', 'dieses': 'der',
  'die': 'die', 'eine': 'die', 'einer': 'die', 'diese': 'die',
  'das': 'das'
};

const dictionary = {
  // Maskuliini (der)
  'Mann': 'der', 'Vater': 'der', 'Sohn': 'der', 'Bruder': 'der', 'Freund': 'der',
  'Tag': 'der', 'Morgen': 'der', 'Abend': 'der', 'Monat': 'der', 'Herbst': 'der',
  'Winter': 'der', 'Frühling': 'der', 'Sommer': 'der', 'Montag': 'der', 'Dienstag': 'der',
  'Mittwoch': 'der', 'Donnerstag': 'der', 'Freitag': 'der', 'Samstag': 'der', 'Sonntag': 'der',
  'Tisch': 'der', 'Stuhl': 'der', 'Hund': 'der', 'Kaffee': 'der', 'Tee': 'der',
  'Wein': 'der', 'Zug': 'der', 'Bus': 'der', 'Weg': 'der', 'Platz': 'der',
  'Kopf': 'der', 'Name': 'der', 'Beruf': 'der', 'Preis': 'der', 'Grund': 'der',

  // Feminiini (die)
  'Frau': 'die', 'Mutter': 'die', 'Tochter': 'die', 'Schwester': 'die', 'Freundin': 'die',
  'Zeit': 'die', 'Woche': 'die', 'Stunde': 'die', 'Minute': 'die', 'Sekunde': 'die',
  'Nacht': 'die', 'Welt': 'die', 'Stadt': 'die', 'Straße': 'die', 'Schule': 'die',
  'Arbeit': 'die', 'Sprache': 'die', 'Frage': 'die', 'Antwort': 'die', 'Hilfe': 'die',
  'Sonne': 'die', 'Luft': 'die', 'Milch': 'die', 'Musik': 'die', 'Hand': 'die',
  'Tür': 'die', 'Uhr': 'die', 'Zahl': 'die', 'Stimme': 'die', 'Geschichte': 'die',

  // Neutri (das)
  'Kind': 'das', 'Mädchen': 'das', 'Haus': 'das', 'Auto': 'das', 'Buch': 'das',
  'Wasser': 'das', 'Brot': 'das', 'Bier': 'das', 'Geld': 'das', 'Jahr': 'das',
  'Ende': 'das', 'Leben': 'das', 'Land': 'das', 'Wort': 'das', 'Bild': 'das',
  'Zimmer': 'das', 'Fenster': 'das', 'Bett': 'das', 'Telefon': 'das', 'Problem': 'das',
  'Beispiel': 'das', 'Ziel': 'das', 'Recht': 'das', 'Licht': 'das', 'Spiel': 'das'
};

const alwaysDativePreps = new Set([
  'aus', 'außer', 'bei', 'gegenüber', 'mit', 'nach', 'seit', 'von', 'zu'
]);

const alwaysAccusativePreps = new Set([
  'bis', 'durch', 'für', 'gegen', 'ohne', 'um'
]);

const twoWayPreps = new Set([
  'an', 'auf', 'hinter', 'in', 'neben', 'über', 'unter', 'vor', 'zwischen'
]);

const genitivePreps = new Set([
  'während', 'wegen', 'trotz', 'statt', 'anstatt', 'innerhalb', 'außerhalb'
]);

const dativeArticles = new Set([
  'dem', 'der', 'den', 'einem', 'einer', 'diesem', 'dieser', 'diesen'
]);

const genitiveArticles = new Set([
  'der', 'des', 'einer', 'eines', 'dieser', 'dieses'
]);

const tooltipI18n = {
  fi: {
    cases: {
      nominativ: 'Nominatiivi',
      akkusativ: 'Akkusatiivi',
      dativ: 'Datiivi',
      genitiv: 'Genetiivi'
    },
    baseOnly: (gender, noun) => `Perusartikkeli: ${gender} (${gender} ${noun})`,
    inflected: (caseLabel, seen, gender, noun) =>
      `${caseLabel} (siksi "${seen}" eikä "${gender}") • perusartikkeli: ${gender} (${gender} ${noun})`,
    regular: (caseLabel, gender, noun) =>
      `${caseLabel} • perusartikkeli: ${gender} (${gender} ${noun})`
  },
  en: {
    cases: {
      nominativ: 'Nominative',
      akkusativ: 'Accusative',
      dativ: 'Dative',
      genitiv: 'Genitive'
    },
    baseOnly: (gender, noun) => `Base article: ${gender} (${gender} ${noun})`,
    inflected: (caseLabel, seen, gender, noun) =>
      `${caseLabel} (why "${seen}" instead of "${gender}") • base article: ${gender} (${gender} ${noun})`,
    regular: (caseLabel, gender, noun) =>
      `${caseLabel} • base article: ${gender} (${gender} ${noun})`
  }
};

function guessGenderBySuffix(word) {
  if (word.length < 5) return null;
  if (/(ung|heit|keit|schaft|tät|ion|ik|ur|anz|enz|zahl|stadt)$/.test(word)) {
    return 'die';
  }
  if (/(chen|lein|ment|um)$/.test(word)) {
    return 'das';
  }
  if (/(ling|ismus|or)$/.test(word)) {
    return 'der';
  }
  return null;
}

function getPreviousWordRaw(text, index) {
  const before = text.slice(0, index).trimEnd();
  const m = before.match(/([A-ZÄÖÜa-zäöüß]+)$/);
  return m ? m[1] : '';
}

function resolveGenderAndCase(article, noun, prevWordRaw) {
  const art = article.toLowerCase();
  const prevLower = prevWordRaw.toLowerCase();
  const knownGender = dictionary[noun] || guessGenderBySuffix(noun);

  const hasDativePrep = alwaysDativePreps.has(prevLower) || twoWayPreps.has(prevLower);
  const isDative = dativeArticles.has(art) && (
    hasDativePrep || art === 'dem' || art === 'einem' || art === 'diesem'
  );

  const prevIsNoun = /^[A-ZÄÖÜ][a-zäöüß]+$/.test(prevWordRaw);
  const isGenitive = !isDative && genitiveArticles.has(art) && (
    genitivePreps.has(prevLower) || prevIsNoun || art === 'des' || art === 'eines'
  );

  const isAccusative = !isDative && !isGenitive && (
    art === 'den' ||
    art === 'einen' ||
    art === 'diesen' ||
    alwaysAccusativePreps.has(prevLower)
  );

  const caseName = isDative
    ? 'dativ'
    : isGenitive
      ? 'genitiv'
      : isAccusative
        ? 'akkusativ'
        : 'nominativ';

  const gender = knownGender || articleMap[art] || null;
  return { gender, caseName };
}

function buildTooltip(caseName, seenArticle, gender, noun) {
  const t = tooltipI18n[currentLang] || tooltipI18n.en;
  if (!caseName) {
    return t.baseOnly(gender, noun);
  }

  const caseLabel = t.cases[caseName];
  const seenLower = seenArticle.toLowerCase();

  if (seenLower !== gender && caseName !== 'nominativ') {
    return t.inflected(caseLabel, seenLower, gender, noun);
  }

  return t.regular(caseLabel, gender, noun);
}

const combinedRegex = /\b(der|den|dem|des|die|das|eine|einen|einem|eines|einer|dieser|diesen|diesem|dieses|diese)\b(\s+(?:[A-Za-zÄÖÜäöüß-]+\s+){0,2})([A-ZÄÖÜ][a-zäöüß]+)\b|\b([A-ZÄÖÜ][a-zäöüß]{2,})\b/g;

function processTextNode(node) {
  const text = node.nodeValue;
  if (!combinedRegex.test(text)) return;

  combinedRegex.lastIndex = 0;
  const fragment = document.createDocumentFragment();
  let lastIndex = 0;
  let match;
  let modified = false;

  while ((match = combinedRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    if (match[1]) {
      const articleWord = match[1];
      const middleWords = match[2];
      const nounWord = match[3];
      const prevWordRaw = getPreviousWordRaw(text, match.index);
      const { gender, caseName } = resolveGenderAndCase(articleWord, nounWord, prevWordRaw);

      if (gender) {
        const span = document.createElement('span');
        span.className = `de-art-${gender} de-art-processed`;
        span.dataset.deTip = buildTooltip(caseName, articleWord, gender, nounWord);
        span.textContent = `${articleWord}${middleWords}${nounWord}`;
        fragment.appendChild(span);
        modified = true;
      } else {
        fragment.appendChild(document.createTextNode(match[0]));
      }
    } else if (match[4]) {
      const standaloneWord = match[4];
      const gender = dictionary[standaloneWord] || guessGenderBySuffix(standaloneWord);

      if (gender) {
        const span = document.createElement('span');
        span.className = `de-noun-${gender} de-art-processed`;
        span.dataset.deTip = buildTooltip(null, null, gender, standaloneWord);
        span.textContent = standaloneWord;
        fragment.appendChild(span);
        modified = true;
      } else {
        fragment.appendChild(document.createTextNode(standaloneWord));
      }
    }

    lastIndex = combinedRegex.lastIndex;
  }

  if (!modified) return;

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  if (node.parentNode) {
    node.parentNode.replaceChild(fragment, node);
  }
}

function walkDOM(rootNode) {
  if (!rootNode) return;

  if (rootNode.nodeType === Node.ELEMENT_NODE) {
    if (['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'CODE', 'PRE', 'NOSCRIPT'].includes(rootNode.tagName)) {
      return;
    }
    if (rootNode.classList && rootNode.classList.contains('de-art-processed')) {
      return;
    }
  }

  if (rootNode.nodeType === Node.TEXT_NODE) {
    processTextNode(rootNode);
  } else {
    const children = Array.from(rootNode.childNodes);
    for (let i = 0; i < children.length; i++) {
      walkDOM(children[i]);
    }
  }
}

let observer = null;

function startExtension() {
  walkDOM(document.body);

  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const addedNode of mutation.addedNodes) {
        if (addedNode.nodeType === Node.ELEMENT_NODE && !addedNode.classList.contains('de-art-processed')) {
          walkDOM(addedNode);
        } else if (addedNode.nodeType === Node.TEXT_NODE && addedNode.parentNode && !addedNode.parentNode.classList.contains('de-art-processed')) {
          processTextNode(addedNode);
        }
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Tämä lohko kuuluu aina tiedoston viimeiseksi
chrome.storage.local.get(['enabled', 'lang'], (result) => {
  currentLang = result.lang || 'fi';
  if (result.enabled !== false) {
    if (document.body) {
      startExtension();
    } else {
      window.addEventListener('DOMContentLoaded', startExtension);
    }
  }
});