import {balance,moneyText,purchaseCost,adjustPurse} from './currency.js?v=cargo-search-1';
import {provisionMessage} from './provisions.js?v=cargo-search-1';
import {slotsFor} from './weapons.js?v=cargo-search-1';
import {crewTargets} from './crew.js?v=cargo-search-1';
import {normalizeGuns} from './weapons.js?v=cargo-search-1';
export const assignmentName=(s,id)=>normalizeGuns(s.guns).find(g=>g.id===id)?.name??id;
export function actionMessage(s,a,fallback){
  if(a.type==='daily-rations')return provisionMessage(s,a);
  if(a.type==='purchase-item')return `${s.name}: Purchased ${a.amount} ${a.name} (${a.quantityUnit}) for ${moneyText(purchaseCost(a))}; purse ${moneyText(balance(s)-purchaseCost(a))}`;
  if(a.type==='purse')return `${s.name}: ${a.direction==='deposit'?'Added':'Spent'} ${moneyText(a.copper)}${a.note?.trim()?' — '+a.note.trim().slice(0,120):''}; purse ${moneyText(balance(adjustPurse(s,a)))}`;
  const label=assignmentName(s,a.id);
  let text;
  if(a.type==='assign')text=`${label}: assigned crew ${a.amount}`;
  if(a.type==='gun-condition')text=`${label}: condition changed to ${a.value}`;
  if(a.type==='broadside-fire'||a.type==='broadside-reload'){const names=slotsFor(s).filter(v=>a.ids.includes(v.gun?.id)).map(v=>v.name);text=`${a.type==='broadside-fire'?'Fired':'Reloaded'} ${a.side.toLowerCase()} broadside (${names.length} guns): ${names.join(', ')}${a.type==='broadside-reload'?' with '+(s.inventory.find(i=>i.id===a.ammo)?.name??'ammunition'):''}`;}
  if(a.type==='fire')text=`Fired ${label}`;
  if(a.type==='reload')text=`Reloaded ${label}`;
  if(a.type==='loaded-weight')text=`${label}: classified loaded round as ${a.cargo.name}, ${a.cargo.cargoUnits===null?'unknown cargo units':a.cargo.cargoUnits+' CU'}`;
  if(a.type==='crew-loss'){const targets=crewTargets(s);text='Crew casualties: '+a.losses.map(l=>`${l.amount} from ${targets.find(t=>t.id===l.target)?.name??l.target}`).join(', ');}
  if(a.type==='end-sinking')text='Ended sinking countdown after GM/table confirmation';
  return text===undefined?fallback:`${s.name}: ${text}`;
}
