export function estimate(rows,rate,standing=null){
  const number=(v,label,max)=>{if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)throw new Error(label+" must be between 0 and "+max+".");return v;};
  number(rate,"Unit rate",1000);if(standing!==null)number(standing,"Standing charge",1000);
  if(!Array.isArray(rows)||rows.length<1||rows.length>30)throw new Error("Enter between 1 and 30 appliances.");
  const factor=365/7, price=rate/100;
  const items=rows.map((r,i)=>{
    const name=typeof r.name==="string"?r.name.trim():"";
    if(!name||name.length>60)throw new Error("Enter a name of 1–60 characters for appliance "+(i+1)+".");
    const energy=number(r.energy,"Energy per use",1000);
    const uses=number(r.uses,"Weekly uses",10080);
    const plannedEnergy=r.plannedEnergy===null?energy:number(r.plannedEnergy,"Planned energy per use",1000);
    const plannedUses=r.plannedUses===null?uses:number(r.plannedUses,"Planned weekly uses",10080);
    const currentKwh=energy*uses*factor,plannedKwh=plannedEnergy*plannedUses*factor;
    const currentCost=currentKwh*price,plannedCost=plannedKwh*price;
    return {name,currentKwh,plannedKwh,currentCost,plannedCost,saving:currentCost-plannedCost,energy,uses,plannedEnergy,plannedUses};
  }).sort((a,b)=>b.currentCost-a.currentCost||b.currentKwh-a.currentKwh);
  const sum=k=>items.reduce((a,r)=>a+r[k],0);
  const currentKwh=sum("currentKwh"),plannedKwh=sum("plannedKwh");
  const currentEnergyCost=sum("currentCost"),plannedEnergyCost=sum("plannedCost");
  const fixedCost=standing===null?0:standing*365/100;
  return {items,currentKwh,plannedKwh,currentEnergyCost,plannedEnergyCost,fixedCost,standingIncluded:standing!==null,currentTotal:currentEnergyCost+fixedCost,plannedTotal:plannedEnergyCost+fixedCost,saving:currentEnergyCost-plannedEnergyCost};
}
