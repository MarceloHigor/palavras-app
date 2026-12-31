// Palavras — versão instalável independente (v1).
//
// Uma palavra de cada vez: categorias grandes, cartões com imagem +
// nome, tocar fala a palavra e o botão "Sílabas" fala sílaba por
// sílaba, devagar (ta-pi-o-ca), acendendo cada sílaba na tela.
// As 99 palavras, o alfabeto, as imagens e as gravações da voz
// infantil brasileira são exatamente as do protótipo aprovado.
//
// Sem conta, sem nuvem e sem token: nada sai deste aparelho.
// A área dos pais (palavras novas com foto, foto no lugar do desenho,
// esconder palavra) guarda tudo só aqui, no armazenamento local do
// navegador (IndexedDB). Depois da primeira abertura, o service
// worker mantém tudo em cache e o aplicativo funciona sem internet.

"use strict";

const DATA = window.PALAVRAS_DATA;
const APP_VERSION = 1;
const appEl = document.getElementById("app");

/* ------------------------------------------------------------------ */
/* Ícones (desenhados aqui, sem biblioteca externa)                    */
/* ------------------------------------------------------------------ */
const ICONS = {
  volume:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>',
  volumeBig:
    '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>',
  syllables:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4"/><path d="M8 7v10"/><path d="M12 4v16"/><path d="M16 7v10"/><path d="M20 10v4"/></svg>',
  syllablesBig:
    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4"/><path d="M8 7v10"/><path d="M12 4v16"/><path d="M16 7v10"/><path d="M20 10v4"/></svg>',
  back:
    '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
  backSmall:
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
  play:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  chevL:
    '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg>',
  chevR:
    '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></svg>',
  gear:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>',
  pencil:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.9 4.1a2.3 2.3 0 0 1 3.2 3.2L8.5 18.9 4 20l1.1-4.5z"/></svg>',
  trash:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
  plus:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  eye:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6 0 9.5 7 9.5 7a17.6 17.6 0 0 1-2.7 3.4M6.6 6.9C3.8 8.9 2.5 12 2.5 12S6 19 12 19c1.5 0 2.9-.4 4.1-1"/></svg>',
  imagePlus:
    '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m5 19 5-5 3.5 3.5L17 14l2 2"/></svg>',
  imagePlusSmall:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m5 19 5-5 3.5 3.5L17 14l2 2"/></svg>',
  download:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  check:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
};

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
function categoryById(id) {
  return DATA.categories.find((c) => c.id === id) || DATA.categories[0];
}

/* ------------------------------------------------------------------ */
/* Separação de sílabas das palavras criadas pelos pais                */
/* (mesmas regras do protótipo: ditongos juntos, hiatos separados,    */
/* ch/lh/nh, rr/ss, encontros br/vr/tr)                               */
/* ------------------------------------------------------------------ */
const VOWELS = "aeiouáéíóúâêôãõàü";
const STRONG = "aeoáéóâêôà";
const ACCENTED_WEAK = "íú";
const isVowel = (ch) => VOWELS.includes(ch);

function vowelNuclei(seq, afterQG) {
  const nuclei = [];
  let i = 0;
  while (i < seq.length) {
    const a = seq[i] || "";
    const b = seq[i + 1] || "";
    const c = seq[i + 2] || "";
    if ((a === "ã" && (b === "o" || b === "e")) || (a === "õ" && b === "e")) {
      nuclei.push(a + b);
      i += 2;
      continue;
    }
    if (afterQG && i === 0 && (a === "u" || a === "ü") && STRONG.includes(b) && (c === "i" || c === "u")) {
      nuclei.push(a + b + c);
      i += 3;
      continue;
    }
    if (b) {
      const falling = STRONG.includes(a) && (b === "i" || b === "u") && !ACCENTED_WEAK.includes(b);
      const risingAfterQG = afterQG && i === 0 && (a === "u" || a === "ü") && STRONG.includes(b);
      const weakPair = (a === "i" || a === "u") && (b === "u" || b === "i") && a !== b;
      if (falling || risingAfterQG || weakPair) {
        nuclei.push(a + b);
        i += 2;
        continue;
      }
    }
    nuclei.push(a);
    i += 1;
  }
  return nuclei;
}

function syllableParts(word) {
  const result = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i] || "";
    if (isVowel(ch)) {
      let j = i;
      while (j < word.length && isVowel(word[j] || "")) j++;
      const prev = (result[result.length - 1] || {}).text || "";
      const afterQG = prev.endsWith("q") || prev.endsWith("g");
      for (const nucleus of vowelNuclei(word.slice(i, j), afterQG)) {
        result.push({ text: nucleus, vowel: true });
      }
      i = j;
    } else {
      const pair = word.slice(i, i + 2);
      const next = word[i + 2] || "";
      if (pair === "ch" || pair === "lh" || pair === "nh") {
        result.push({ text: pair, vowel: false });
        i += 2;
      } else if ((pair === "qu" || pair === "gu") && "eiéíê".includes(next)) {
        result.push({ text: pair, vowel: false });
        i += 2;
      } else {
        result.push({ text: ch, vowel: false });
        i += 1;
      }
    }
  }
  return result;
}

const onsetCluster = (a, b) => a.length === 1 && (b === "l" || b === "r") && !"lr".includes(a);

function syllabifyPart(word) {
  const ps = syllableParts(word);
  const nuclei = ps.filter((p) => p.vowel).length;
  if (nuclei <= 1) return word ? [word] : [];
  const syllables = [];
  let current = "";
  let hasNucleus = false;
  for (let i = 0; i < ps.length; i++) {
    const part = ps[i];
    if (!part) continue;
    if (part.vowel && hasNucleus) {
      syllables.push(current);
      current = part.text;
      continue;
    }
    if (!part.vowel && hasNucleus) {
      const consonants = [];
      let j = i;
      while (j < ps.length && !ps[j].vowel) {
        consonants.push(ps[j].text);
        j++;
      }
      if (j >= ps.length) {
        current += consonants.join("");
        i = j - 1;
        break;
      }
      let onset = 1;
      const lastTwo = consonants.slice(-2);
      if (consonants.length >= 2 && lastTwo[0] && lastTwo[1] && onsetCluster(lastTwo[0], lastTwo[1])) {
        onset = 2;
      }
      const coda = consonants.slice(0, consonants.length - onset).join("");
      const nextOnset = consonants.slice(consonants.length - onset).join("");
      syllables.push(current + coda);
      current = nextOnset;
      hasNucleus = false;
      i = j - 1;
      continue;
    }
    current += part.text;
    if (part.vowel) hasNucleus = true;
  }
  if (current) syllables.push(current);
  return syllables;
}

function syllabifyWord(word) {
  const clean = word.toLowerCase().trim();
  if (!clean) return [];
  return clean
    .split(/[\s-]+/)
    .flatMap((part) => syllabifyPart(part.replace(/[^\p{L}]/gu, "")))
    .filter(Boolean);
}

// Como falar uma sílaba de palavra dos pais com a voz do aparelho
// (lo final vira lu, te/de viram ti/di, sa entre vogais vira za,
// ç inicial vira s para a voz não soletrar a sílaba).
function spokenSyllable(syllables, index) {
  const syllable = syllables[index] || "";
  const isLast = index === syllables.length - 1;
  const prev = syllables[index - 1] || "";
  let spoken = syllable;
  if (spoken.startsWith("ç")) {
    spoken = "s" + spoken.slice(1);
  } else if (spoken.startsWith("s") && /[aeiouáéíóúâêôãõ]$/.test(prev)) {
    spoken = "z" + spoken.slice(1);
  }
  if (spoken === "que") return isLast ? "qui" : "qué";
  if (!isLast && (spoken === "me" || spoken === "se")) return spoken.replace("e", "ê");
  if (isLast && syllables.length > 1) {
    if (/[^aeiouáéíóúâêôãõ]o$/.test(spoken)) return spoken.slice(0, -1) + "u";
    if (/[^aeiouáéíóúâêôãõ]e$/.test(spoken)) return spoken.slice(0, -1) + "i";
  }
  return spoken;
}

/* ------------------------------------------------------------------ */
/* Dados dos pais: só neste aparelho (IndexedDB, reserva localStorage) */
/* ------------------------------------------------------------------ */
let parentState = { customWords: [], overrides: {} };

function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("palavras-local", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("kv");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function loadParentState() {
  try {
    const db = await idbOpen();
    const value = await new Promise((resolve, reject) => {
      const req = db.transaction("kv").objectStore("kv").get("state");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (value && Array.isArray(value.customWords) && value.overrides) {
      parentState = value;
      return;
    }
  } catch { /* cai para o localStorage abaixo */ }
  try {
    const raw = localStorage.getItem("palavras-local-state");
    if (raw) {
      const value = JSON.parse(raw);
      if (value && Array.isArray(value.customWords) && value.overrides) parentState = value;
    }
  } catch { /* começa limpo */ }
}
async function saveParentState() {
  try {
    const db = await idbOpen();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put(parentState, "state");
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    return;
  } catch { /* tenta o localStorage */ }
  localStorage.setItem("palavras-local-state", JSON.stringify(parentState));
}

/* ------------------------------------------------------------------ */
/* Som: gravações aprovadas + voz do aparelho como reserva             */
/* ------------------------------------------------------------------ */
let currentAudio = null;
let speakToken = 0;
let speakingSyllable = null; // { key, index }

function wakeVoices() {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.getVoices();
  synth.addEventListener?.("voiceschanged", () => synth.getVoices());
}

// Voz do aparelho em português do Brasil (palavras dos pais e reserva
// se a gravação não começar): prefere voz feminina brasileira, fala
// devagar e com tom mais alto, combinando com a voz infantil gravada.
function speakWithDeviceVoice(label, onDone, rate = 0.75) {
  const synth = window.speechSynthesis;
  if (!synth) {
    onDone?.();
    return;
  }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(label);
  if (onDone) {
    utterance.onend = onDone;
    utterance.onerror = onDone;
  }
  utterance.lang = "pt-BR";
  utterance.rate = rate;
  utterance.pitch = 1.55;
  const portuguese = synth
    .getVoices()
    .filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("pt"));
  const brazilian = portuguese.filter((v) =>
    v.lang.toLowerCase().replace("_", "-").includes("br"),
  );
  const femaleNames = /maria|luciana|francisca|camila|vit[óo]ria|fernanda|female|feminina/i;
  const maleNames = /daniel|ricardo|felipe|male|masculina/i;
  const voice =
    brazilian.find((v) => femaleNames.test(v.name)) ||
    brazilian.find((v) => !maleNames.test(v.name)) ||
    brazilian[0] ||
    portuguese[0];
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

function stopAll() {
  speakToken++;
  currentAudio?.pause();
  currentAudio = null;
  window.speechSynthesis?.cancel();
  setSpeakingSyllable(null);
}

function setSpeakingSyllable(next) {
  speakingSyllable = next;
  document.querySelectorAll(".chip").forEach((chip) => {
    const on =
      next && chip.dataset.key === next.key && Number(chip.dataset.index) === next.index;
    chip.classList.toggle("chip--on", Boolean(on));
    chip.style.backgroundColor = on ? chip.dataset.color : "";
  });
}

function speak(item) {
  const token = ++speakToken;
  setSpeakingSyllable(null);
  currentAudio?.pause();
  currentAudio = null;
  window.speechSynthesis?.cancel();
  if (!item.audio) {
    speakWithDeviceVoice(item.label);
    return;
  }
  // Um reprodutor novo a cada toque: reaproveitar o mesmo elemento
  // fazia o som sair uma vez e depois parar.
  const audio = new Audio(item.audio);
  audio.preload = "auto";
  currentAudio = audio;
  let started = false;
  audio.addEventListener("playing", () => { started = true; }, { once: true });
  const fallback = () => {
    if (started || speakToken !== token) return;
    started = true;
    audio.pause();
    speakWithDeviceVoice(item.label);
  };
  audio.addEventListener("error", fallback, { once: true });
  // Se a gravação não começar em 1,5 s, a voz do aparelho fala —
  // tocar num cartão nunca pode ficar sem som.
  window.setTimeout(fallback, 1500);
  audio.play().catch(fallback);
}

async function speakSyllablesWithDevice(item, token) {
  for (let i = 0; i < item.syllables.length; i++) {
    if (speakToken !== token) return;
    setSpeakingSyllable({ key: item.key, index: i });
    await new Promise((resolve) => {
      speakWithDeviceVoice(spokenSyllable(item.syllables, i), resolve, 0.6);
      window.setTimeout(resolve, 4000);
    });
    if (speakToken !== token) return;
    await new Promise((resolve) => window.setTimeout(resolve, 350));
  }
  if (speakToken === token) {
    window.setTimeout(() => {
      if (speakToken === token) setSpeakingSyllable(null);
    }, 700);
  }
}

function speakSyllables(item) {
  if (!item.syllables.length) return;
  const token = ++speakToken;
  currentAudio?.pause();
  currentAudio = null;
  window.speechSynthesis?.cancel();
  const url = item.syllableAudio || (item.syllables.length === 1 ? item.audio : null);
  if (!url) {
    speakSyllablesWithDevice(item, token);
    return;
  }
  const audio = new Audio(url);
  audio.preload = "auto";
  currentAudio = audio;
  const starts =
    item.starts && item.starts.length === item.syllables.length
      ? item.starts
      : item.syllables.map((_, i) => i);
  let started = false;
  audio.addEventListener(
    "playing",
    () => {
      started = true;
      starts.forEach((start, index) => {
        window.setTimeout(() => {
          if (speakToken === token) setSpeakingSyllable({ key: item.key, index });
        }, start * 1000);
      });
    },
    { once: true },
  );
  audio.addEventListener(
    "ended",
    () => {
      window.setTimeout(() => {
        if (speakToken === token) setSpeakingSyllable(null);
      }, 700);
    },
    { once: true },
  );
  const fallback = () => {
    if (started || speakToken !== token) return;
    started = true;
    audio.pause();
    speakSyllablesWithDevice(item, token);
  };
  audio.addEventListener("error", fallback, { once: true });
  window.setTimeout(fallback, 1500);
  audio.play().catch(fallback);
}

// Deixa os sons da categoria prontos, para cada toque sair na hora
// (com o cache offline, eles já estão no aparelho).
let preloaded = [];
function preloadAudio(items) {
  const urls = [
    ...new Set(items.flatMap((i) => [i.audio, i.syllableAudio]).filter(Boolean)),
  ];
  preloaded = urls.map((url) => {
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.load();
    return audio;
  });
}

/* ------------------------------------------------------------------ */
/* Itens de uma categoria (catálogo + palavras dos pais)               */
/* ------------------------------------------------------------------ */
function itemsFor(categoryId) {
  if (categoryId === "alfabeto") {
    return DATA.letters.map((l) => ({
      key: `letra-${l.letter}`,
      label: l.letter,
      image: null,
      audio: l.audio,
      letter: l.letter,
      letterColor: l.color,
      syllables: [],
      syllableAudio: null,
      starts: [],
    }));
  }
  const catalog = DATA.words
    .filter((w) => w.category === categoryId)
    .filter((w) => !parentState.overrides[w.slug]?.hidden)
    .map((w) => ({
      key: w.slug,
      label: capitalize(w.word),
      image: parentState.overrides[w.slug]?.image || w.image,
      audio: w.audio,
      syllables: w.syllables,
      syllableAudio: w.syllableAudio,
      starts: w.starts,
    }));
  const custom = parentState.customWords
    .filter((w) => w.category === categoryId)
    .map((w) => ({
      key: `custom-${w.id}`,
      label: capitalize(w.word),
      image: w.image || null,
      audio: null,
      syllables: syllabifyWord(w.word),
      syllableAudio: null,
      starts: [],
    }));
  return [...catalog, ...custom];
}

function chipsHtml(item, color, large) {
  if (!item.syllables.length) return "";
  const chips = item.syllables
    .map(
      (s, i) =>
        `<span class="chip" data-key="${esc(item.key)}" data-index="${i}" data-color="${esc(color)}">${esc(s)}</span>`,
    )
    .join("");
  return `<span class="chips${large ? " chips--lg" : ""}" aria-hidden="true">${chips}</span>`;
}

function pop(cardEl) {
  if (!cardEl) return;
  cardEl.classList.remove("word-pop");
  void cardEl.offsetWidth;
  cardEl.classList.add("word-pop");
  cardEl.addEventListener("animationend", () => cardEl.classList.remove("word-pop"), {
    once: true,
  });
}

/* ------------------------------------------------------------------ */
/* Telas                                                               */
/* ------------------------------------------------------------------ */
let view = { kind: "home" };

function render() {
  stopAll();
  if (view.kind === "home") renderHome();
  else if (view.kind === "category") renderCategory(view.id);
  else if (view.kind === "focus") renderFocus(view.id, view.index);
  else if (view.kind === "parents") renderParents();
  window.scrollTo(0, 0);
}

function renderHome() {
  const [comida, ...rest] = DATA.categories;
  appEl.innerHTML = `
    <main class="screen screen--full">
      <p class="home-hint">Toque em uma categoria</p>
      <div class="home-grid">
        <button type="button" class="cat-tile cat-tile--wide" data-cat="${comida.id}"
          aria-label="Categoria ${esc(comida.name)}"
          style="border-color:${comida.color};background-color:${comida.soft}">
          <img src="${comida.tile}" alt="">
          <span class="cat-name" style="color:${comida.color}">${esc(comida.name)}</span>
        </button>
        ${rest
          .map(
            (cat) => `
          <button type="button" class="cat-tile" data-cat="${cat.id}"
            aria-label="Categoria ${esc(cat.name)}"
            style="border-color:${cat.color};background-color:${cat.soft}">
            ${
              cat.tile
                ? `<img src="${cat.tile}" alt="">`
                : `<span class="cat-aa" aria-hidden="true" style="color:${cat.color}">Aa</span>`
            }
            <span class="cat-name" style="color:${cat.color}">${esc(cat.name)}</span>
          </button>`,
          )
          .join("")}
      </div>
      <div class="parents-link-row">
        <button type="button" class="parents-link" id="parentsBtn">${ICONS.gear} Para os pais</button>
      </div>
    </main>`;
  appEl.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      view = { kind: "category", id: btn.dataset.cat };
      render();
    });
  });
  document.getElementById("parentsBtn").addEventListener("click", () => {
    view = { kind: "parents" };
    render();
  });
}

function cardHtml(item, color) {
  const visual = item.letter
    ? `<span class="word-letter" aria-hidden="true" style="color:${item.letterColor || color}">${esc(item.letter)}</span>`
    : item.image
      ? `<img src="${esc(item.image)}" alt="">`
      : `<span class="word-initial" aria-hidden="true" style="color:${color}">${esc(item.label.charAt(0).toUpperCase())}</span>`;
  return `
    <div class="word-card" style="border-color:${color}">
      <button type="button" class="word-main" data-speak="${esc(item.key)}"
        aria-label="Ouvir a palavra ${esc(item.label)}">
        <span class="volume-badge" aria-hidden="true" style="background-color:${color}">${ICONS.volume}</span>
        ${visual}
        ${
          item.letter
            ? ""
            : `<span class="word-name">${esc(item.label)}</span>${chipsHtml(item, color, false)}`
        }
      </button>
      ${
        item.letter
          ? ""
          : `<button type="button" class="syllables-btn" data-syllables="${esc(item.key)}"
              aria-label="Ouvir as sílabas de ${esc(item.label)}"
              style="border-color:${color};color:${color}">${ICONS.syllables} Sílabas</button>`
      }
    </div>`;
}

function bindCards(items) {
  const byKey = new Map(items.map((i) => [i.key, i]));
  appEl.querySelectorAll("[data-speak]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = byKey.get(btn.dataset.speak);
      if (!item) return;
      speak(item);
      pop(btn.closest(".word-card, .focus-card"));
    });
  });
  appEl.querySelectorAll("[data-syllables]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = byKey.get(btn.dataset.syllables);
      if (item) speakSyllables(item);
    });
  });
}

function renderCategory(categoryId) {
  const category = categoryById(categoryId);
  const items = itemsFor(categoryId);
  preloadAudio(items);
  appEl.innerHTML = `
    <main class="screen">
      <header class="cat-head">
        <div class="topbar">
          <button type="button" class="back-btn" id="backBtn" aria-label="Voltar para as categorias">${ICONS.back}</button>
          <h1 style="color:${category.color}">${esc(category.name)}</h1>
        </div>
        ${
          items.length
            ? `<button type="button" class="focus-btn" id="focusBtn" style="background-color:${category.color}">${ICONS.play} Uma por vez</button>`
            : ""
        }
      </header>
      ${
        items.length === 0
          ? `<p class="empty-note">Nenhuma palavra aqui agora. Os pais podem mostrar palavras de novo na área “Para os pais”.</p>`
          : `<div class="cards${categoryId === "alfabeto" ? " cards--letters" : ""}">
              ${items.map((item) => cardHtml(item, category.color)).join("")}
            </div>`
      }
    </main>`;
  document.getElementById("backBtn").addEventListener("click", () => {
    view = { kind: "home" };
    render();
  });
  document.getElementById("focusBtn")?.addEventListener("click", () => {
    view = { kind: "focus", id: categoryId, index: 0 };
    render();
  });
  bindCards(items);
}

function renderFocus(categoryId, index) {
  const category = categoryById(categoryId);
  const items = itemsFor(categoryId);
  preloadAudio(items);
  const safeIndex = Math.min(Math.max(index, 0), Math.max(items.length - 1, 0));
  const item = items[safeIndex];
  if (!item) {
    appEl.innerHTML = `
      <main class="screen" style="text-align:center;padding-top:2.5rem">
        <p class="empty-note">Nenhuma palavra aqui.</p>
        <button type="button" class="btn btn--soft" id="backBtn">Voltar</button>
      </main>`;
    document.getElementById("backBtn").addEventListener("click", () => {
      view = { kind: "category", id: categoryId };
      render();
    });
    return;
  }
  const visual = item.letter
    ? `<span class="focus-letter" aria-hidden="true" style="color:${item.letterColor || category.color}">${esc(item.letter)}</span>`
    : item.image
      ? `<img src="${esc(item.image)}" alt="">`
      : `<span class="focus-initial" aria-hidden="true" style="color:${category.color}">${esc(item.label.charAt(0).toUpperCase())}</span>`;
  appEl.innerHTML = `
    <main class="screen screen--full">
      <header class="topbar">
        <button type="button" class="back-btn" id="backBtn" aria-label="Voltar para ${esc(category.name)}">${ICONS.back}</button>
        <h1 style="color:${category.color};font-size:1.875rem">${esc(category.name)}</h1>
        <span class="focus-count">${safeIndex + 1} de ${items.length}</span>
      </header>
      <div class="focus-card" style="border-color:${category.color}">
        <button type="button" class="focus-main" id="focusMain"
          aria-label="Ouvir a palavra ${esc(item.label)}">
          ${visual}
          ${
            item.letter
              ? ""
              : `<span class="focus-name">${esc(item.label)}</span>${chipsHtml(item, category.color, true)}`
          }
        </button>
        <div class="focus-actions">
          <button type="button" class="listen-btn" id="listenBtn"
            aria-label="Ouvir a palavra ${esc(item.label)}"
            style="background-color:${category.color}">${ICONS.volumeBig} Ouvir</button>
          ${
            item.letter
              ? ""
              : `<button type="button" class="focus-syllables-btn" id="syllablesBtn"
                  aria-label="Ouvir as sílabas de ${esc(item.label)}"
                  style="border-color:${category.color};color:${category.color}">${ICONS.syllablesBig} Sílabas</button>`
          }
        </div>
      </div>
      <nav class="focus-nav">
        <button type="button" id="prevBtn" aria-label="Palavra anterior"
          style="background-color:${category.color}" ${safeIndex === 0 ? "disabled" : ""}>${ICONS.chevL}</button>
        <button type="button" id="nextBtn" aria-label="Próxima palavra"
          style="background-color:${category.color}" ${safeIndex >= items.length - 1 ? "disabled" : ""}>${ICONS.chevR}</button>
      </nav>
    </main>`;

  const go = (next) => {
    view = {
      kind: "focus",
      id: categoryId,
      index: Math.min(Math.max(next, 0), items.length - 1),
    };
    render();
  };
  document.getElementById("backBtn").addEventListener("click", () => {
    view = { kind: "category", id: categoryId };
    render();
  });
  document.getElementById("prevBtn").addEventListener("click", () => go(safeIndex - 1));
  document.getElementById("nextBtn").addEventListener("click", () => go(safeIndex + 1));
  const main = document.getElementById("focusMain");
  let touchX = null;
  main.addEventListener("click", () => {
    speak(item);
    pop(main.closest(".focus-card"));
  });
  main.addEventListener("touchstart", (e) => {
    touchX = e.touches[0]?.clientX ?? null;
  }, { passive: true });
  main.addEventListener("touchend", (e) => {
    const end = e.changedTouches[0]?.clientX;
    if (touchX == null || end == null) return;
    if (end - touchX < -60) go(safeIndex + 1);
    else if (end - touchX > 60) go(safeIndex - 1);
    touchX = null;
  }, { passive: true });
  document.getElementById("listenBtn").addEventListener("click", () => {
    speak(item);
    pop(main.closest(".focus-card"));
  });
  document.getElementById("syllablesBtn")?.addEventListener("click", () => speakSyllables(item));

  // Fala a palavra quando o cartão aparece (ele já tocou para chegar aqui).
  speak(item);
}

/* ------------------------------------------------------------------ */
/* Para os pais (tudo guardado só neste aparelho)                      */
/* ------------------------------------------------------------------ */
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.getElementById("installBtn")?.removeAttribute("hidden");
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  const line = document.getElementById("installStatus");
  if (line) line.textContent = "Aplicativo instalado neste aparelho.";
  document.getElementById("installBtn")?.setAttribute("hidden", "");
});

// Reduz a foto escolhida para no máximo 800px, para guardar leve.
async function photoToDataUrl(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível preparar a foto.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function renderParents() {
  const parentCategories = DATA.categories.filter((c) => c.id !== "alfabeto");
  let editingId = null;
  let pendingPhoto = null; // dataURL novo
  let keepPhoto = null; // foto atual ao editar
  let removePhoto = false;
  let listCategory = "familia";
  let fileTarget = { kind: "form" };

  appEl.innerHTML = `
    <main class="screen parents">
      <header class="topbar">
        <button type="button" class="back-btn" id="backBtn" aria-label="Voltar">${ICONS.backSmall}</button>
        <h1>Para os pais</h1>
      </header>
      <p class="intro">
        Aqui vocês adicionam palavras novas com foto, trocam o desenho de um cartão por
        uma foto de verdade (o pai, a mãe, a casa de vocês) e escondem palavras que
        ainda não querem mostrar. Cada cartão tem dois sons: tocar na imagem fala a
        palavra, e o botão “Sílabas” fala sílaba por sílaba, devagar (ta-pi-o-ca),
        acendendo cada sílaba na tela para ele entender como pronunciar.
      </p>
      <p class="intro">
        <strong>Tudo fica só neste aparelho</strong> — sem conta, sem nuvem e sem
        enviar nada para a internet. Depois da primeira abertura, o aplicativo
        funciona sem internet, com todas as palavras, imagens e sons.
      </p>
      <div id="parentsError"></div>
      <input type="file" accept="image/*" id="photoInput" class="hidden-input" aria-label="Escolher foto">
      <input type="file" accept="application/json,.json" id="backupInput" class="hidden-input" aria-label="Escolher arquivo de cópia de segurança">

      <section class="panel" aria-labelledby="installTitle">
        <h2 id="installTitle">Aplicativo neste aparelho</h2>
        <p class="status-line" id="offlineStatus">Conferindo se já está pronto para usar sem internet…</p>
        <p class="status-line" id="installStatus"></p>
        <div class="btn-row">
          <button type="button" class="btn btn--primary" id="installBtn" hidden>Instalar aplicativo</button>
        </div>
        <p class="hint">
          Se o botão de instalar não aparecer, abra o menu do navegador (⋮) e toque em
          “Instalar aplicativo” ou “Adicionar à tela inicial”. Instalado, ele abre em
          tela cheia, sem a barra do navegador, e aparece na lista de aplicativos.
        </p>
        <p class="hint">Palavras, versão ${APP_VERSION} — 99 palavras e o alfabeto.</p>
      </section>

      <section class="panel" aria-labelledby="formTitle">
        <h2 id="formTitle">Nova palavra</h2>
        <form id="wordForm" novalidate>
          <div class="field">
            <label for="wordInput">Palavra</label>
            <input type="text" id="wordInput" maxlength="40" autocomplete="off"
              placeholder="Ex.: vovó, cachorro, escola">
            <p class="field-error" id="wordError" hidden></p>
          </div>
          <div class="field">
            <label for="categorySelect">Categoria</label>
            <select id="categorySelect">
              ${parentCategories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="photo-row">
            <span id="photoPreviewWrap"></span>
            <div class="photo-actions">
              <button type="button" class="btn btn--soft" id="pickPhotoBtn">Adicionar foto</button>
              <button type="button" class="btn btn--danger-text" id="removePhotoBtn" hidden>Tirar foto</button>
            </div>
          </div>
          <p class="hint">
            A foto é opcional. Sem foto, o cartão mostra a primeira letra da palavra. A
            voz das palavras novas é a voz do aparelho.
          </p>
          <div class="btn-row">
            <button type="submit" class="btn btn--primary" id="saveWordBtn">${ICONS.plus} Adicionar palavra</button>
            <button type="button" class="btn btn--ghost" id="cancelEditBtn" hidden>${ICONS.x} Cancelar</button>
          </div>
        </form>
      </section>

      <section aria-labelledby="customTitle">
        <h2 id="customTitle">Palavras de vocês</h2>
        <div id="customList"></div>
      </section>

      <section aria-labelledby="catalogTitle">
        <h2 id="catalogTitle">Palavras do aplicativo</h2>
        <p class="intro">Troque o desenho por uma foto ou esconda a palavra por enquanto.</p>
        <div class="field">
          <label for="listCategorySelect">Categoria</label>
          <select id="listCategorySelect">
            ${parentCategories.map((c) => `<option value="${c.id}"${c.id === listCategory ? " selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select>
        </div>
        <div id="catalogList"></div>
      </section>

      <section class="panel" aria-labelledby="backupTitle">
        <h2 id="backupTitle">Cópia de segurança</h2>
        <p>
          As palavras e fotos de vocês ficam só neste aparelho. Guarde uma cópia para
          não perder nada se trocar de tablet ou celular, ou se desinstalar o aplicativo.
        </p>
        <div class="btn-row">
          <button type="button" class="btn btn--soft" id="exportBtn">${ICONS.download} Guardar cópia</button>
          <button type="button" class="btn btn--soft" id="importBtn">Restaurar cópia</button>
        </div>
      </section>

      <p class="credit">
        Desenhos dos cartões: pictogramas ARASAAC (licença CC BY-NC-SA), exceto tapioca
        e sono, ilustrados no mesmo estilo. Fonte Baloo 2 (licença aberta OFL).
      </p>
    </main>`;

  const $ = (id) => document.getElementById(id);
  const showError = (message) => {
    $("parentsError").innerHTML = message
      ? `<p class="alert" role="alert">${esc(message)}</p>`
      : "";
  };
  const persist = async () => {
    try {
      await saveParentState();
      showError("");
    } catch {
      showError("Não foi possível guardar neste aparelho. A foto pode ser grande demais; tente uma foto menor.");
    }
  };

  /* Instalação e offline */
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  $("installStatus").textContent = standalone
    ? "Aplicativo instalado neste aparelho."
    : "";
  if (deferredInstallPrompt && !standalone) $("installBtn").removeAttribute("hidden");
  $("installBtn").addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice.catch(() => null);
    deferredInstallPrompt = null;
    $("installBtn").setAttribute("hidden", "");
  });
  (async () => {
    const line = $("offlineStatus");
    try {
      if (!("serviceWorker" in navigator) || !("caches" in window)) {
        line.textContent = "Este navegador não guarda o aplicativo para uso sem internet.";
        return;
      }
      await navigator.serviceWorker.ready;
      const names = await caches.keys();
      let count = 0;
      for (const name of names) {
        if (!name.startsWith("palavras-")) continue;
        count += (await (await caches.open(name)).keys()).length;
      }
      line.innerHTML =
        count > 300
          ? `${ICONS.check} Pronto para usar sem internet (${count} arquivos guardados neste aparelho).`
          : "Guardando as palavras, imagens e sons neste aparelho para usar sem internet… abra de novo em instantes para conferir.";
    } catch {
      line.textContent = "Não foi possível conferir o uso sem internet neste navegador.";
    }
  })();

  /* Formulário de palavra nova / edição */
  const renderPhotoPreview = () => {
    const preview = pendingPhoto || (removePhoto ? null : keepPhoto);
    $("photoPreviewWrap").innerHTML = preview
      ? `<img class="photo-preview" src="${esc(preview)}" alt="Foto escolhida para a palavra">`
      : `<span class="photo-placeholder">${ICONS.imagePlus}</span>`;
    $("pickPhotoBtn").textContent = preview ? "Trocar foto" : "Adicionar foto";
    $("removePhotoBtn").hidden = !preview;
  };
  const resetForm = () => {
    editingId = null;
    pendingPhoto = null;
    keepPhoto = null;
    removePhoto = false;
    $("wordInput").value = "";
    $("wordError").hidden = true;
    $("formTitle").textContent = "Nova palavra";
    $("saveWordBtn").innerHTML = `${ICONS.plus} Adicionar palavra`;
    $("cancelEditBtn").hidden = true;
    renderPhotoPreview();
  };
  renderPhotoPreview();

  $("pickPhotoBtn").addEventListener("click", () => {
    fileTarget = { kind: "form" };
    $("photoInput").click();
  });
  $("removePhotoBtn").addEventListener("click", () => {
    pendingPhoto = null;
    removePhoto = true;
    renderPhotoPreview();
  });
  $("cancelEditBtn").addEventListener("click", resetForm);
  $("wordForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const word = $("wordInput").value.trim().slice(0, 40);
    if (!word) {
      $("wordError").textContent = "Escreva a palavra primeiro.";
      $("wordError").hidden = false;
      return;
    }
    $("wordError").hidden = true;
    const category = $("categorySelect").value;
    const image = pendingPhoto || (removePhoto ? null : keepPhoto);
    if (editingId != null) {
      const existing = parentState.customWords.find((w) => w.id === editingId);
      if (existing) Object.assign(existing, { word, category, image });
    } else {
      parentState.customWords.push({
        id: Date.now(),
        word,
        category,
        image,
      });
    }
    await persist();
    resetForm();
    renderCustomList();
  });

  /* Foto escolhida (formulário ou cartão do catálogo) */
  $("photoInput").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await photoToDataUrl(file);
      if (fileTarget.kind === "form") {
        pendingPhoto = dataUrl;
        removePhoto = false;
        renderPhotoPreview();
      } else {
        const slug = fileTarget.slug;
        parentState.overrides[slug] = {
          ...(parentState.overrides[slug] || {}),
          image: dataUrl,
        };
        await persist();
        renderCatalogList();
      }
    } catch {
      showError("Não foi possível usar essa foto. Tente outra imagem.");
    }
  });

  /* Palavras de vocês */
  function renderCustomList() {
    const wrap = $("customList");
    if (!parentState.customWords.length) {
      wrap.innerHTML = `<p class="intro">Nenhuma palavra criada ainda. A primeira pode ser o nome dele, de um brinquedo ou de uma comida que ele adora.</p>`;
      return;
    }
    wrap.innerHTML = `<ul class="row-list">${parentState.customWords
      .map(
        (w) => `
        <li class="row-item">
          ${
            w.image
              ? `<img class="cover" src="${esc(w.image)}" alt="">`
              : `<span class="row-initial">${esc(w.word.charAt(0).toUpperCase())}</span>`
          }
          <span class="row-text">
            <span class="row-title">${esc(capitalize(w.word))}</span>
            <span class="row-sub">${esc(categoryById(w.category).name)}</span>
          </span>
          <button type="button" class="icon-btn" data-edit="${w.id}" aria-label="Editar a palavra ${esc(w.word)}">${ICONS.pencil}</button>
          <button type="button" class="icon-btn icon-btn--danger" data-delete="${w.id}" aria-label="Apagar a palavra ${esc(w.word)}">${ICONS.trash}</button>
        </li>`,
      )
      .join("")}</ul>`;
    wrap.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = parentState.customWords.find((x) => x.id === Number(btn.dataset.edit));
        if (!w) return;
        editingId = w.id;
        pendingPhoto = null;
        keepPhoto = w.image || null;
        removePhoto = false;
        $("wordInput").value = w.word;
        $("categorySelect").value = w.category;
        $("formTitle").textContent = "Editar palavra";
        $("saveWordBtn").innerHTML = `${ICONS.pencil} Salvar mudanças`;
        $("cancelEditBtn").hidden = false;
        renderPhotoPreview();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    wrap.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        parentState.customWords = parentState.customWords.filter(
          (x) => x.id !== Number(btn.dataset.delete),
        );
        if (editingId === Number(btn.dataset.delete)) resetForm();
        await persist();
        renderCustomList();
      });
    });
  }

  /* Palavras do aplicativo */
  function renderCatalogList() {
    const wrap = $("catalogList");
    const words = DATA.words.filter((w) => w.category === listCategory);
    wrap.innerHTML = `<ul class="row-list">${words
      .map((w) => {
        const override = parentState.overrides[w.slug] || {};
        return `
        <li class="row-item">
          <img src="${esc(override.image || w.image)}" alt="">
          <span class="row-text">
            <span class="row-title">${esc(capitalize(w.word))}</span>
            ${
              override.hidden
                ? `<span class="row-sub row-sub--hidden">Escondida</span>`
                : override.image
                  ? `<span class="row-sub">Com foto de vocês</span>`
                  : ""
            }
          </span>
          ${
            override.image
              ? `<button type="button" class="small-btn" data-unphoto="${w.slug}">Voltar ao desenho</button>`
              : `<button type="button" class="small-btn" data-photo="${w.slug}" aria-label="Colocar uma foto no cartão ${esc(w.word)}">${ICONS.imagePlusSmall} Foto</button>`
          }
          <button type="button" class="icon-btn" data-toggle="${w.slug}"
            aria-label="${override.hidden ? `Mostrar a palavra ${esc(w.word)}` : `Esconder a palavra ${esc(w.word)}`}">
            ${override.hidden ? ICONS.eye : ICONS.eyeOff}
          </button>
        </li>`;
      })
      .join("")}</ul>`;
    wrap.querySelectorAll("[data-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fileTarget = { kind: "override", slug: btn.dataset.photo };
        $("photoInput").click();
      });
    });
    wrap.querySelectorAll("[data-unphoto]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const slug = btn.dataset.unphoto;
        if (parentState.overrides[slug]) {
          delete parentState.overrides[slug].image;
          if (!parentState.overrides[slug].hidden) delete parentState.overrides[slug];
        }
        await persist();
        renderCatalogList();
      });
    });
    wrap.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const slug = btn.dataset.toggle;
        const current = parentState.overrides[slug] || {};
        parentState.overrides[slug] = { ...current, hidden: !current.hidden };
        await persist();
        renderCatalogList();
      });
    });
  }
  $("listCategorySelect").addEventListener("change", (event) => {
    listCategory = event.target.value;
    renderCatalogList();
  });

  /* Cópia de segurança */
  $("exportBtn").addEventListener("click", () => {
    const payload = JSON.stringify(
      { app: "palavras", version: APP_VERSION, state: parentState },
      null,
      2,
    );
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "palavras-copia-de-seguranca.json";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
  $("importBtn").addEventListener("click", () => $("backupInput").click());
  $("backupInput").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const state = parsed?.state;
      if (!state || !Array.isArray(state.customWords) || typeof state.overrides !== "object") {
        throw new Error("arquivo inválido");
      }
      parentState = {
        customWords: state.customWords.filter(
          (w) => w && typeof w.word === "string" && typeof w.category === "string",
        ),
        overrides: state.overrides || {},
      };
      await persist();
      resetForm();
      renderCustomList();
      renderCatalogList();
      showError("");
    } catch {
      showError("Esse arquivo não é uma cópia de segurança do Palavras.");
    }
  });

  $("backBtn").addEventListener("click", () => {
    view = { kind: "home" };
    render();
  });
  renderCustomList();
  renderCatalogList();
}

/* ------------------------------------------------------------------ */
/* Abertura: service worker (offline) + primeira tela                  */
/* ------------------------------------------------------------------ */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      /* sem service worker o aplicativo ainda abre; só não fica offline */
    });
  });
}

wakeVoices();
loadParentState().then(render);
