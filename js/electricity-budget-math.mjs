function number(value,label,max,min=0){if(typeof value!=="number"||!Number.isFinite(value)||value<min||value>max)throw Error(label+" must be between "+min+" and "+max+".");return value;}
export function bill(v){
 const days=number(v.days,"Billing days",366,1);if(!Number.isInteger(days))throw Error("Billing days must be a whole number.");
 const dayKwh=number(v.dayKwh,"Standard or peak energy",1000000),offKwh=number(v.offKwh,"Off-peak energy",1000000);
 const dayRate=number(v.dayRate,"Standard or peak unit rate",1000);
 const offRate=v.offRate===null&&offKwh===0?0:number(v.offRate,"Off-peak unit rate",1000);
 const standing=number(v.standing,"Daily standing charge",1000);
 const dayCost=dayKwh*dayRate/100,offCost=offKwh*offRate/100,fixed=days*standing/100;
 return {dayCost,offCost,fixed,energy:dayCost+offCost,total:dayCost+offCost+fixed,kwh:dayKwh+offKwh,daily:(dayCost+offCost+fixed)/days};
}
export function tariff(v){
 const kwh=number(v.kwh,"Annual electricity",1000000),share=number(v.share,"Off-peak consumption share",100)/100;
 const flat=number(v.flat,"Flat rate",1000),peak=number(v.peak,"Peak rate",1000),off=number(v.off,"Off-peak rate",1000);
 const fixedA=number(v.fixedA,"Flat tariff standing charge",1000)*365/100,fixedB=number(v.fixedB,"Dual tariff standing charge",1000)*365/100;
 const flatCost=kwh*flat/100+fixedA,dualCost=kwh*((1-share)*peak+share*off)/100+fixedB;
 const diff0=kwh*(peak-flat)/100+fixedB-fixedA,diff100=kwh*(off-flat)/100+fixedB-fixedA,slope=diff100-diff0;
 const cross=slope===0?null:-diff0/slope*100;
 const threshold=cross!==null&&cross>=0&&cross<=100?cross:null;
 return {flatCost,dualCost,saving:flatCost-dualCost,peakKwh:kwh*(1-share),offKwh:kwh*share,threshold,diff0,diff100,slope};
}
