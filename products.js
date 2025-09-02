// products.js - CRUD

(function(){
  const tplRow = (p) => `
    <tr>
      <td>${p.sku || '-'}</td>
      <td>${p.name}</td>
      <td>${$utils.formatCurrency(p.price || 0)}</td>
      <td>${$utils.toArabicDigits(p.stock || 0)}</td>
      <td>
        <button class="btn small" data-edit="${p.id}">تعديل</button>
        <button class="btn small danger" data-del="${p.id}">حذف</button>
      </td>
    </tr>`;

  function renderTable(query = '') {
    const list = (DB.list('products')||[]).filter(p => [p.name, p.sku].join(' ').includes(query));
    document.getElementById('products-tbody').innerHTML = list.map(tplRow).join('');
  }

  function resetForm() {
    document.getElementById('p-id').value = '';
    document.getElementById('p-name').value = '';
    document.getElementById('p-sku').value = '';
    document.getElementById('p-price').value = '';
    document.getElementById('p-stock').value = '';
  }

  const ProductsView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>إدارة المنتجات</h3>
          <div class="grid">
            <div>
              <label>بحث</label>
              <input id="p-search" placeholder="اسم/رمز المنتج" />
            </div>
            <div></div>
          </div>
          <table class="table" style="margin-top:10px;">
            <thead>
              <tr><th>الرمز</th><th>الاسم</th><th>السعر</th><th>المخزون</th><th>إجراء</th></tr>
            </thead>
            <tbody id="products-tbody"></tbody>
          </table>
        </div>
        <div class="card neu-surface">
          <h3>إضافة/تعديل منتج</h3>
          <input id="p-id" type="hidden" />
          <label>الاسم</label>
          <input id="p-name" />
          <label>الرمز (SKU)</label>
          <input id="p-sku" />
          <label>السعر</label>
          <input id="p-price" type="number" step="0.01" />
          <label>المخزون</label>
          <input id="p-stock" type="number" />
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="p-save" class="btn primary">حفظ</button>
            <button id="p-reset" class="btn">جديد</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      renderTable('');
      document.getElementById('p-search').addEventListener('input', (e) => renderTable(e.target.value.trim()));

      document.getElementById('products-tbody').addEventListener('click', (e) => {
        const editId = e.target.getAttribute('data-edit');
        const delId = e.target.getAttribute('data-del');
        if (editId) {
          const p = DB.get('products', editId);
          if (!p) return;
          document.getElementById('p-id').value = p.id;
          document.getElementById('p-name').value = p.name || '';
          document.getElementById('p-sku').value = p.sku || '';
          document.getElementById('p-price').value = p.price || 0;
          document.getElementById('p-stock').value = p.stock || 0;
        } else if (delId) {
          DB.remove('products', delId);
          $utils.toast('تم حذف المنتج', 'success');
          renderTable(document.getElementById('p-search').value.trim());
        }
      });

      document.getElementById('p-save').addEventListener('click', () => {
        const id = document.getElementById('p-id').value;
        const name = document.getElementById('p-name').value.trim();
        const sku = document.getElementById('p-sku').value.trim();
        const price = Number(document.getElementById('p-price').value) || 0;
        const stock = Number(document.getElementById('p-stock').value) || 0;
        if (!name) { $utils.toast('يرجى إدخال اسم المنتج', 'error'); return; }
        if (id) DB.update('products', id, { name, sku, price, stock }); else DB.add('products', { name, sku, price, stock });
        $utils.toast('تم الحفظ', 'success');
        resetForm();
        renderTable(document.getElementById('p-search').value.trim());
      });

      document.getElementById('p-reset').addEventListener('click', () => resetForm());
    }
  };

  window.ProductsView = ProductsView;
})();

