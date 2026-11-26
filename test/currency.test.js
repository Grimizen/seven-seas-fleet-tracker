import test from 'node:test';
import assert from 'node:assert/strict';
import {newShip,apply} from '../dist/model.js';
import {packShip,unpackShip,changeShip,changes,undoChanges} from '../dist/shared-model.js';
import {balance,coinAmount,goldToCopper,purchaseCost} from '../dist/currency.js';
import {fromCatalogue} from '../dist/cargo-catalogue.js';
const buy={type:'purchase-item',id:'food',...fromCatalogue('rations'),amount:3,totalGp:'0.3'};
test('purse converts denominations exactly and rejects invalid currency',()=>{
 assert.equal(coinAmount({pp:1,gp:2,sp:3,cp:4}),1234);assert.equal(goldToCopper(0.29),29);
 for(const gp of [-1,NaN,Infinity,0.001,1e20])assert.throws(()=>goldToCopper(gp));
 assert.throws(()=>coinAmount({cp:0.5}));
});
test('legacy purse starts empty; deposits, spending and undo survive serialization',()=>{
 const old=packShip(newShip());assert.equal(balance(unpackShip(old)),0);
 const funded=changeShip(old,{type:'purse',direction:'deposit',copper:1234});
 const reload=JSON.parse(JSON.stringify(funded));assert.equal(balance(unpackShip(reload)),1234);
 assert.equal(undoChanges(funded.game,changes(old.game,funded.game)).currencyCopper,0);
 const spent=changeShip(reload,{type:'purse',direction:'withdraw',copper:34});assert.equal(spent.game.currencyCopper,1200);
 assert.equal(changeShip(spent,{type:'hp',id:'Hull',amount:-1}).game.currencyCopper,1200);
 assert.throws(()=>changeShip(spent,{type:'purse',direction:'withdraw',copper:1201}),/Not enough/);
});
test('purchase deducts exact total and adds cargo atomically with complete undo',()=>{
 const s={...newShip(),currencyCopper:100},before=packShip(s),after=changeShip(before,buy);
 assert.equal(after.game.currencyCopper,70);assert.equal(after.game.inventory.at(-1).quantity,3);
 assert.deepEqual(undoChanges(after.game,changes(before.game,after.game)),before.game);
 assert.equal(before.game.inventory.length,1);
 const invalid={...buy,quantityUnit:'item',amount:0.5};assert.throws(()=>changeShip(before,invalid));assert.equal(before.game.currencyCopper,100);
 assert.throws(()=>changeShip(after,{...buy,totalGp:1}),/Not enough/);
 assert.throws(()=>changeShip(after,buy),/already been added/);
});
test('retail default, negotiated price, fractional bulk and free additions are distinct',()=>{
 assert.equal(purchaseCost({...buy,totalGp:'',marketValue:0.1,marketValueMax:null}),30);
 assert.throws(()=>purchaseCost({...buy,totalGp:'',marketValue:null}),/agreed total/);
 assert.throws(()=>purchaseCost({...buy,totalGp:'',marketValueMax:4}),/agreed total/);
 assert.equal(purchaseCost({...buy,totalGp:'2.53',marketValueMax:4}),253);
 const bulk={...buy,quantityUnit:'cargo unit',cargoUnits:1,amount:0.25,totalGp:'0.01'};
 const next=apply({...newShip(),currencyCopper:1},bulk);assert.equal(next.currencyCopper,0);assert.equal(next.inventory.at(-1).quantity,0.25);
 assert.equal(apply({...newShip(),currencyCopper:50},{...buy,type:'add-item'}).currencyCopper,50);
});
test('competing purchases use latest funds and undo rejects subsequent purse changes',()=>{
 const before=packShip({...newShip(),currencyCopper:50}),first=changeShip(before,buy);
 assert.throws(()=>changeShip(first,{...buy,id:'second'}),/Not enough/);
 const later=changeShip(first,{type:'purse',direction:'deposit',copper:1});
 assert.throws(()=>undoChanges(later.game,changes(before.game,first.game)),/cannot be undone/);
});
