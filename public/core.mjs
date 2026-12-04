export const DURATION=30000;
export const TYPES=[{emoji:'👟',points:10,css:'run',label:'Corsa'},{emoji:'🚴',points:10,css:'bike',label:'Bici'},{emoji:'🍳',points:25,css:'cook',label:'Cucina'},{emoji:'📸',points:25,css:'photo',label:'Fotografia'},{emoji:'🏋️',points:50,css:'gold',label:'HYROX'},{emoji:'🟡',points:100,css:'legend',label:'Aleyellow leggendario'},{emoji:'💣',points:-20,css:'bomb',label:'Bomba'}];
// Balanced repeated decks; randomized positions and order for each attempt.
export function schedule(seed){let s=seed>>>0;const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};let t=0,last=-1,out=[];while(t<DURATION){let cell=Math.floor(rand()*(last<0?12:11));if(last>=0&&cell>=last)cell++;last=cell;const end=Math.min(DURATION,t+Math.max(390,Math.round(900-t*.017)));out.push({id:out.length,cell,type:0,start:t,end});t=end;}const deck=out.map((_,i)=>[0,1,0,1,2,3,0,1,4,6,0,1,2,3,4,6,6,5,0,6][i%20]);for(let i=deck.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}out.forEach((r,i)=>r.type=deck[i]);return out}
export function evaluate(seed,taps){if(!Array.isArray(taps)||taps.length>100)throw Error('Registro partita non valido.');const rounds=schedule(seed);let score=0,hits=0,latency=0,prev=-1000,seen=new Set();for(const a of taps){if(!a||!Number.isInteger(a.id)||!Number.isInteger(a.cell)||!Number.isInteger(a.ms))throw Error('Tocco non valido.');const r=rounds[a.id];if(!r||seen.has(a.id)||a.cell!==r.cell||a.ms<r.start+65||a.ms>=r.end||a.ms-prev<75)throw Error('Sequenza di tocchi non valida.');seen.add(a.id);prev=a.ms;const p=TYPES[r.type].points;score+=p;if(p>0){hits++;latency+=a.ms-r.start}}return {score,hits,latency:hits?Math.round(latency/hits):30000};}
export function cleanName(v){if(typeof v!=='string')throw Error('Nickname non valido.');const n=v.normalize('NFKC').trim().replace(/\s+/gu,' ');if(n.length<2||n.length>24||/[\p{C}]/u.test(n))throw Error('Usa un nickname da 2 a 24 caratteri.');return n;}
export function rank(rows){const sort=(a,b)=>b.score-a.score||b.hits-a.hits||a.latency-b.latency||a.finishedAt-b.finishedAt||a.id.localeCompare(b.id);const best=new Map();for(const r of rows.sort(sort)){const key=r.name.toLocaleLowerCase('it');if(!best.has(key))best.set(key,r)}return [...best.values()].sort(sort)}


export const BOOSTS={
time:{name:'SUNDAY MAN',badge:'+3 SEC',hint:'Tre secondi extra!',icon:'⏱️',sprite:1,color:'#67ef9e'},
double:{name:'TANK MODE',badge:'×2 / 5S',hint:'Punteggio doppio per 5 secondi!',icon:'⚡',sprite:0,color:'#b896fa'},
shield:{name:'FUJI SHIELD',badge:'SCUDO',hint:'La prossima bomba non fa danni!',icon:'🛡️',sprite:3,color:'#5be3ed'},
chef:{name:'CHEF MODE',badge:'+50',hint:'Hai cucinato! +50 punti base.',icon:'🍳',sprite:2,color:'#ffb34e'},
turbo:{name:'46 TURBO',badge:'+40',hint:'GASSS! +40 punti base.',icon:'🏍️',sprite:6,color:'#4be4f3'},
jackpot:{name:'ALEYELLOW JACKPOT',badge:'+150',hint:'LEGGENDA! +150 punti base.',icon:'👑',sprite:9,color:'#ffda4c'},
excel:{name:'EXCEL ERROR',badge:'−50',hint:'CERCA.VERT ti ha tradito.',icon:'📉',sprite:7,color:'#ff717e'},
cramp:{name:'CRAMPO HYROX',badge:'−20 / STOP 1S',hint:'Ti sei inchiodato, pollo!',icon:'💥',sprite:5,color:'#ff717e'}
};
export const RULES_VERSION='boost-boss-v7';
export function boostSchedule(seed){
 let state=(seed^0x73a9f51d)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const phases=[
 {start:0,end:10000,gap:55,types:[0,0,1,1,2,2,3,3,4,5,6,6,6,6,0,1],powers:{0:'time',1:'turbo',3:'shield',6:'excel'}},
 {start:10000,end:20000,gap:55,types:[0,0,0,1,1,1,2,2,2,3,3,3,4,4,5,5,6,6,6,6,6,6],powers:{2:'chef',4:'double',5:'jackpot',6:'cramp'}},
 {start:20000,end:25000,gap:60,types:[0,0,1,1,2,2,3,3,4,5,6,6,6,6],powers:{}},
 {start:25000,end:30000,gap:45,types:[4,4,4,4,4,4,4,4,4,6,6,6],powers:{},boss:true},
 {start:30000,end:33000,gap:50,types:[0,1,2,3,4,6,6,6,6],powers:{}}
 ];
 let last=-1;const rounds=[];
 for(const phase of phases){
  const used=new Set();
  const deck=phase.types.map(type=>{const effect=phase.powers[type]&&!used.has(type)?phase.powers[type]:null;used.add(type);return {type,effect}});
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  for(let i=0;i<deck.length;i++){
   let cell=Math.floor(rand()*(last<0?12:11));if(last>=0&&cell>=last)cell++;last=cell;
   const start=phase.start+Math.floor(i*(phase.end-phase.start)/deck.length);
   const end=phase.start+Math.floor((i+1)*(phase.end-phase.start)/deck.length)-phase.gap;
   rounds.push({id:rounds.length,cell,start,end,...deck[i],boss:!!phase.boss&&deck[i].type!==6});
  }
 }
 if(seed%12===0){const egg=rounds.find(r=>r.start>=20000&&r.start<25000&&r.type!==6);if(egg)egg.egg=true;}return rounds;
}
export function evaluateBoost(seed,taps){
 if(!Array.isArray(taps)||taps.length>100)throw Error('Registro partita non valido.');
 const rounds=boostSchedule(seed);let score=0,hits=0,latency=0,prev=-1000,duration=30000,doubleUntil=0,shield=false,lockUntil=0,lastDelta=0,lastEffect=null,combo=0,bestCombo=0,bossHits=0,bombsHit=0,chefHits=0,eggFound=false,previousRound=-1,bossDefeated=false;const seen=new Set();
 for(const a of taps){if(!a||!Number.isInteger(a.id)||!Number.isInteger(a.cell)||!Number.isInteger(a.ms))throw Error('Tocco non valido.');
 const r=rounds[a.id];if(!r||seen.has(a.id)||a.cell!==r.cell||a.ms<r.start+65||a.ms>=r.end||a.ms>=duration||a.ms-prev<75||a.ms<lockUntil)throw Error('Sequenza di tocchi non valida.');
 for(let j=previousRound+1;j<r.id;j++){if(rounds[j].type!==6)combo=0;}previousRound=r.id;seen.add(a.id);prev=a.ms;let p=r.boss?25:TYPES[r.type].points;lastEffect=r.effect;
 if(p<0){combo=0;bombsHit++;if(shield){shield=false;p=0;lastEffect='absorbed';}else{if(r.effect==='excel')p=-50;if(r.effect==='cramp')lockUntil=a.ms+1000;}}
 else {if(r.effect==='chef')p=50;if(r.effect==='turbo')p=40;if(r.effect==='jackpot')p=150;if(a.ms<doubleUntil)p*=2;combo++;bestCombo=Math.max(bestCombo,combo);p=Math.round(p*(combo>=10?2:combo>=5?1.5:1));if(r.type===2)chefHits++;if(r.egg)eggFound=true;if(r.boss){bossHits++;if(bossHits===8){bossDefeated=true;p+=200;}}
 hits++;latency+=a.ms-r.start;
 if(r.effect==='time')duration=33000;if(r.effect==='double')doubleUntil=a.ms+5000;if(r.effect==='shield')shield=true;}
 score+=p;lastDelta=p;
 }return {score,hits,latency:hits?Math.round(latency/hits):30000,duration,doubleUntil,shield,lockUntil,lastDelta,lastEffect,combo,bestCombo,bossHits,bossDefeated,bombsHit,chefHits,chefTotal:rounds.filter(r=>r.type===2&&r.start<duration).length,eggFound};
}
