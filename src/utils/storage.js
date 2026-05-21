// Abstraction over chrome.storage.local with localStorage fallback (for dev)
const isChromeExtension = typeof chrome !== 'undefined' && chrome.storage;

export const storage = {
  get: async (keys) => {
    if (isChromeExtension) {
      return chrome.storage.local.get(keys);
    }
    const result = {};
    const keyArr = Array.isArray(keys) ? keys : [keys];
    keyArr.forEach((k) => {
      const val = localStorage.getItem(`bys_${k}`);
      result[k] = val ? JSON.parse(val) : undefined;
    });
    return result;
  },

  set: async (items) => {
    if (isChromeExtension) {
      return chrome.storage.local.set(items);
    }
    Object.entries(items).forEach(([k, v]) => {
      localStorage.setItem(`bys_${k}`, JSON.stringify(v));
    });
  },

  remove: async (keys) => {
    if (isChromeExtension) {
      return chrome.storage.local.remove(keys);
    }
    const keyArr = Array.isArray(keys) ? keys : [keys];
    keyArr.forEach((k) => localStorage.removeItem(`bys_${k}`));
  },
};
