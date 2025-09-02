// sales.js - basic cart and printing

(function(){
  function renderOptions() {
    const products = DB.list('products') || [];
    return products.map(p => `<option value="${p.id}">${p.name} - ${$utils.formatCurrency(p.price||0)}</option>`).join('');
  }
  function calcTotal(cart) { return cart.reduce((a,b) => a + (b.qty * (b.price||0)), 0); }

  const SalesView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>نظام المبيعات</h3>
          <div class="grid">
            <div>
              <label>إضافة منتج</label>
              <div style="display:flex; gap:8px;">
                <select id="s-product">${renderOptions()}</select>
                <input id="s-qty" type="number" min="1" value="1" style="max-width:120px;" />
                <button id="s-add" class="btn">إضافة</button>
              </div>
            </div>
            <div></div>
          </div>
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>المنتج</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th><th></th></tr></thead>
            <tbody id="s-tbody"></tbody>
            <tfoot><tr><th colspan="3">الإجمالي</th><th id="s-total">0</th><th></th></tr></tfoot>
          </table>
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="s-save" class="btn primary">حفظ الفاتورة</button>
            <button id="s-print" class="btn">طباعة</button>
            <button id="s-clear" class="btn danger">تفريغ</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      const state = { cart: [] };
      const tbody = document.getElementById('s-tbody');
      const totalEl = document.getElementById('s-total');

      function refresh() {
        tbody.innerHTML = state.cart.map((item, idx) => `
          <tr>
            <td>${item.name}</td>
            <td>${$utils.formatCurrency(item.price)}</td>
            <td><input data-idx="${idx}" class="s-qty-input" type="number" min="1" value="${item.qty}" style="max-width:90px;" /></td>
            <td>${$utils.formatCurrency(item.qty*item.price)}</td>
            <td><button data-remove="${idx}" class="btn small danger">حذف</button></td>
          </tr>
        `).join('');
        totalEl.textContent = $utils.formatCurrency(calcTotal(state.cart));
      }

      document.getElementById('s-add').addEventListener('click', () => {
        const select = document.getElementById('s-product');
        const qty = Math.max(1, Number(document.getElementById('s-qty').value)||1);
        const product = DB.get('products', select.value);
        if (!product) { $utils.toast('اختر منتجاً', 'error'); return; }
        const existing = state.cart.find(i => i.id === product.id);
        if (existing) existing.qty += qty; else state.cart.push({ id: product.id, name: product.name, price: product.price||0, qty });
        refresh();
      });

      tbody.addEventListener('input', (e) => {
        if (e.target.classList.contains('s-qty-input')) {
          const idx = Number(e.target.getAttribute('data-idx'));
          state.cart[idx].qty = Math.max(1, Number(e.target.value)||1);
          refresh();
        }
      });
      tbody.addEventListener('click', (e) => {
        const idx = e.target.getAttribute('data-remove');
        if (idx != null) { state.cart.splice(Number(idx),1); refresh(); }
      });

      document.getElementById('s-save').addEventListener('click', () => {
        if (!state.cart.length) { $utils.toast('السلة فارغة', 'error'); return; }
        const total = calcTotal(state.cart);
        const sale = DB.add('sales', { items: state.cart, total });
        $utils.toast('تم حفظ الفاتورة', 'success');
      });

      document.getElementById('s-clear').addEventListener('click', () => { state.cart = []; refresh(); });

      document.getElementById('s-print').addEventListener('click', () => {
        const win = window.open('', 'print', 'width=480,height=640');
        const rows = state.cart.map(i => `<tr><td>${i.name}</td><td>${$utils.toArabicDigits(i.qty)}</td><td>${$utils.formatCurrency(i.price)}</td><td>${$utils.formatCurrency(i.price*i.qty)}</td></tr>`).join('');
        const html = `
          <html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة</title>
          <style>body{font-family:Tahoma,Arial;direction:rtl} table{width:100%;border-collapse:collapse} td,th{border:1px solid #ddd;padding:6px;text-align:right}</style></head>
          <body>
            <h3>فاتورة بيع</h3>
            <table>
              <thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
              <tbody>${rows}</tbody>
              <tfoot><tr><th colspan="3">الإجمالي</th><th>${$utils.formatCurrency(calcTotal(state.cart))}</th></tr></tfoot>
            </table>
            <p>التاريخ: ${$utils.formatDate(new Date())}</p>
          </body></n></html>`;
        win.document.write(html);
        win.document.close();
        win.focus();
        win.print();
        win.close();
      });
    }
  };

  window.SalesView = SalesView;
})();

