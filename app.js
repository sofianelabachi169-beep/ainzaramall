// app.js - SPA router and common app logic

(function() {
  const viewContainer = document.getElementById('view-container');
  const sidebar = document.querySelector('.sidebar .nav');

  const routes = {
    dashboard: window.DashboardView,
    products: window.ProductsView,
    sales: window.SalesView,
    customers: window.CustomersView,
    suppliers: window.SuppliersView,
    purchases: window.PurchasesView,
    salaries: window.SalariesView,
    projects: window.ProjectsView,
    reports: window.ReportsView,
    settings: {
      render: () => `
        <div class="grid">
          <div class="card neu-surface">
            <h3>الإعدادات</h3>
            <p class="muted">سيتوفر هنا إعدادات اللغة، الطباعة، والتخصيص.</p>
          </div>
        </div>
      `,
      afterMount: () => {}
    }
  };

  function setActive(route) {
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.route === route));
  }

  function navigate(route) {
    const mod = routes[route];
    if (!mod) return;
    setActive(route);
    const html = typeof mod.render === 'function' ? mod.render() : '';
    viewContainer.innerHTML = html;
    if (typeof mod.afterMount === 'function') mod.afterMount();
    history.replaceState({ route }, '', `#${route}`);
  }

  sidebar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-route]');
    if (!btn) return;
    navigate(btn.dataset.route);
  });

  window.appRouter = { navigate };

  // Deep linking
  const initial = location.hash.replace('#','') || 'dashboard';
  setTimeout(() => navigate(initial), 0);

})();

