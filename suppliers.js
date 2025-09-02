// suppliers.js - CRUD

(function(){
  const row = (s) => `<tr><td>${s.name}</td><td>${s.phone||'-'}</td><td>${s.email||'-'}</td><td>${$utils.formatCurrency(s.balance||0)}</td><td><button class="btn small" data-edit="${s.id}">تعديل</button> <button class="btn small danger" data-del="${s.id}">حذف</button></td></tr>`;

  function renderTable(q=''){
    const list=(DB.list('suppliers')||[]).filter(s=>[s.name,s.phone,s.email].join(' ').includes(q));
    document.getElementById('spp-tbody').innerHTML=list.map(row).join('');
  }

  function reset(){ ['spp-id','spp-name','spp-phone','spp-email','spp-balance'].forEach(id=>document.getElementById(id).value=''); }

  const SuppliersView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>إدارة الموردين</h3>
          <input id="spp-search" placeholder="بحث" />
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>الاسم</th><th>الهاتف</th><th>البريد</th><th>الرصيد</th><th></th></tr></thead>
            <tbody id="spp-tbody"></tbody>
          </table>
        </div>
        <div class="card neu-surface">
          <h3>إضافة/تعديل مورد</h3>
          <input id="spp-id" type="hidden" />
          <label>الاسم</label><input id="spp-name" />
          <label>الهاتف</label><input id="spp-phone" />
          <label>البريد</label><input id="spp-email" />
          <label>الرصيد</label><input id="spp-balance" type="number" />
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="spp-save" class="btn primary">حفظ</button>
            <button id="spp-reset" class="btn">جديد</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      renderTable('');
      document.getElementById('spp-search').addEventListener('input', e=>renderTable(e.target.value.trim()));
      document.getElementById('spp-tbody').addEventListener('click', (e)=>{
        const id=e.target.getAttribute('data-edit');
        const del=e.target.getAttribute('data-del');
        if(id){ const s=DB.get('suppliers',id); if(!s) return; ['name','phone','email','balance'].forEach(k=>document.getElementById('spp-'+k).value=s[k]||''); document.getElementById('spp-id').value=s.id; }
        else if(del){ DB.remove('suppliers',del); $utils.toast('تم الحذف','success'); renderTable(document.getElementById('spp-search').value.trim()); }
      });
      document.getElementById('spp-save').addEventListener('click',()=>{
        const id=document.getElementById('spp-id').value; const name=document.getElementById('spp-name').value.trim(); const phone=document.getElementById('spp-phone').value.trim(); const email=document.getElementById('spp-email').value.trim(); const balance=Number(document.getElementById('spp-balance').value)||0;
        if(!name){ $utils.toast('الاسم مطلوب','error'); return; }
        if(id) DB.update('suppliers',id,{name,phone,email,balance}); else DB.add('suppliers',{name,phone,email,balance});
        $utils.toast('تم الحفظ','success'); reset(); renderTable(document.getElementById('spp-search').value.trim());
      });
      document.getElementById('spp-reset').addEventListener('click',()=>reset());
    }
  };

  window.SuppliersView = SuppliersView;
})();

