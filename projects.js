// projects.js - track projects, costs, progress, profit/loss

(function(){
  function calcTotals(p){
    const costs = (p.costs||[]).reduce((a,b)=>a+Number(b.amount||0),0);
    const revenues = Number(p.revenue||0);
    return { costs, revenues, profit: revenues - costs };
  }

  const row = (p) => { const t=calcTotals(p); return `<tr><td>${p.name}</td><td>${$utils.toArabicDigits(p.progress||0)}%</td><td>${$utils.formatCurrency(t.costs)}</td><td>${$utils.formatCurrency(t.revenues)}</td><td>${$utils.formatCurrency(t.profit)}</td><td><button class="btn small" data-edit="${p.id}">تعديل</button> <button class="btn small danger" data-del="${p.id}">حذف</button></td></tr>`; };

  function renderTable(q=''){
    const list=(DB.list('projects')||[]).filter(p=>p.name.includes(q));
    document.getElementById('prj-tbody').innerHTML=list.map(row).join('');
  }

  function reset(){ ['prj-id','prj-name','prj-progress','prj-revenue','prj-cost-name','prj-cost-amount'].forEach(id=>document.getElementById(id).value=''); document.getElementById('prj-costs').innerHTML=''; }

  const ProjectsView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>المشاريع</h3>
          <input id="prj-search" placeholder="بحث عن مشروع" />
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>الاسم</th><th>الإنجاز</th><th>التكاليف</th><th>الإيرادات</th><th>الربح/الخسارة</th><th></th></tr></thead>
            <tbody id="prj-tbody"></tbody>
          </table>
        </div>
        <div class="card neu-surface">
          <h3>تفاصيل المشروع</h3>
          <input id="prj-id" type="hidden" />
          <label>اسم المشروع</label><input id="prj-name" />
          <label>نسبة الإنجاز (%)</label><input id="prj-progress" type="number" min="0" max="100" />
          <label>الإيرادات</label><input id="prj-revenue" type="number" />
          <div style="margin-top:8px;">
            <h4>التكاليف</h4>
            <div style="display:flex; gap:6px;">
              <input id="prj-cost-name" placeholder="بيان" />
              <input id="prj-cost-amount" type="number" placeholder="المبلغ" />
              <button id="prj-add-cost" class="btn">إضافة تكلفة</button>
            </div>
            <ul id="prj-costs"></ul>
          </div>
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="prj-save" class="btn primary">حفظ</button>
            <button id="prj-new" class="btn">جديد</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      renderTable('');
      const costs = [];
      function refreshCosts(){ document.getElementById('prj-costs').innerHTML = costs.map((c,idx)=>`<li>${c.name}: ${$utils.formatCurrency(c.amount)} <button class="btn small danger" data-remove="${idx}">حذف</button></li>`).join(''); }
      document.getElementById('prj-add-cost').addEventListener('click',()=>{
        const name=document.getElementById('prj-cost-name').value.trim(); const amount=Number(document.getElementById('prj-cost-amount').value)||0;
        if(!name){ $utils.toast('أدخل بيان التكلفة','error'); return; }
        costs.push({ name, amount }); document.getElementById('prj-cost-name').value=''; document.getElementById('prj-cost-amount').value=''; refreshCosts();
      });
      document.getElementById('prj-costs').addEventListener('click',(e)=>{ const idx=e.target.getAttribute('data-remove'); if(idx!=null){ costs.splice(Number(idx),1); refreshCosts(); }});
      document.getElementById('prj-tbody').addEventListener('click',(e)=>{
        const id=e.target.getAttribute('data-edit'); const del=e.target.getAttribute('data-del');
        if(id){ const p=DB.get('projects',id); if(!p) return; document.getElementById('prj-id').value=p.id; document.getElementById('prj-name').value=p.name||''; document.getElementById('prj-progress').value=p.progress||0; document.getElementById('prj-revenue').value=p.revenue||0; costs.splice(0,costs.length,...(p.costs||[])); refreshCosts(); }
        else if(del){ DB.remove('projects',del); $utils.toast('تم الحذف','success'); renderTable(document.getElementById('prj-search').value.trim()); }
      });
      document.getElementById('prj-save').addEventListener('click',()=>{
        const id=document.getElementById('prj-id').value; const name=document.getElementById('prj-name').value.trim(); const progress=Math.max(0,Math.min(100,Number(document.getElementById('prj-progress').value)||0)); const revenue=Number(document.getElementById('prj-revenue').value)||0;
        if(!name){ $utils.toast('اسم المشروع مطلوب','error'); return; }
        const payload={ name, progress, revenue, costs:[...costs] };
        if(id) DB.update('projects',id,payload); else DB.add('projects',payload);
        $utils.toast('تم الحفظ','success'); reset(); renderTable(document.getElementById('prj-search').value.trim());
      });
      document.getElementById('prj-new').addEventListener('click',()=>reset());
      document.getElementById('prj-search').addEventListener('input', e=>renderTable(e.target.value.trim()));
    }
  };

  window.ProjectsView = ProjectsView;
})();

