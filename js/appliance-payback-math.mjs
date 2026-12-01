export function payback(v){
 const limits={currentPrice:100000,newPrice:100000,currentKwh:100000,newKwh:100000,rate:1000,years:50};
 for(const [k,max] of Object.entries(limits)){if(typeof v[k]!=="number"||!Number.isFinite(v[k])||v[k]<0||v[k]>max)throw Error("Invalid "+k+" (expected 0–"+max+").");}
 if(v.years===0)throw Error("Choose a comparison period greater than zero.");
 const extra=v.newPrice-v.currentPrice, annualSaving=(v.currentKwh-v.newKwh)*v.rate/100;
 const currentTotal=v.currentPrice+v.currentKwh*v.rate/100*v.years;
 const newTotal=v.newPrice+v.newKwh*v.rate/100*v.years;
 return {extra,annualSaving,currentTotal,newTotal,netSaving:currentTotal-newTotal,yearsToRecover:extra>0&&annualSaving>0?extra/annualSaving:null};
}
