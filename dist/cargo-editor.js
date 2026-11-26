import {compareText,namedOrder} from './ui-order.js?v=cargo-search-1';
import {cargoCatalogue,catalogueItem,fromCatalogue,marketText} from './cargo-catalogue.js?v=cargo-search-1';
import {legacyNote,weightText} from './load.js?v=cargo-search-1';
export function catalogueMatches(query='',ammoOnly=false){const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);return cargoCatalogue.filter(v=>(!ammoOnly||v.category==='Ammunition')&&words.every(w=>`${v.name} ${v.category} ${v.rarity??''}`.toLocaleLowerCase().includes(w)));}
export function catalogueOptions(escape,selected='',ammoOnly=false,query=''){const matches=catalogueMatches(query,ammoOnly),items=cargoCatalogue.filter(v=>matches.includes(v)||v.id===selected);return `<option value="">Custom / unclassified</option>`+['Ammunition','Equipment','Rations','Repair','Trade Goods'].map(category=>{const group=namedOrder(items.filter(v=>v.category===category));return group.length?`<optgroup label="${category}">${group.map(v=>`<option value="${v.id}" ${v.id===selected?'selected':''}>${escape(v.name)}${v.quantityUnit==='cargo unit'?' · per CU':''}${!matches.includes(v)?' · selected':''}</option>`).join('')}</optgroup>`:'';}).join('');}
export function filterCatalogue(input,escape){const form=input.form,select=form.elements.namedItem('catalogId'),selected=select.value,ammoOnly=input.dataset.ammoOnly==='true';select.innerHTML=catalogueOptions(escape,selected,ammoOnly,input.value);select.value=selected;const matches=catalogueMatches(input.value,ammoOnly);form.querySelector('[data-catalogue-results]').textContent=`${matches.length} matching catalogue entries.${selected&&!matches.some(v=>v.id===selected)?' Current selection kept.':''}`;}
export function cargoEditor(item,escape,{loaded=false}={}){
  return `<label>Search catalogue<input type="search" data-catalogue-search data-ammo-only="${loaded}" placeholder="Name, category or rarity…"></label><p data-catalogue-results role="status" class="subtle"></p><label>Catalogue<select name="catalogId" data-cargo-catalogue>${catalogueOptions(escape,item.catalogId,loaded)}</select></label><p data-catalogue-note class="subtle">${escape(catalogueItem(item.catalogId)?.rate?'GM default: '+catalogueItem(item.catalogId).rate:'Choose a GM entry to fill in cargo units, rarity and reference price, or enter custom details.')}</p>
  ${legacyNote(item.unitWeight,escape)}
  <label>Name<input name="name" required maxlength="80" value="${escape(item.name??'')}"></label>
  ${loaded?'<input type="hidden" name="category" value="Ammunition"><input type="hidden" name="quantityUnit" value="item">':`<label>Category<select name="category">${['Equipment','Misc','Quest','Rations','Repair','Ammunition','Trade Goods',...(!['Equipment','Misc','Quest','Rations','Repair','Ammunition','Trade Goods'].includes(item.category)&&item.category?[item.category]:[])].sort(compareText).map(v=>`<option ${v===item.category?'selected':''}>${escape(v)}</option>`).join('')}</select></label><label>Quantity basis<select name="quantityUnit"><option value="item" ${item.quantityUnit!=='cargo unit'?'selected':''}>Individual items</option><option value="cargo unit" ${item.quantityUnit==='cargo unit'?'selected':''}>Cargo units of bulk goods</option></select></label><label>Quantity<input name="quantity" type="number" min="0" max="1000000000000" step="${item.quantityUnit==='cargo unit'?'any':'1'}" required value="${item.quantity??1}"></label>`}
  <label>Cargo units per quantity<input name="cargoUnits" ${item.quantityUnit==='cargo unit'?'readonly':''} type="number" min="0" max="1000000000000" step="any" value="${item.cargoUnits??''}" placeholder="Unknown"></label>
  <label>Rarity<select name="rarity"><option value="">Unknown / custom</option>${['Common','Uncommon','Rare'].map(v=>`<option ${v===item.rarity?'selected':''}>${v}</option>`).join('')}</select></label>
  <label>Retail value per quantity (gp)<input name="marketValue" type="number" min="0" max="1000000000000" step="any" value="${item.marketValue??''}" placeholder="Unknown"></label><label>Upper value if a range (gp)<input name="marketValueMax" type="number" min="0" max="1000000000000" step="any" value="${item.marketValueMax??''}" placeholder="Optional"></label>
  <input type="hidden" name="ammoSize" value="${escape(item.ammoSize??'')}"><input type="hidden" name="shotType" value="${escape(item.shotType??'')}">
  ${loaded?'':`<label class="check-label"><input name="personal" type="checkbox" ${item.personal?'checked':''}> Carried on a character (excluded from vessel load)</label>`}`;
}
export function fillCargoEditor(form,id){
  const data=id?fromCatalogue(id):{catalogId:null,ammoSize:null,shotType:null};
  for(const [key,value] of Object.entries(data)){const el=form.elements.namedItem(key);if(el)el.value=value??'';}
  const entry=catalogueItem(id),note=form.querySelector('[data-catalogue-note]');
  if(note)note.textContent=entry?`${entry.rate??weightText(entry.cargoUnits)+' per item'} · ${marketText(entry)} per ${entry.quantityUnit}. Quantities are unchanged: check the quantity basis before saving.`:'Custom entry. Check cargo units and reference values.';
  syncQuantity(form);
}
export function syncQuantity(form){const bulk=form.elements.namedItem('quantityUnit').value==='cargo unit',q=form.elements.namedItem('quantity'),units=form.elements.namedItem('cargoUnits');if(q)q.step=bulk?'any':'1';if(units){units.readOnly=bulk;if(bulk)units.value=1;}}
export function readCargoEditor(form){
  const data={};for(const key of ['name','category','quantityUnit','catalogId','rarity','ammoSize','shotType'])data[key]=form.elements.namedItem(key)?.value??'';
  for(const key of ['cargoUnits','marketValue','marketValueMax']){const v=form.elements.namedItem(key).value;data[key]=v===''?null:Number(v);}
  if(form.elements.namedItem('quantity'))data.quantity=Number(form.elements.namedItem('quantity').value);
  data.personal=form.elements.namedItem('personal')?.checked??false;
  return data;
}
