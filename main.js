// main.js - bootstrap, theme, auth, utilities

(() => {
  const appEl = document.getElementById('app');
  const authScreen = document.getElementById('auth-screen');
  const loginBtn = document.getElementById('login-btn');
  const initAdminBtn = document.getElementById('init-admin-btn');
  const usernameEl = document.getElementById('login-username');
  const passwordEl = document.getElementById('login-password');
  const logoutBtn = document.getElementById('logout-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const currentUserEl = document.getElementById('current-user');
  const currentDateEl = document.getElementById('current-date');
  const backupBtn = document.getElementById('backup-btn');
  const restoreInput = document.getElementById('restore-input');

  // Utilities
  window.$utils = {
    toArabicDigits: (strOrNum) => {
      const str = String(strOrNum);
      const map = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
      return str.replace(/\d/g, d => map[Number(d)]);
    },
    formatCurrency: (amount, currency = 'DZD') => {
      try {
        const formatted = new Intl.NumberFormat('ar-DZ', { style: 'currency', currency }).format(Number(amount) || 0);
        return formatted;
      } catch {
        return `${Number(amount || 0).toFixed(2)} ${currency}`;
      }
    },
    formatDate: (date = new Date()) => new Intl.DateTimeFormat('ar-DZ', { dateStyle: 'medium', timeStyle: 'short' }).format(date),
    uuid: () => {
      const t = crypto.getRandomValues(new Uint8Array(16));
      t[6] = (t[6] & 0x0f) | 0x40; // version 4
      t[8] = (t[8] & 0x3f) | 0x80; // variant
      const toHex = (n) => n.toString(16).padStart(2, '0');
      return `${toHex(t[0])}${toHex(t[1])}${toHex(t[2])}${toHex(t[3])}-${toHex(t[4])}${toHex(t[5])}-${toHex(t[6])}${toHex(t[7])}-${toHex(t[8])}${toHex(t[9])}-${toHex(t[10])}${toHex(t[11])}${toHex(t[12])}${toHex(t[13])}${toHex(t[14])}${toHex(t[15])}`;
    },
    toast: (msg, type = 'info') => {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.style.background = type === 'error' ? 'var(--danger)' : (type === 'success' ? 'var(--accent)' : 'var(--primary)');
      toast.classList.remove('hidden');
      clearTimeout(window.__toastTimeout);
      window.__toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3000);
    },
    onKey: (combo, handler) => {
      const map = new Set(combo.toLowerCase().split('+'));
      window.addEventListener('keydown', (e) => {
        const checks = [
          !map.has('ctrl') || e.ctrlKey,
          !map.has('shift') || e.shiftKey,
          !map.has('alt') || e.altKey,
          map.has(e.key.toLowerCase())
        ];
        if (checks.every(Boolean)) handler(e);
      });
    },
    sha256: async (text) => {
      const enc = new TextEncoder().encode(text);
      const hash = await crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
    }
  };

  // Theme & RTL
  const applyTheme = (theme) => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    localStorage.setItem('theme', theme);
    themeToggle.textContent = theme === 'dark' ? 'الوضع المضيء' : 'الوضع الداكن';
  };
  applyTheme(localStorage.getItem('theme') || 'light');
  themeToggle.addEventListener('click', () => applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark'));

  // Date indicator
  const tickDate = () => currentDateEl.textContent = $utils.formatDate(new Date());
  tickDate();
  setInterval(tickDate, 60_000);

  // Auth
  const SESSION_KEY = 'pos.session';
  const USERS_KEY = 'pos.users';

  const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const setUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

  async function initAdmin() {
    const existing = getUsers();
    if (existing.find(u => u.username === 'admin')) {
      $utils.toast('تمت تهيئة المدير مسبقاً', 'info');
      return;
    }
    const hash = await $utils.sha256('admin');
    existing.push({ id: $utils.uuid(), username: 'admin', passwordHash: hash, role: 'admin', createdAt: Date.now() });
    setUsers(existing);
    $utils.toast('تم إنشاء حساب المدير (admin/admin)', 'success');
  }

  async function login() {
    const username = usernameEl.value.trim();
    const password = passwordEl.value;
    if (!username || !password) { $utils.toast('يرجى إدخال بيانات صحيحة', 'error'); return; }
    const users = getUsers();
    const user = users.find(u => u.username === username);
    if (!user) { $utils.toast('المستخدم غير موجود', 'error'); return; }
    const hash = await $utils.sha256(password);
    if (hash !== user.passwordHash) { $utils.toast('كلمة المرور غير صحيحة', 'error'); return; }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, username: user.username, role: user.role, loginAt: Date.now() }));
    currentUserEl.textContent = `المستخدم: ${user.username}`;
    authScreen.classList.add('hidden');
    appEl.classList.remove('hidden');
    window.appRouter.navigate('dashboard');
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    appEl.classList.add('hidden');
    authScreen.classList.remove('hidden');
    usernameEl.value = '';
    passwordEl.value = '';
    currentUserEl.textContent = 'المستخدم: -';
  }

  function restoreSession() {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (session) {
      currentUserEl.textContent = `المستخدم: ${session.username}`;
      authScreen.classList.add('hidden');
      appEl.classList.remove('hidden');
      window.appRouter.navigate('dashboard');
    } else {
      authScreen.classList.remove('hidden');
    }
  }

  // Backup/Restore
  backupBtn.addEventListener('click', () => {
    const data = window.DB.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-pos-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;
    a.click();
  });
  restoreInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const obj = JSON.parse(text);
      window.DB.importAll(obj);
      $utils.toast('تمت الاستعادة بنجاح', 'success');
      window.appRouter.navigate('dashboard');
    } catch {
      $utils.toast('فشل استيراد النسخة الاحتياطية', 'error');
    }
  });

  // Events
  initAdminBtn.addEventListener('click', () => initAdmin());
  loginBtn.addEventListener('click', () => login());
  passwordEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') login(); });
  logoutBtn.addEventListener('click', () => logout());

  // Shortcuts
  $utils.onKey('ctrl+shift+p', () => window.appRouter.navigate('products'));
  $utils.onKey('ctrl+shift+s', () => window.appRouter.navigate('sales'));

  // Start
  restoreSession();
})();

