import {bill,tariff} from './electricity-budget-math.mjs';
const form=document.querySelector('#electricity-budget-form'), result=document.querySelector('[data-result]'), status=document.querySelector('[data-status]'), error=document.querySelector('[data-error]');
const kind=form.dataset.kind;
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
const num=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2});
function clear(){result.hidden=true;error.hidden=true;error.textContent='';status.textContent='Inputs changed. Calculate again to update.';}
function set(k,v){result.querySelector('[data-out="'+k+'"]').textContent=v;}
form.addEventListener('input',clear);
form.addEventListener('submit',e=>{e.preventDefault();clear();status.textContent='';
try{
if([...form.querySelectorAll('input[type=number]')].some(input=>input.validity.badInput))throw Error('Enter valid numbers in the numeric fields.');
const v=Object.fromEntries([...form.querySelectorAll('input')].map(el=>[el.name,el.value.trim()===''?(el.name==='offRate'?null:NaN):Number(el.value)]));
if(kind==='bill'){
const r=bill(v);for(const k of ['total','energy','dayCost','offCost','fixed','daily'])set(k,money.format(r[k]));
set('interpretation','Estimated charges for '+num.format(r.kwh)+' kWh. This is not the account balance or amount due.');
set('assumptions',v.days+' billing days at the entered rates; no credits, balances or other adjustments.');
}else{
const r=tariff(v);for(const k of ['flatCost','dualCost','saving'])set(k,money.format(r[k]));set('monthly',money.format(r.saving/12));set('offKwh',num.format(r.offKwh)+' kWh/year');
const eps=1e-9;
set('threshold',Math.abs(r.diff0)<eps&&Math.abs(r.diff100)<eps?'Equal at every share':r.threshold!==null?num.format(r.threshold)+'%': 'No crossing in 0–100%');
let note=Math.abs(r.saving)<eps?'Both tariffs have the same estimated cost.':r.saving>0?'Tariff B is cheaper for the entered usage.':'Tariff A is cheaper for the entered usage.';
if(r.threshold!==null&&Math.abs(r.slope)>eps)note+=' Tariff B is cheaper '+(r.slope<0?'above':'below')+' the break-even share (where feasible).';
set('interpretation',note);set('assumptions','365 days, '+num.format(v.kwh)+' kWh/year and '+num.format(v.share)+'% off-peak; unchanged prices. Negative savings mean B costs more.');
}
result.hidden=false;status.textContent='Estimate updated.';
}catch(e){error.textContent=e.message;error.hidden=false;}});
form.querySelector('[data-controls]').disabled=false;
