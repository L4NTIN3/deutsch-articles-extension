const uiStrings = {
  fi: {
    title: 'Saksan artikkelit',
    der: 'der (Maskuliini)',
    die: 'die (Feminiini)',
    das: 'das (Neutri)',
    disable: 'Poista käytöstä',
    enable: 'Ota käyttöön'
  },
  en: {
    title: 'German articles',
    der: 'der (Masculine)',
    die: 'die (Feminine)',
    das: 'das (Neuter)',
    disable: 'Disable',
    enable: 'Enable'
  }
};

const btn = document.getElementById('toggleBtn');
const langSelect = document.getElementById('langSelect');

function renderPopup(lang, isEnabled) {
  const t = uiStrings[lang] || uiStrings.en;
  document.documentElement.lang = lang;
  document.getElementById('titleText').textContent = t.title;
  document.getElementById('derLabel').textContent = t.der;
  document.getElementById('dieLabel').textContent = t.die;
  document.getElementById('dasLabel').textContent = t.das;
  btn.textContent = isEnabled ? t.disable : t.enable;
  langSelect.value = lang;
}

chrome.storage.local.get(['enabled', 'lang'], (res) => {
  const lang = res.lang || 'fi';
  const isEnabled = res.enabled !== false;
  renderPopup(lang, isEnabled);
});

langSelect.addEventListener('change', () => {
  const newLang = langSelect.value;
  chrome.storage.local.set({ lang: newLang }, () => {
    chrome.storage.local.get(['enabled'], (res) => {
      renderPopup(newLang, res.enabled !== false);
      chrome.tabs.reload();
    });
  });
});

btn.addEventListener('click', () => {
  chrome.storage.local.get(['enabled', 'lang'], (res) => {
    const newState = !(res.enabled !== false);
    chrome.storage.local.set({ enabled: newState }, () => {
      renderPopup(res.lang || 'fi', newState);
      chrome.tabs.reload();
    });
  });
});