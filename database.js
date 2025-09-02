// database.js - localStorage database wrapper

(function() {
  const ROOT_KEY = 'pos.db';

  function readAll() {
    try { return JSON.parse(localStorage.getItem(ROOT_KEY) || '{}'); }
    catch { return {}; }
  }
  function writeAll(data) { localStorage.setItem(ROOT_KEY, JSON.stringify(data)); }

  function ensureCollection(db, name) { if (!db[name]) db[name] = []; }

  function getCollection(name) {
    const db = readAll();
    ensureCollection(db, name);
    writeAll(db);
    return db[name];
  }

  function setCollection(name, arr) {
    const db = readAll();
    db[name] = arr;
    writeAll(db);
    return arr;
  }

  const DB = {
    list: (name) => getCollection(name),
    add: (name, item) => {
      const arr = getCollection(name);
      const copy = { ...item };
      if (!copy.id) copy.id = window.$utils?.uuid ? window.$utils.uuid() : String(Date.now());
      copy.createdAt = Date.now();
      arr.push(copy);
      setCollection(name, arr);
      return copy;
    },
    update: (name, id, changes) => {
      const arr = getCollection(name);
      const idx = arr.findIndex(i => i.id === id);
      if (idx === -1) return null;
      arr[idx] = { ...arr[idx], ...changes, updatedAt: Date.now() };
      setCollection(name, arr);
      return arr[idx];
    },
    remove: (name, id) => {
      const arr = getCollection(name).filter(i => i.id !== id);
      setCollection(name, arr);
      return true;
    },
    find: (name, predicate) => getCollection(name).filter(predicate),
    get: (name, id) => getCollection(name).find(i => i.id === id) || null,
    exportAll: () => readAll(),
    importAll: (obj) => {
      if (typeof obj !== 'object' || obj === null) throw new Error('Invalid backup');
      writeAll(obj);
      return true;
    }
  };

  window.DB = DB;
})();

