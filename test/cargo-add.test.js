import test from 'node:test';
import assert from 'node:assert/strict';
import {newShip,apply} from '../dist/model.js';
import {fromCatalogue} from '../dist/cargo-catalogue.js';
import {catalogueMatches,catalogueOptions} from '../dist/cargo-editor.js';
import {packShip,changeShip,changes,undoChanges} from '../dist/shared-model.js';
const item=fromCatalogue('rations');
const add={type:'add-item',id:'new',...item,amount:3};
test('add and purchase merge matching cargo, preserve IDs, and undo both funds and stock',()=>{
 const s=newShip();s.currencyCopper=100;s.inventory=[{id:'old',...item,quantity:5}];
 const before=packShip(s),next=changeShip(before,{...add,type:'purchase-item',totalGp:0.3});
 assert.equal(next.game.inventory.length,1);assert.equal(next.game.inventory[0].id,'old');assert.equal(next.game.inventory[0].quantity,8);assert.equal(next.game.currencyCopper,70);
 assert.deepEqual(undoChanges(next.game,changes(before.game,next.game)),before.game);
 assert.equal(changeShip(next,{...add,id:'second'}).game.inventory[0].quantity,11);
});
test('different cargo metadata stays separate; case and surrounding name whitespace do not split a match',()=>{
 const s=newShip();s.inventory=[{id:'old',...item,quantity:5}];
 assert.equal(apply(s,{...add,name:'  DAILY RATIONS  '}).inventory.length,1);
 for(const data of [{personal:true},{cargoUnits:2},{marketValue:99},{rarity:'Rare'},{quantityUnit:'cargo unit',cargoUnits:1}])assert.equal(apply(s,{...add,...data}).inventory.length,2);
});
test('full manifest permits restocking but rejects new rows and quantity overflow',()=>{
 const s=newShip();s.inventory=Array.from({length:500},(_,i)=>({id:String(i),...item,name:i?'Item '+i:item.name,quantity:5}));
 assert.equal(apply(s,add).inventory.length,500);assert.throws(()=>apply(s,{...add,name:'Different'}),/manifest is full/);
 s.inventory[0].quantity=1e12;assert.throws(()=>apply(s,add),/Combined quantity/);
});
test('catalogue search matches tokens without case sensitivity, preserves selection and ammo restrictions',()=>{
 assert.ok(catalogueMatches('LIGHT lead').some(i=>i.id==='shot-lead-light'));
 assert.equal(catalogueMatches('zzzz-no-match').length,0);
 assert.ok(catalogueMatches('rare').every(i=>i.rarity==='Rare'));
 assert.ok(catalogueMatches('',true).every(i=>i.category==='Ammunition'));
 const html=catalogueOptions(s=>s,'rations',false,'zzzz-no-match');assert.match(html,/value="rations" selected/);assert.match(html,/selected<\/option>/);assert.doesNotMatch(html,/shot-lead-light/);
});
