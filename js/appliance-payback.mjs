import {payback} from './appliance-payback-math.mjs';
const form=document.querySelector('#payback-form'), result=document.querySelector('[data-result]'),error=document.querySelector('[data-error]'),status=document.querySelector('[data-status]');
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
function clear(){result.hidden=true;error.hidden=true;error.textContent='';status.textContent='Inputs changed. Compare again to update.';}
form.addEventListener('input',clear);
form.addEventListener('submit',e=>{e.preventDefault();clear();status.textContent='';
try{const v=Object.fromEntries(['currentPrice','newPrice','currentKwh','newKwh','rate','years'].map(k=>[k,form.elements[k].value.trim()===''?NaN:Number(form.elements[k].value)]));const r=payback(v);
const set=(k,x)=>{result.querySelector('[data-out="'+k+'"]').textContent=x;};
for(const k of ['annualSaving','currentTotal','newTotal','netSaving'])set(k,money.format(r[k]));
set('payback',r.yearsToRecover===null?(r.extra<=0?'No extra upfront premium':'Not recovered by electricity savings'):r.yearsToRecover.toFixed(2)+' years');
set('interpretation',r.netSaving>0?'Option B costs less over the chosen period.':r.netSaving<0?'Option A costs less over the chosen period.':'The estimated total costs are equal.');
set('assumptions',v.years+' years at '+v.rate+'p/kWh; constant consumption and tariff. Negative savings mean a higher cost for B.');
result.hidden=false;status.textContent='Comparison updated.';
}catch(e){error.textContent=e.message;error.hidden=false;}});
form.querySelector('[data-controls]').disabled=false;
