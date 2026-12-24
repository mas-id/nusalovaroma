import { en } from './lang/en.js';
import { id } from './lang/id.js';

const dictionaries = { en, id };
const languageButton = document.querySelector('#language-switch');
let activeLanguage = document.documentElement.lang === 'id' ? 'id' : 'en';

try {
  const savedLanguage = localStorage.getItem('site-language');
  if (Object.prototype.hasOwnProperty.call(dictionaries, savedLanguage)) activeLanguage = savedLanguage;
} catch (error) {}

function translateElement(element) {
  const key = element.dataset.lang;
  if (!key) return;
  var isTextField = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;
  var translatedText = dictionaries[activeLanguage][key];
  if (element.dataset.langValues) {
    try {
      const values = JSON.parse(element.dataset.langValues);
      Object.keys(values).forEach(function (name) {
        values[name] = window.textForEnglish(values[name]);
      });
      translatedText = window.textForKey(key, values);
    } catch (error) {}
  }
  if (typeof translatedText === 'string') {
    if (element.hasAttribute('data-lang-button')) {
      const values = element.dataset.langValues ? JSON.parse(element.dataset.langValues) : {};
      element.setAttribute('aria-label', window.textForKey(key, values));
      element.textContent = activeLanguage.toUpperCase();
      return;
    }
    if (element.hasAttribute('data-lang-aria-label')) {
      element.setAttribute('aria-label', translatedText);
    } else if (element.hasAttribute('data-lang-title')) {
      element.title = dictionaries[activeLanguage][element.dataset.langTitleKey || key] || translatedText;
    } else if (element.tagName === 'META') {
      element.setAttribute('content', translatedText);
    } else if (isTextField) {
      element.placeholder = translatedText;
    } else if (element.textContent.trim().replace(/\s+/g, ' ') !== translatedText) {
      element.textContent = translatedText;
    }
  }
}
function translatePage(language = activeLanguage) {
  activeLanguage = Object.prototype.hasOwnProperty.call(dictionaries, language) ? language : 'en';
  document.documentElement.lang = activeLanguage;
  document.querySelectorAll('[data-lang]').forEach(translateElement);
  if (languageButton) {
    languageButton.dataset.activeLanguage = activeLanguage;
    languageButton.dataset.langValues = JSON.stringify({
      language: activeLanguage === 'en' ? 'English' : 'Indonesian',
    });
    translateElement(languageButton);
  }
}

function setLanguage(language) {
  translatePage(language);
  try {
    localStorage.setItem('site-language', activeLanguage);
  } catch (error) {}
  document.dispatchEvent(new CustomEvent('site-language-change', { detail: { language: activeLanguage } }));
}

window.textForKey = function (key, values) {
  var text = dictionaries[activeLanguage][key] || en[key] || key;
  if (values)
    Object.keys(values).forEach(function (name) {
      text = text.replace('{' + name + '}', values[name]);
    });
  return text;
};
window.textForEnglish = function (text) {
  var key = Object.keys(en).find(function (entry) {
    return en[entry] === text;
  });
  return key ? dictionaries[activeLanguage][key] : text;
};
window.langKeyForEnglish = function (text) {
  return (
    Object.keys(en).find(function (entry) {
      return en[entry] === text;
    }) || ''
  );
};
window.translatePage = translatePage;
window.setLanguage = setLanguage;
translatePage();
new MutationObserver(function (records) {
  records.forEach(function (record) {
    record.addedNodes.forEach(function (node) {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches('[data-lang]')) translateElement(node);
      node.querySelectorAll('[data-lang]').forEach(translateElement);
    });
  });
}).observe(document.body, { childList: true, subtree: true });

languageButton?.addEventListener('click', function () {
  setLanguage(activeLanguage === 'en' ? 'id' : 'en');
});
