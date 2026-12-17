// English / Spanish switch.
// The page is written in English. Spanish text comes from js/translations.js,
// matched by the English wording. Anything marked translate="no" is left alone.

const LANGUAGE_KEY = "farmclub-language";
const TRANSLATED_ATTRIBUTES = ["placeholder", "aria-label", "content"];
const originalText = new WeakMap(); // text node -> its English text
const originalAttributes = new WeakMap(); // element -> its English attributes
const originalTitle = tidy(document.title);
let currentLanguage = "en";

function tidy(text) {
  return text.replace(/\s+/g, " ").trim();
}

// Returns the text in the current language, or the English if there is no
// translation yet (with a note in the browser console).
function t(english) {
  if (currentLanguage === "en") return english;
  const spanish = SPANISH[english];
  if (!spanish) console.warn("No Spanish translation for:", english);
  return spanish || english;
}

function translatePage(root = document.documentElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('[translate="no"], script, style, title')) {
      continue;
    }
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);

    const raw = originalText.get(node);
    const english = tidy(raw);
    if (!/\p{L}/u.test(english)) continue; // only numbers, emoji, or spaces

    // Keep the spaces around the text, so words don't run together
    const before = raw.match(/^\s*/)[0];
    const after = raw.match(/\s*$/)[0];
    node.nodeValue =
      currentLanguage === "en" ? raw : before + t(english) + after;
  }

  const selector = '[placeholder], [aria-label], meta[name="description"]';
  for (const element of root.querySelectorAll(selector)) {
    if (!originalAttributes.has(element)) originalAttributes.set(element, {});
    const saved = originalAttributes.get(element);
    for (const name of TRANSLATED_ATTRIBUTES) {
      if (!element.hasAttribute(name)) continue;
      saved[name] ??= element.getAttribute(name);
      element.setAttribute(name, t(saved[name]));
    }
  }
}

function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.title = t(originalTitle);
  translatePage();

  // The button always names the other language, in that language
  const other = language === "en" ? "es" : "en";
  const toggle = document.getElementById("language-toggle");
  toggle.textContent = other === "es" ? "Español" : "English";
  toggle.lang = other;
  toggle.hidden = false;

  // Sent with each RSVP, so we know which language to reply in
  document.getElementById("rsvp-language").value =
    language === "es" ? "Spanish" : "English";

  document.dispatchEvent(new Event("languagechange"));
}

// Storage can be blocked by private browsing, so never depend on it
function readSaved(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not saved; everything still works for this visit
  }
}

// First choice: a link ending in ?lang=es. Then what they picked last time.
// Then the language their browser is set to.
function startingLanguage() {
  const choices = [
    new URLSearchParams(location.search).get("lang"),
    readSaved(LANGUAGE_KEY),
    (navigator.language || "").slice(0, 2).toLowerCase(),
  ];
  return choices.find((choice) => choice === "en" || choice === "es") || "en";
}

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("language-toggle").addEventListener("click", () => {
  const next = currentLanguage === "en" ? "es" : "en";
  save(LANGUAGE_KEY, next);
  setLanguage(next);
});

setLanguage(startingLanguage());
