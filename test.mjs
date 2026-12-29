import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Evaluate the same production functions, before UI and browser storage initialization.
const prefix=js.slice(0,js.indexOf('let state;'));
const context=vm.createContext({});
vm.runInContext(prefix+'\nthis.api={baseQty,calcRecipe,valuation,validate,demo};',context);
const {baseQty,calcRecipe,valuation,validate,demo}=context.api;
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

// Smoke-test the initial rendering and the main screens against a minimal DOM.
const elements=new Map();
const get=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',hidden:false});return elements.get(id)};
const ui=vm.createContext({document:{getElementById:get,documentElement:{},addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){}},console});
vm.runInContext(js+'\nthis.view={go,calcRecipe};',ui);
assert.match(get('content').innerHTML,/كبسة/);
for (const p of ['recipes','inventory','movements','settings']) {
 ui.view.go(p);
 assert.ok(get('content').innerHTML.length>100);
}
assert.match(get('content').innerHTML,/نسخة احتياطية/);
get('language').onclick();
assert.match(get('content').innerHTML,/Backup/);
console.log('PASS: basic render for all screens and English toggle (simulated DOM).');
