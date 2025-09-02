// purchases.js - record supplier purchases

(function(){
  function supplierOptions(){ return (DB.list('suppliers')||[]).map(s=>`<option value="${s.id}">${s.name}</option>`).join(''); }
  function productOptions(){ return (DB.list('products')||[]).map(p=>`<option value="${p.id}">${p.name}</option>`).join(''); }
  function calcTotal(items){ return items.reduce((a,b)=>a+(b.qty*b.price),0); }

  const PurchasesView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>تسجيل مشتريات</h3>
          <label>المورد</label>
          <select id="pu-supplier">${supplierOptions()}</select>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <select id="pu-product">${productOptions()}</select>
            <input id="pu-price" type="number" placeholder="السعر" />
            <input id="pu-qty" type="number" value="1" />
            <button id="pu-add" class="btn">إضافة</button>
          </div>
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>المنتج</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th><th></th></tr></thead>
            <tbody id="pu-tbody"></tbody>
            <tfoot><tr><th colspan="3">الإجمالي</th><th id="pu-total">0</th><th></th></tr></tfoot>
          </table>
          <button id="pu-save" class="btn primary">حفظ</button>
        </div>
      </div>
    `,
    afterMount: () => {
      const state = { items: [] };
      const tbody = document.getElementById('pu-tbody');
      const totalEl = document.getElementById('pu-total');
      function refresh(){
        tbody.innerHTML = state.items.map((i,idx)=>`<tr><td>${i.name}</td><td>${$utils.formatCurrency(i.price)}</td><td>${$utils.toArabicDigits(i.qty)}</td><td>${$utils.formatCurrency(i.price*i.qty)}</td><td><button class="btn small danger" data-remove="${idx}">حذف</button></td></tr>`).join('');
        totalEl.textContent = $utils.formatCurrency(calcTotal(state.items));
      }
      document.getElementById('pu-add').addEventListener('click',()=>{
        const p = DB.get('products', document.getElementById('pu-product').value);
        const price = Number(document.getElementById('pu-price').value)||0;
        const qty = Math.max(1, Number(document.getElementById('pu-qty').value)||1);
        if(!p){ $utils.toast('اختر منتجاً','error'); return; }
        state.items.push({ id:p.id, name:p.name, price, qty });
        refresh();
      });
      tbody.addEventListener('click',(e)=>{ const idx=e.target.getAttribute('data-remove'); if(idx!=null){ state.items.splice(Number(idx),1); refresh(); }});
      document.getElementById('pu-save').addEventListener('click',()=>{
        const supplierId = document.getElementById('pu-supplier').value;
        if(!supplierId){ $utils.toast('اختر مورداً','error'); return; }
        DB.add('purchases', { supplierId, items: state.items, total: calcTotal(state.items) });
        // increase stock
        state.items.forEach(i=>{ const p=DB.get('products',i.id); if(p) DB.update('products',p.id,{ stock:(p.stock||0)+i.qty }); });
        $utils.toast('تم حفظ عملية الشراء','success');
      });
    }
  };

  window.PurchasesView = PurchasesView;
})();

