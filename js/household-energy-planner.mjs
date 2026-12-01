import {estimate} from './household-energy-math.mjs';
const root=document.querySelector('[data-planner]');
const form=root.querySelector('form'), rows=root.querySelector('[data-rows]'), template=root.querySelector('template');
const rate=root.querySelector('#plan-rate'), standing=root.querySelector('#plan-standing'), error=root.querySelector('[data-error]'), status=root.querySelector('[data-status]'), result=root.querySelector('[data-result]');
const add=root.querySelector('[data-add]'), example=root.querySelector('[data-example]'), reset=root.querySelector('[data-reset]'), print=root.querySelector('[data-print]');
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
const num=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2});
let next=0;
function clearResult(message='Inputs changed. Calculate again to update your estimate.'){
  result.hidden=true;error.hidden=true;error.textContent='';status.textContent=message;print.disabled=true;
}
function rowValues(el){const get=(k,optional=false)=>{const v=el.querySelector('[data-field="'+k+'"]').value.trim();return v===''&&optional?null:v===''?NaN:Number(v);};return {name:el.querySelector('[data-field="name"]').value,energy:get('energy'),uses:get('uses'),plannedEnergy:get('plannedEnergy',true),plannedUses:get('plannedUses',true)};}
function updateControls(){
  const all=[...rows.children];add.disabled=all.length>=30;
  all.forEach((r,i)=>{r.querySelector('legend').textContent='Appliance '+(i+1);const b=r.querySelector('[data-remove]');b.disabled=all.length===1;b.setAttribute('aria-label','Remove appliance '+(i+1));});
}
function appendRow(values={},focus=false){
  if(rows.children.length>=30)return;
  const node=template.content.firstElementChild.cloneNode(true);const id=++next;
  node.querySelectorAll('[data-field]').forEach(el=>{const k=el.dataset.field;el.id='plan-'+id+'-'+k;el.closest('label').htmlFor=el.id;el.value=values[k]??'';});
  node.querySelector('[data-remove]').addEventListener('click',()=>{if(rows.children.length===1)return;const target=node.nextElementSibling||node.previousElementSibling;node.remove();updateControls();clearResult();target?.querySelector('input')?.focus();});
  rows.append(node);updateControls();if(focus)node.querySelector('input').focus();
}
function show(data){
  const set=(k,v)=>{result.querySelector('[data-out="'+k+'"]').textContent=v;};
  set('annual',money.format(data.currentEnergyCost));set('monthly',money.format(data.currentEnergyCost/12));set('kwh',num.format(data.currentKwh)+' kWh');
  set('planned',money.format(data.plannedEnergyCost/12));set('saving',money.format(Math.abs(data.saving))+(data.saving<0?' more per year':' less per year'));
  set('fixed',data.standingIncluded?money.format(data.fixedCost)+' per year':'Not included');
  set('currentTotal',money.format(data.currentTotal/12));set('plannedTotal',money.format(data.plannedTotal/12));
  set('scope',data.standingIncluded?'Listed appliances plus one standing charge; not a complete bill unless all consumption is covered.':'Listed appliances only; standing charge excluded.');
  set('assumptions',num.format(Number(rate.value))+'p/kWh; '+(data.standingIncluded?num.format(Number(standing.value))+'p daily standing charge':'no standing charge entered')+'; 365-day year; average month = annual ÷ 12.');
  const table=result.querySelector('tbody');table.replaceChildren();
  for(const item of data.items){
    const tr=document.createElement('tr');
    const values=[item.name,num.format(item.currentKwh),money.format(item.currentCost/12),money.format(item.plannedCost/12),money.format(item.saving)];
    values.forEach((v,i)=>{const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=v;tr.append(cell);});table.append(tr);
  }
  result.hidden=false;print.disabled=false;status.textContent='Estimate updated for '+data.items.length+' appliance'+(data.items.length===1?'':'s')+'.';
}
form.addEventListener('input',()=>clearResult());
form.addEventListener('submit',event=>{
  event.preventDefault();clearResult('');
  try{
    if([...form.querySelectorAll('input[type=number]')].some(input=>input.validity.badInput))throw Error('Enter valid numbers in the numeric fields.');
    if(rate.value.trim()==='')throw Error('Enter your electricity unit rate.');
    const data=estimate([...rows.children].map(rowValues),Number(rate.value),standing.value.trim()===''?null:Number(standing.value));show(data);
  }catch(e){error.textContent=e.message;error.hidden=false;}
});
add.addEventListener('click',()=>{appendRow({},true);clearResult();});
example.addEventListener('click',()=>{
  rows.replaceChildren();rate.value='26.32';standing.value='50';
  appendRow({name:'Washing machine (example)',energy:0.8,uses:4,plannedUses:3});
  appendRow({name:'Tumble dryer (example)',energy:2.5,uses:3,plannedEnergy:1.2,plannedUses:3});
  appendRow({name:'Heater (example)',energy:2,uses:14,plannedUses:10});
  clearResult('Illustrative example loaded. Change the inputs or calculate. The 50p standing charge is hypothetical.');
});
reset.addEventListener('click',()=>{rows.replaceChildren();rate.value='';standing.value='';appendRow({},true);clearResult('Planner cleared.');});
print.addEventListener('click',()=>{if(!result.hidden)window.print();});
appendRow();root.querySelector('[data-controls]').disabled=false;clearResult('Enter your own figures, or load an illustrative example.');
