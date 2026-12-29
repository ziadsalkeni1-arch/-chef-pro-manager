import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Evaluate the same production functions, before UI and browser storage initialization.
const prefix=js.slice(0,js.indexOf('let state;'));
const context=vm.createContext({});
vm.runInContext(prefix+'\nthis.api={baseQty,calcRecipe,valuation,validate,demo,productionPlan,recordProduction};',context);
const {baseQty,calcRecipe,valuation,validate,demo,productionPlan,recordProduction}=context.api;
assert.equal(baseQty(250,'kg'),.25);
assert.equal(baseQty(250,'l'),.25);
assert.equal(baseQty(2,'pc'),2);
const ingredient=[{id:'a',unit:'kg',cost:20,stock:5},{id:'b',unit:'pc',cost:3,stock:2}];
const result=calcRecipe({items:[{id:'a',qty:500},{id:'b',qty:2}],overhead:4,portions:2,target:25,price:40},ingredient);
assert.equal(result.total,20);
assert.equal(result.portion,10);
assert.equal(result.suggested,40);
assert.equal(result.foodPct,25);
assert.equal(result.margin,30);
assert.equal(valuation(ingredient),106);
assert.equal(calcRecipe({items:[{id:'a',qty:500}],overhead:0,portions:1,target:30,price:0},ingredient).foodPct,null);
assert.doesNotThrow(()=>validate(demo()));
let invalid=demo();invalid.ingredients[0].stock=-1;
assert.throws(()=>validate(invalid));
invalid=demo();invalid.recipes[0].items[0].id='missing';
assert.throws(()=>validate(invalid));
invalid=demo();invalid.recipes[0].id='"><img src=x>';
assert.throws(()=>validate(invalid));
invalid=demo();invalid.recipes[0].target=0;
assert.throws(()=>validate(invalid));
console.log('PASS: quantity conversion, batch and portion costing, menu pricing, margin, valuation and backup validation.');

// Production: scaled recipes, duplicate ingredients, combined requirements, and all-or-nothing stock issue.
const kitchen={version:1,lang:'en',demo:false,ingredients:[
 {id:'flour',name:'Flour',unit:'kg',cost:10,stock:5,minimum:1},
 {id:'milk',name:'Milk',unit:'l',cost:8,stock:1,minimum:.2},
 {id:'egg',name:'Egg',unit:'pc',cost:1,stock:10,minimum:2}
],recipes:[
 {id:'bread',name:'Bread',portions:4,price:8,overhead:2,target:30,items:[{id:'flour',qty:500},{id:'flour',qty:100},{id:'milk',qty:100}]},
 {id:'crepes',name:'Crepes',portions:2,price:12,overhead:0,target:30,items:[{id:'flour',qty:100},{id:'milk',qty:200},{id:'egg',qty:2}]}
],movements:[]};
const req=[{id:'bread',portions:8},{id:'crepes',portions:4}];
const plan=productionPlan(kitchen.recipes,kitchen.ingredients,req);
assert.equal(plan.portions,12);
assert.equal(plan.requirements.find(x=>x.id==='flour').quantity,1.4);
assert.equal(plan.requirements.find(x=>x.id==='milk').quantity,.6);
assert.equal(plan.requirements.find(x=>x.id==='egg').quantity,4);
assert.equal(plan.dishes[0].items.find(x=>x.id==='flour').quantity,1.2);
assert.equal(plan.overhead,4);
assert.ok(Math.abs(plan.total-26.8)<1e-9);
assert.equal(plan.ready,true);
let counter=0;
const next=recordProduction(kitchen,req,'Lunch buffet','2026-12-29T12:00:00Z',()=>('id'+(++counter)));
assert.equal(kitchen.ingredients[0].stock,5,'Original stock is immutable');
assert.equal(next.ingredients[0].stock,3.6);
assert.equal(next.ingredients[1].stock,.4);
assert.equal(next.ingredients[2].stock,6);
assert.equal(next.movements.length,3);
assert.equal(next.productions.length,1);
assert.equal(next.productions[0].portions,12);
assert.ok(next.movements.every(x=>x.batchId===next.productions[0].id&&x.type==='out'));
assert.equal(next.productions[0].dishes.length,2);
const short=productionPlan(kitchen.recipes,kitchen.ingredients,[{id:'bread',portions:400}]);
assert.equal(short.ready,false);
assert.ok(short.requirements.find(x=>x.id==='flour').shortage>0);
const before=JSON.stringify(kitchen);
assert.throws(()=>recordProduction(kitchen,[{id:'bread',portions:400}],'Fail','2026-12-29T12:00:00Z',()=> 'unused'),/INSUFFICIENT_STOCK/);
assert.equal(JSON.stringify(kitchen),before,'Insufficient inventory cannot partially deduct stock');
assert.throws(()=>productionPlan(kitchen.recipes,kitchen.ingredients,[{id:'bread',portions:0}]),/INVALID_PORTIONS/);
assert.throws(()=>productionPlan(kitchen.recipes,kitchen.ingredients,[{id:'bread',portions:1.5}]),/INVALID_PORTIONS/);
const old=demo();delete old.productions;assert.equal(validate(old).productions.length,0,'Previous backups remain compatible');
assert.doesNotThrow(()=>validate(JSON.parse(JSON.stringify(next))));
const bad=JSON.parse(JSON.stringify(next));bad.productions[0].portions=-4;assert.throws(()=>validate(bad));
console.log('PASS: scaled multi-dish production, combined ingredients, stock deduction, history, atomic shortage rejection and v1.0 backup migration.');

// Smoke-test the initial rendering and the main screens against a minimal DOM.
const elements=new Map();
const get=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',hidden:false});return elements.get(id)};
const ui=vm.createContext({document:{getElementById:get,documentElement:{},addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){}},console});
vm.runInContext(js+'\nthis.view={go,calcRecipe,addProductionRow};',ui);
assert.match(get('content').innerHTML,/كبسة/);
for (const p of ['recipes','production','inventory','movements','settings']) {
 ui.view.go(p);
 assert.ok(get('content').innerHTML.length>100);
}
assert.match(get('content').innerHTML,/نسخة احتياطية/);
get('language').onclick();
assert.match(get('content').innerHTML,/Backup/);
ui.view.go('production');ui.view.addProductionRow('kabsa');
assert.match(get('content').innerHTML,/Required portions/);
assert.match(get('productionPreview').innerHTML,/Combined ingredient list/);
assert.match(get('productionPreview').innerHTML,/Prep list by dish/);
console.log('PASS: basic render for all screens and English toggle (simulated DOM).');
