// salaries.js - payroll management with auto calculation

(function(){
  function calcSalary(s) {
    const base = Number(s.base)||0;
    const allowances = Number(s.allowances)||0;
    const deductions = Number(s.deductions)||0;
    const insurance = Number(s.insurance)||0;
    return base + allowances - deductions - insurance;
  }

  const row = (e) => `<tr><td>${e.name}</td><td>${$utils.formatCurrency(e.base||0)}</td><td>${$utils.formatCurrency(e.allowances||0)}</td><td>${$utils.formatCurrency(e.deductions||0)}</td><td>${$utils.formatCurrency(e.insurance||0)}</td><td>${$utils.formatCurrency(calcSalary(e))}</td><td><button class="btn small" data-edit="${e.id}">تعديل</button> <button class="btn small danger" data-del="${e.id}">حذف</button></td></tr>`;

  function renderTable(q=''){
    const list=(DB.list('employees')||[]).filter(e=>e.name.includes(q));
    document.getElementById('sal-tbody').innerHTML=list.map(row).join('');
  }

  function reset(){ ['emp-id','emp-name','emp-base','emp-allow','emp-deduct','emp-ins'].forEach(id=>document.getElementById(id).value=''); document.getElementById('emp-total').textContent = $utils.formatCurrency(0); }

  const SalariesView = {
    render: () => `
      <div class="grid">
        <div class="card neu-surface">
          <h3>إدارة الرواتب</h3>
          <input id="sal-search" placeholder="بحث عن موظف" />
          <table class="table" style="margin-top:10px;">
            <thead><tr><th>الموظف</th><th>أساسي</th><th>علاوات</th><th>خصومات</th><th>تأمينات</th><th>الصافي</th><th></th></tr></thead>
            <tbody id="sal-tbody"></tbody>
          </table>
        </div>
        <div class="card neu-surface">
          <h3>تفاصيل الراتب</h3>
          <input id="emp-id" type="hidden" />
          <label>اسم الموظف</label><input id="emp-name" />
          <label>الراتب الأساسي</label><input id="emp-base" type="number" />
          <label>العلاوات</label><input id="emp-allow" type="number" />
          <label>الخصومات</label><input id="emp-deduct" type="number" />
          <label>التأمينات</label><input id="emp-ins" type="number" />
          <div class="muted">الصافي: <strong id="emp-total">0</strong></div>
          <div style="margin-top:8px; display:flex; gap:8px;">
            <button id="emp-save" class="btn primary">حفظ</button>
            <button id="emp-new" class="btn">جديد</button>
          </div>
        </div>
      </div>
    `,
    afterMount: () => {
      renderTable('');
      document.getElementById('sal-search').addEventListener('input', e=>renderTable(e.target.value.trim()));
      function recompute(){
        const obj={ base:Number(document.getElementById('emp-base').value)||0, allowances:Number(document.getElementById('emp-allow').value)||0, deductions:Number(document.getElementById('emp-deduct').value)||0, insurance:Number(document.getElementById('emp-ins').value)||0 };
        document.getElementById('emp-total').textContent = $utils.formatCurrency(calcSalary(obj));
      }
      ['emp-base','emp-allow','emp-deduct','emp-ins'].forEach(id=>document.getElementById(id).addEventListener('input',recompute));
      document.getElementById('sal-tbody').addEventListener('click',(e)=>{
        const id=e.target.getAttribute('data-edit'); const del=e.target.getAttribute('data-del');
        if(id){ const emp=DB.get('employees',id); if(!emp) return; document.getElementById('emp-id').value=emp.id; document.getElementById('emp-name').value=emp.name||''; document.getElementById('emp-base').value=emp.base||0; document.getElementById('emp-allow').value=emp.allowances||0; document.getElementById('emp-deduct').value=emp.deductions||0; document.getElementById('emp-ins').value=emp.insurance||0; recompute(); }
        else if(del){ DB.remove('employees',del); $utils.toast('تم الحذف','success'); renderTable(document.getElementById('sal-search').value.trim()); }
      });
      document.getElementById('emp-save').addEventListener('click',()=>{
        const id=document.getElementById('emp-id').value; const name=document.getElementById('emp-name').value.trim();
        const base=Number(document.getElementById('emp-base').value)||0; const allowances=Number(document.getElementById('emp-allow').value)||0; const deductions=Number(document.getElementById('emp-deduct').value)||0; const insurance=Number(document.getElementById('emp-ins').value)||0;
        if(!name){ $utils.toast('اسم الموظف مطلوب','error'); return; }
        const payload={ name, base, allowances, deductions, insurance };
        if(id) DB.update('employees',id,payload); else DB.add('employees',payload);
        $utils.toast('تم الحفظ','success'); reset(); renderTable(document.getElementById('sal-search').value.trim());
      });
      document.getElementById('emp-new').addEventListener('click',()=>reset());
    }
  };

  window.SalariesView = SalariesView;
})();

