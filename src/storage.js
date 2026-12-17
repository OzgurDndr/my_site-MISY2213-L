// Persistent save data via localStorage
const STORAGE_KEY = 'pixel_hell_save_v1';

const DEFAULT_SAVE = {
  bestTime: 0,
  language: 'tr',
  griffithAlwaysTrigger: false,
  eventCharacters: ['dortkol', 'cyclops', 'raze', 'ahri', 'guts'],
  unlockedChars: {
    circle: true,
    square: false,
    triangle: false,
  },
  unlockedSkins: {
    circle: { default: true, green_camo: false, gray_camo: false, legendary: false },
    square: { default: true, green_camo: false, gray_camo: false, legendary: false },
    triangle: { default: true, green_camo: false, gray_camo: false, legendary: false },
  },
  selectedChar: 'circle',
  selectedSkin: {
    circle: 'default',
    square: 'default',
    triangle: 'default',
  },
};

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    const loaded = {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      unlockedChars: { ...DEFAULT_SAVE.unlockedChars, ...(parsed.unlockedChars || {}) },
      unlockedSkins: {
        circle: { ...DEFAULT_SAVE.unlockedSkins.circle, ...(parsed.unlockedSkins?.circle || {}) },
        square: { ...DEFAULT_SAVE.unlockedSkins.square, ...(parsed.unlockedSkins?.square || {}) },
        triangle: { ...DEFAULT_SAVE.unlockedSkins.triangle, ...(parsed.unlockedSkins?.triangle || {}) },
      },
      selectedSkin: { ...DEFAULT_SAVE.selectedSkin, ...(parsed.selectedSkin || {}) },
    };
    if (!Array.isArray(loaded.eventCharacters) || loaded.eventCharacters.length === 0) {
      loaded.eventCharacters = [...DEFAULT_SAVE.eventCharacters];
    }
    return loaded;
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

function writeSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

window.GameStorage = {
  load: loadSave,
  save: writeSave,
};
