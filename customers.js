// customers.js - CRUD

(function(){
  const row = (c) => `<tr><td>${c.name}</td><td>${c.phone||'-'}</td><td>${c.email||'-'}</td><td>${$utils.formatCurrency(c.balance||0)}</td><td><button class="btn small" data-edit="${c.id}">تعديل</button> <button class="btn small danger" data-del="${c.id}">حذف</button></td></tr>`;

  function renderTable(q=''){
    const list=(DB.list('customers')||[]).filter(c=>[c.name,c.phone,c.email].join(' ').includes(q));
    document.getElementById('c-tbody').innerHTML=list.map(row).join('');
  }

  function reset(){ ['c-id','c-name','c-phone','c-email','c-balance'].forEach(id=>document.getElementById(id).value=''); }

  const CustomersView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>إدارة العملاء</h3>
          <input id="c-search" placeholder="بحث" />
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>الاسم</th><th>الهاتف</th><th>البريد</th><th>الرصيد</th><th></th></tr></thead>
            <tbody id="c-tbody"></tbody>
          </table>
        </div>
        <div class="card neu-surface">
          <h3>إضافة/تعديل عميل</h3>
          <input id="c-id" type="hidden" />
          <label>الاسم</label><input id="c-name" />
          <label>الهاتف</label><input id="c-phone" />
          <label>البريد</label><input id="c-email" />
          <label>الرصيد</label><input id="c-balance" type="number" />
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="c-save" class="btn primary">حفظ</button>
            <button id="c-reset" class="btn">جديد</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      renderTable('');
      document.getElementById('c-search').addEventListener('input', e=>renderTable(e.target.value.trim()));
      document.getElementById('c-tbody').addEventListener('click', (e)=>{
        const id=e.target.getAttribute('data-edit');
        const del=e.target.getAttribute('data-del');
        if(id){ const c=DB.get('customers',id); if(!c) return; ['name','phone','email','balance'].forEach(k=>document.getElementById('c-'+k).value=c[k]||''); document.getElementById('c-id').value=c.id; }
        else if(del){ DB.remove('customers',del); $utils.toast('تم الحذف','success'); renderTable(document.getElementById('c-search').value.trim()); }
      });
      document.getElementById('c-save').addEventListener('click',()=>{
        const id=document.getElementById('c-id').value; const name=document.getElementById('c-name').value.trim(); const phone=document.getElementById('c-phone').value.trim(); const email=document.getElementById('c-email').value.trim(); const balance=Number(document.getElementById('c-balance').value)||0;
        if(!name){ $utils.toast('الاسم مطلوب','error'); return; }
        if(id) DB.update('customers',id,{name,phone,email,balance}); else DB.add('customers',{name,phone,email,balance});
        $utils.toast('تم الحفظ','success'); reset(); renderTable(document.getElementById('c-search').value.trim());
      });
      document.getElementById('c-reset').addEventListener('click',()=>reset());
    }
  };

  window.CustomersView = CustomersView;
})();

