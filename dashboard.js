// dashboard.js

(function(){
  const DashboardView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>لمحة عامة</h3>
          <div id="kpis" class="grid">
            <div class="card neu-surface"><div>مبيعات اليوم</div><strong id="kpi-sales">-</strong></div>
            <div class="card neu-surface"><div>إجمالي العملاء</div><strong id="kpi-customers">-</strong></div>
            <div class="card neu-surface"><div>إجمالي المنتجات</div><strong id="kpi-products">-</strong></div>
          </div>
        </div>
        <div class="card neu-surface">
          <h3>آخر العمليات</h3>
          <table class="table">
            <thead><tr><th>الوقت</th><th>النوع</th><th>القيمة</th></tr></thead>
            <tbody id="recent-ops"></tbody>
          </table>
        </div>
      </div>
    `,
    afterMount: () => {
      // KPIs
      const sales = DB.list('sales') || [];
      const today = new Date(); today.setHours(0,0,0,0);
      const todaySales = sales.filter(s => s.createdAt >= today.getTime());
      const totalToday = todaySales.reduce((a,b) => a + (b.total || 0), 0);
      document.getElementById('kpi-sales').textContent = $utils.formatCurrency(totalToday);
      document.getElementById('kpi-customers').textContent = $utils.toArabicDigits((DB.list('customers')||[]).length);
      document.getElementById('kpi-products').textContent = $utils.toArabicDigits((DB.list('products')||[]).length);

      // Recent operations
      const ops = []
        .concat((DB.list('sales')||[]).map(o => ({...o, type:'بيع'})))
        .concat((DB.list('purchases')||[]).map(o => ({...o, type:'شراء'})))
        .sort((a,b) => (b.createdAt||0)-(a.createdAt||0))
        .slice(0,10);
      const tbody = document.getElementById('recent-ops');
      tbody.innerHTML = ops.map(o => `
        <tr>
          <td>${$utils.formatDate(new Date(o.createdAt||Date.now()))}</td>
          <td>${o.type}</td>
          <td>${$utils.formatCurrency(o.total || o.amount || 0)}</td>
        </tr>
      `).join('');
    }
  };

  window.DashboardView = DashboardView;
})();

