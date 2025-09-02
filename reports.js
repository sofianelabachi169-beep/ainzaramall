// reports.js - basic analytics

(function(){
  function sum(arr, sel){ return (arr||[]).reduce((a,b)=>a+sel(b),0); }
  const ReportsView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>التقارير</h3>
          <div class="grid">
            <div class="card neu-surface">
              <div>إجمالي المبيعات</div>
              <strong id="r-sales">-</strong>
            </div>
            <div class="card neu-surface">
              <div>إجمالي المشتريات</div>
              <strong id="r-purchases">-</strong>
            </div>
            <div class="card neu-surface">
              <div>صافي الربح التقريبي</div>
              <strong id="r-net">-</strong>
            </div>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      const sales = DB.list('sales')||[];
      const purchases = DB.list('purchases')||[];
      const totalSales = sum(sales, s=>s.total||0);
      const totalPurchases = sum(purchases, p=>p.total||0);
      document.getElementById('r-sales').textContent = $utils.formatCurrency(totalSales);
      document.getElementById('r-purchases').textContent = $utils.formatCurrency(totalPurchases);
      document.getElementById('r-net').textContent = $utils.formatCurrency(totalSales - totalPurchases);
    }
  };

  window.ReportsView = ReportsView;
})();

