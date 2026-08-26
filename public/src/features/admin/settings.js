import { appShell, bindShellActions } from '../../ui/shell.js';
import { pageHeader, field } from '../../ui/components.js';
import { adminService } from '../../services/admin-service.js';
import { catalogService } from '../../services/catalog-service.js';
import { store } from '../../core/state.js';
import { toast } from '../../ui/toast.js';
import { friendlyError } from '../../core/errors.js';
import { escapeHtml } from '../../core/format.js';

const optionMarkup = (value, label, selected='') => `<option value="${escapeHtml(value)}" ${String(value)===String(selected)?'selected':''}>${escapeHtml(label)}</option>`;

export async function renderSettings(){
  const [s, products] = await Promise.all([
    adminService.settings(),
    catalogService.list().catch(()=>[]),
  ]);
  const p=store.get().profile||{};
  const initialProductId=s?.promoProductId || products.find(x=>x.name===s?.promoProductName)?.id || '';
  const initialProduct=products.find(x=>x.id===initialProductId);
  const initialVariantId=s?.promoVariantId || initialProduct?.variants?.find(v=>v.name===s?.promoVariantName)?.id || '';
  const productOptions=[{value:'',label:'Select a menu product'},...products.map(x=>({value:x.id,label:`${x.name} - ${x.category}`}))];
  const variantOptions=[{value:'',label:'Select a size / option'},...(initialProduct?.variants||[]).map(v=>({value:v.id,label:`${v.name} - stock ${v.stock}`}))];

  const content=`${pageHeader('Settings','')}
  <div class="grid grid-2" style="align-items:start">
    <section class="card section-card">
      <h2>Store settings</h2>
      <form id="settings-form" novalidate>
        <div class="stack">
          ${field({name:'storeName',label:'Store name',value:s?.storeName||'Gwangju Café',required:true})}
          ${field({name:'shippingFee',label:'Delivery fee (PHP)',type:'number',value:String(s?.shippingFee??50),min:0,step:'0.01',required:true})}
          ${field({name:'orderingEnabled',label:'Accept orders',value:s?.orderingEnabled!==false?'yes':'no',options:[{value:'yes',label:'Yes'},{value:'no',label:'No'}]})}
        </div>
        <h2 style="margin-top:28px">Promotion</h2>
        <div class="stack">
          ${field({name:'promoEnabled',label:'Free-item promotion',value:s?.promoEnabled!==false?'yes':'no',options:[{value:'yes',label:'Yes'},{value:'no',label:'No'}]})}
          ${field({name:'promoMinItems',label:'Minimum items',type:'number',value:String(s?.promoMinItems??10),min:1,step:1,required:true})}
          ${field({name:'promoProductId',label:'Free item',value:initialProductId,options:productOptions})}
          ${field({name:'promoVariantId',label:'Free size / option',value:initialVariantId,options:variantOptions})}
          ${field({name:'promoLabel',label:'Promotion message',value:s?.promoLabel||'Free Tall Matcha Latte on 10+ items'})}
          
        </div>
        <div class="form-actions"><button class="btn btn-primary" data-save-settings>Save settings</button></div>
      </form>
    </section>
    <aside class="card section-card">
      <h2>Staff account</h2>
      <p><strong>${escapeHtml(p.name||'Staff')}</strong><br>${escapeHtml(p.email||'')}</p>
      <button class="btn btn-secondary" data-logout style="width:100%;margin-top:18px">Sign out</button>
    </aside>
  </div>`;

  document.getElementById('app').innerHTML=appShell(content,{active:'#/admin/settings',title:'Settings'});
  bindShellActions();
  const form=document.getElementById('settings-form');
  const productSelect=form.elements.promoProductId;
  const variantSelect=form.elements.promoVariantId;
  const syncVariants=()=>{
    const product=products.find(x=>x.id===productSelect.value);
    const current=variantSelect.value;
    variantSelect.innerHTML=optionMarkup('','Select a size / option')+(product?.variants||[]).map(v=>optionMarkup(v.id,`${v.name} - stock ${v.stock}`,current)).join('');
    if(!(product?.variants||[]).some(v=>v.id===current)) variantSelect.value='';
  };
  productSelect?.addEventListener('change',syncVariants);

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const btn=form.querySelector('[data-save-settings]');
    const shippingFee=Number(form.shippingFee.value);
    const promoMinItems=Math.trunc(Number(form.promoMinItems.value));
    if(!form.storeName.value.trim()){toast('Store name is required.','error');return;}
    if(!Number.isFinite(shippingFee)||shippingFee<0){toast('Enter a valid delivery fee.','error');return;}
    if(!Number.isInteger(promoMinItems)||promoMinItems<1||promoMinItems>100){toast('Promotion minimum must be between 1 and 100 items.','error');return;}
    const product=products.find(x=>x.id===form.promoProductId.value);
    const variant=product?.variants?.find(v=>v.id===form.promoVariantId.value);
    if(form.promoEnabled.value==='yes'&&(!product||!variant)){toast('Choose the free product and size / option.','error');return;}
    btn.disabled=true;
    try{
      await adminService.updateSettings({
        storeName:form.storeName.value.trim(),
        shippingFee,
        orderingEnabled:form.orderingEnabled.value==='yes',
        promoEnabled:form.promoEnabled.value==='yes',
        promoMinItems,
        promoProductId:product?.id||'',
        promoProductName:product?.name||'',
        promoVariantId:variant?.id||'',
        promoVariantName:variant?.name||'',
        promoLabel:form.promoLabel.value.trim(),
      });
      toast('Settings saved.','success');
    }catch(err){toast(friendlyError(err),'error');}
    finally{btn.disabled=false;}
  });
}
