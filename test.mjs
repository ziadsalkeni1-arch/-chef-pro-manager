import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Evaluate the same production functions, before UI and browser storage initialization.
const prefix=js.slice(0,js.indexOf('let state;'));
const context=vm.createContext({});
vm.runInContext(prefix+'\nthis.api={baseQty,calcRecipe,valuation,validate,demo,productionPlan,recordProduction,culinaryCalculation,recipeInsight,priceScenario,purchaseAdvisor,wasteAdvisor,kitchenAdvisor,advisorIntent};',context);
const {baseQty,calcRecipe,valuation,validate,demo,productionPlan,recordProduction,culinaryCalculation,recipeInsight,priceScenario,purchaseAdvisor,wasteAdvisor,kitchenAdvisor,advisorIntent}=context.api;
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

// Chef calculators: verify all formulas with independent examples and invalid inputs.
const c=culinaryCalculation, close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' != '+expected);
let r=c('roux',{litres:5,flourRate:50,fatRate:100});assert.equal(r.flour,250);assert.equal(r.fat,250);assert.equal(r.roux,500);
r=c('foodCost',{batch:120,extra:15,portions:10,price:45,target:30});close(r.cost,13.5);close(r.percentage,30);close(r.suggested,45);close(r.contribution,31.5);
r=c('yield',{raw:10,edible:7.5,price:22});close(r.yield,75);close(r.waste,2.5);close(r.edibleCost,22/.75);
r=c('purchase',{need:15,yield:75,price:22});assert.equal(r.raw,20);assert.equal(r.totalCost,440);
r=c('cookingLoss',{raw:10,trimmed:8,cooked:6,price:20});assert.equal(r.trimLoss,2);assert.equal(r.cookLoss,2);close(r.finalYield,60);close(r.finalCost,200/6);
r=c('scale',{old:6,next:50,amount:1500});close(r.amount,12500);
r=c('buffet',{guests:50,serves:1,reserve:10,grams:180});assert.equal(r.portions,55);close(r.weight,9.9);
r=c('brine',{water:5,saltPct:3,basis:'water'});assert.equal(r.salt,150);close(r.finalPct,150/5150*100);
r=c('brine',{water:5,saltPct:3,basis:'solution'});close(r.finalPct,3);close(r.salt,5000*3/97);
r=c('bakers',{flour:1,hydration:65,salt:2,yeast:1,other:0});assert.equal(r.water,650);close(r.total,1680);
r=c('doughBalls',{count:12,ball:250,hydration:65,salt:2,yeast:.5,other:0});assert.equal(r.total,3000);close(r.flour+r.water+r.salt+r.yeast+r.other,3000);
r=c('reduction',{starting:10,final:6});close(r.reduction,40);close(r.concentration,10/6);
r=c('dilution',{initial:20,target:5,final:2000});assert.equal(r.concentrate,500);assert.equal(r.water,1500);
r=c('gelatin',{base:2,dosage:10});assert.equal(r.gelatin,20);assert.equal(r.total,2020);
r=c('syrup',{total:2,pct:50});assert.equal(r.sugar,1000);assert.equal(r.water,1000);
r=c('unitCost',{pack:5,price:100,need:8});assert.equal(r.unitPrice,20);assert.equal(r.needCost,160);assert.equal(r.packs,2);assert.equal(r.purchaseCost,200);
r=c('supplier',{aQty:5,aCost:100,bQty:3,bCost:54});assert.equal(r.winner,2);close(r.saving,10);
r=c('periodCost',{opening:10000,purchases:30000,closing:8000,sales:100000});assert.equal(r.used,32000);assert.equal(r.percentage,32);
r=c('breakEven',{fixed:10000,price:45,variable:18});assert.equal(r.units,371);assert.equal(r.revenue,16695);
r=c('vat',{net:100,rate:15});assert.equal(r.tax,15);assert.equal(r.total,115);
r=c('mass',{amount:1,from:'kg',to:'g'});assert.equal(r.converted,1000);close(c('mass',{amount:16,from:'oz',to:'lb'}).converted,1);
r=c('volume',{amount:1,from:'cupUS',to:'tbspUS'});close(r.converted,16);
r=c('temperature',{temp:180,from:'C',to:'F'});assert.equal(r.converted,356);close(c('temperature',{temp:32,from:'F',to:'K'}).converted,273.15);
assert.throws(()=>c('yield',{raw:10,edible:12,price:22}),/YIELD_GT_RAW/);
assert.throws(()=>c('brine',{water:5,saltPct:100,basis:'solution'}),/INVALID_NUMBER/);
assert.throws(()=>c('foodCost',{batch:120,extra:15,portions:0,price:45,target:30}),/INVALID_NUMBER/);
assert.throws(()=>c('temperature',{temp:-274,from:'C',to:'F'}),/BELOW_ABSOLUTE_ZERO/);
assert.throws(()=>c('dilution',{initial:20,target:30,final:2000}),/TARGET_GT_INITIAL/);
assert.throws(()=>c('supplier',{aQty:0,aCost:100,bQty:3,bCost:54}),/INVALID_NUMBER/);
assert.throws(()=>c('reduction',{starting:6,final:10}),/FINAL_GT_START/);
assert.throws(()=>c('periodCost',{opening:1,purchases:1,closing:3,sales:100}),/CLOSING_GT_AVAILABLE/);
assert.throws(()=>c('breakEven',{fixed:10000,price:18,variable:18}),/NO_CONTRIBUTION/);
assert.throws(()=>c('mass',{amount:1,from:'__proto__',to:'kg'}),/INVALID_SELECTION/);
assert.throws(()=>c('scale',{old:6,next:50,amount:''}),/INVALID_NUMBER/);
console.log('PASS: all 22 culinary calculators, conversion constants and invalid-input guards.');

// Local advisor: ranked costs, constrained scenarios, purchasing, time-filtered waste, supported question routing.
const review=recipeInsight(kitchen.recipes[0],kitchen.ingredients);
assert.equal(review.contributors[0].id,'flour');
close(review.contributors[0].cost,6);
close(review.total,8.8);
close(review.portion,2.2);
assert.equal(review.status,'within');
const lowPrice={...kitchen.recipes[0],price:5};
const over=recipeInsight(lowPrice,kitchen.ingredients);
assert.equal(over.status,'above');close(over.gap,2.8);
assert.equal(recipeInsight({...lowPrice,price:0},kitchen.ingredients).status,'unpriced');
const baseline=JSON.stringify(kitchen);
const scenario=priceScenario(lowPrice,kitchen.ingredients,'flour',20);
close(scenario.saving,1.2);close(scenario.changed.total,7.6);close(scenario.requiredDiscount,2.8/6*100);
assert.equal(JSON.stringify(kitchen),baseline,'Scenarios do not mutate inventory');
assert.throws(()=>priceScenario(lowPrice,kitchen.ingredients,'flour',101),/INVALID_NUMBER/);
const purchaseState=JSON.parse(JSON.stringify(kitchen));purchaseState.ingredients[0].stock=.5;
const rec=purchaseAdvisor(purchaseState,req,true);
assert.equal(rec.portions,12);
const flourOrder=rec.lines.find(x=>x.id==='flour');close(flourOrder.purchase,1.9);close(flourOrder.after,1);
close(rec.estimatedCost,19);
close(purchaseAdvisor(purchaseState,req,false).lines.find(x=>x.id==='flour').purchase,.9);
close(purchaseAdvisor(purchaseState,[],true).lines.find(x=>x.id==='flour').purchase,.5);
assert.equal(purchaseAdvisor(kitchen,[],true).lines.length,0);
const history=JSON.parse(JSON.stringify(kitchen));history.movements=[
 {id:'a',name:'Flour',type:'waste',qty:.5,unit:'kg',value:5,date:'2026-12-25T00:00:00Z'},
 {id:'b',name:'Flour',type:'waste',qty:.3,unit:'kg',value:3,date:'2026-12-26T00:00:00Z'},
 {id:'c',name:'Milk',type:'waste',qty:.2,unit:'l',value:2,date:'2026-12-28T00:00:00Z'},
 {id:'d',name:'Flour',type:'out',qty:2,unit:'kg',value:20,date:'2026-12-28T00:00:00Z'},
 {id:'e',name:'Flour',type:'waste',qty:1,unit:'kg',value:10,date:'2026-11-01T00:00:00Z'}
];
const report=wasteAdvisor(history,7,'2026-12-29T00:00:00Z');
close(report.total,10);assert.equal(report.count,3);assert.equal(report.lines[0].name,'Flour');close(report.lines[0].value,8);close(report.recordedShare,100/3);
assert.equal(wasteAdvisor(kitchen,30,'2026-12-29T00:00:00Z').recordedShare,null);
const overview=kitchenAdvisor(kitchen,'2026-12-29T00:00:00Z');assert.equal(overview.recipes.length,2);
assert.equal(advisorIntent('كيف أخفض تكلفة الكبسة؟',demo().recipes).recipeId,'kabsa');
assert.equal(advisorIntent('How can I reduce the cost of Butter Chicken?',demo().recipes).recipeId,'butter');
assert.equal(advisorIntent('ماذا أشتري للمخزون؟',demo().recipes).mode,'purchase');
assert.equal(advisorIntent('حلل الهدر',demo().recipes).mode,'waste');
assert.equal(advisorIntent('حاسبة الرو',demo().recipes).calculator,'roux');
assert.equal(advisorIntent('hello',demo().recipes).mode,'unknown');
assert.equal(advisorIntent('حلل مطبخي',demo().recipes).mode,'overview');
console.log('PASS: recipe cost insights, non-mutating supplier scenarios, replenishment with production, waste periods and Arabic/English question routing.');

// Smoke-test the initial rendering and the main screens against a minimal DOM.
const elements=new Map();const fileDB=new Map();
const get=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',hidden:false});return elements.get(id)};
const ui=vm.createContext({document:{getElementById:get,documentElement:{},addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},window:{scrollTo(){}},console, Blob, indexedDB:{open(){const req={};queueMicrotask(()=>{req.result={objectStoreNames:{contains:()=>true},transaction(){const tx={objectStore:()=>({getAll:()=>run(()=>[...fileDB.values()]),put:r=>run(()=>{fileDB.set(r.id,r);return r.id}),delete:id=>run(()=>fileDB.delete(id))})};function run(fn){const request={};queueMicrotask(()=>{request.result=fn();request.onsuccess?.();tx.oncomplete?.()});return request}return tx},close(){}};req.onsuccess?.()});return req}}});
vm.runInContext(js+'\nthis.view={go,academyMatch,academyStats,academyFileCheck,academyDB,academyLoad,academySubmit,academyUpdate,academyDelete,academyRecords:()=>academyRecords,calcRecipe,addProductionRow,calculatorCatalog,culinaryCalculation,showCalc:(id)=>{calcId=id;go("calculators")},showAdvisor:(mode)=>{advisorMode=mode;go("advisor")}};',ui);
assert.match(get('content').innerHTML,/كبسة/);
for (const p of ['advisor','recipes','production','calculators','inventory','movements','settings']) {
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
const catalog=ui.view.calculatorCatalog();assert.equal(catalog.length,22);
for(const def of catalog){
 const values=Object.fromEntries(def.fields.map(f=>[f.key,f.value]));
 const result=ui.view.culinaryCalculation(def.id,values);
 for(const o of def.outputs)assert.ok(Number.isFinite(result[o.key]),'Missing output: '+def.id+'/'+o.key);
 ui.view.showCalc(def.id);
 assert.ok(get('calculatorResults').innerHTML.includes('calc-result'),'Cannot render '+def.id);
}
assert.match(get('content').innerHTML,/Temperature conversion/);
for(const mode of ['overview','recipe','purchase','waste']){ui.view.showAdvisor(mode);assert.ok(get('content').innerHTML.includes('advisor-results')||get('content').innerHTML.includes('advisorResults'));assert.ok(!get('content').innerHTML.includes('Unable to analyze'),'Advisor render failed: '+mode)}
ui.view.showAdvisor('recipe');assert.match(get('content').innerHTML,/Supplier saving simulation/);
console.log('PASS: basic screen rendering and all calculator panels, Arabic/English (simulated DOM).');
const av=ui.view;
assert.equal(av.academyFileCheck({name:'درس.PDF',size:250000}),'');
assert.equal(av.academyFileCheck({name:'كتاب.docx',size:500}),'');
assert.equal(av.academyFileCheck({name:'danger.html',size:100}),'format');
assert.equal(av.academyFileCheck({name:'too-big.pdf',size:51*1024*1024}),'size');
assert.equal(av.academyFileCheck({name:'empty.pdf',size:0}),'size');
const book={id:'test-book',title:'مرق فرنسي',category:'french',status:'reading',filename:'chapter.docx',notes:'تقنية',lesson:'1',size:3,blob:new Blob(['abc']),updated:1};
await av.academyDB('readwrite',s=>s.put(book));
assert.equal((await av.academyDB('readonly',s=>s.getAll())).length,1);
assert.equal(av.academyMatch([book],'مرق','french','reading').length,1);
assert.equal(av.academyMatch([book],'مرق','italian','all').length,0);
assert.equal(av.academyStats([book]).reading,1);
assert.equal(av.academyStats([{...book,status:'done'}]).progress,100);
av.go('academy');
await new Promise(resolve=>setTimeout(resolve,10));
assert.match(get('content').innerHTML,/Culinary library/);
assert.match(get('academyResults').innerHTML,/مرق فرنسي/);
await av.academyUpdate(book,'done');
assert.equal((await av.academyDB('readonly',s=>s.getAll()))[0].status,'done');
assert.match(get('academyStats').innerHTML,/100%/);
await av.academyDB('readwrite',s=>s.delete(book.id));
assert.equal((await av.academyDB('readonly',s=>s.getAll())).length,0);
console.log('PASS: academy metadata validation, search and filters, completion, persistence and bilingual screen (mock IndexedDB).');
