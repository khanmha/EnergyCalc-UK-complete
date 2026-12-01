import assert from 'node:assert/strict';
import {test} from 'node:test';
import {payback} from '../js/appliance-payback-math.mjs';
const sample={"currentPrice":300,"newPrice":500,"currentKwh":468,"newKwh":187.2,"rate":26.32,"years":5};
const cases=[["annual energy saving",{},"annualSaving",73.90656],["payback",{},"yearsToRecover",2.7061197273963233],["five-year net saving",{},"netSaving",169.5328],["no energy saving",{"newKwh":468},"yearsToRecover",null],["higher consumption",{"newKwh":500},"yearsToRecover",null],["cheaper upfront",{"newPrice":200},"yearsToRecover",null],["zero tariff",{"rate":0},"annualSaving",0],["keep existing",{"currentPrice":0},"extra",500]];
for(const [name,changes,key,expected] of cases)test(name,()=>{const a=payback({...sample,...changes})[key];if(expected===null)assert.equal(a,null);else assert.ok(Math.abs(a-expected)<1e-8);});
for(const [name,change] of [['negative rate',{rate:-1}],['zero years',{years:0}],['infinite energy',{newKwh:Infinity}],['missing price',{currentPrice:NaN}]])test(name,()=>assert.throws(()=>payback({...sample,...change})));
