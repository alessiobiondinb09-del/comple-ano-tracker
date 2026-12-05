export const DURATION=30000;
export const TYPES=[{emoji:'👟',points:10,css:'run',label:'Corsa'},{emoji:'🚴',points:10,css:'bike',label:'Bici'},{emoji:'🍳',points:25,css:'cook',label:'Cucina'},{emoji:'📸',points:25,css:'photo',label:'Fotografia'},{emoji:'🏋️',points:50,css:'gold',label:'HYROX'},{emoji:'🟡',points:100,css:'legend',label:'Aleyellow leggendario'},{emoji:'💣',points:-20,css:'bomb',label:'Bomba'}];
// Balanced repeated decks; randomized positions and order for each attempt.
export function schedule(seed){let s=seed>>>0;const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};let t=0,last=-1,out=[];while(t<DURATION){let cell=Math.floor(rand()*(last<0?12:11));if(last>=0&&cell>=last)cell++;last=cell;const end=Math.min(DURATION,t+Math.max(390,Math.round(900-t*.017)));out.push({id:out.length,cell,type:0,start:t,end});t=end;}const deck=out.map((_,i)=>[0,1,0,1,2,3,0,1,4,6,0,1,2,3,4,6,6,5,0,6][i%20]);for(let i=deck.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}out.forEach((r,i)=>r.type=deck[i]);return out}
export function evaluate(seed,taps){if(!Array.isArray(taps)||taps.length>100)throw Error('Registro partita non valido.');const rounds=schedule(seed);let score=0,hits=0,latency=0,prev=-1000,seen=new Set();for(const a of taps){if(!a||!Number.isInteger(a.id)||!Number.isInteger(a.cell)||!Number.isInteger(a.ms))throw Error('Tocco non valido.');const r=rounds[a.id];if(!r||seen.has(a.id)||a.cell!==r.cell||a.ms<r.start+65||a.ms>=r.end||a.ms-prev<75)throw Error('Sequenza di tocchi non valida.');seen.add(a.id);prev=a.ms;const p=TYPES[r.type].points;score+=p;if(p>0){hits++;latency+=a.ms-r.start}}return {score,hits,latency:hits?Math.round(latency/hits):30000};}
export function cleanName(v){if(typeof v!=='string')throw Error('Nickname non valido.');const n=v.normalize('NFKC').trim().replace(/\s+/gu,' ');if(n.length<2||n.length>24||/[\p{C}]/u.test(n))throw Error('Usa un nickname da 2 a 24 caratteri.');return n;}
export function rank(rows){const sort=(a,b)=>b.score-a.score||b.hits-a.hits||a.latency-b.latency||a.finishedAt-b.finishedAt||a.id.localeCompare(b.id);const best=new Map();for(const r of rows.sort(sort)){const key=r.name.toLocaleLowerCase('it');if(!best.has(key))best.set(key,r)}return [...best.values()].sort(sort)}


export const TARGETS=[
 {sprite:6,name:'46 MODE',kind:'points',points:10,badge:'+10',color:'#67ef9e',line:'GASSS!'},
 {sprite:2,name:'CORN POWER',kind:'points',points:25,badge:'+25',color:'#67ef9e',line:'Pannocchia assimilata.'},
 {sprite:3,name:'FUJI POWER',kind:'points',points:50,badge:'+50',color:'#67ef9e',line:'Scatto perfetto.'},
 {sprite:0,name:'MEDAL MAN',kind:'points',points:100,badge:'+100',color:'#67ef9e',line:'Medaglia al merito del pollice.'},
 {sprite:4,name:'POLLO MODE',kind:'negative',points:-20,badge:'−20',color:'#ff5364',line:'Hai cliccato il pollo. Geniale.'},
 {sprite:7,name:'EXCEL ERROR',kind:'negative',points:-50,badge:'−50',color:'#ff5364',line:'CERCA.VERT ti ha tradito.'},
 {sprite:5,name:'CRAMPO HYROX',kind:'malus',points:0,badge:'STOP 1s',color:'#c6a5ff',line:'Ti sei inchiodato, pollo!'},
 {sprite:8,name:'CHEF INSPECTOR',kind:'malus',points:0,badge:'NO COMBO 3s',color:'#c6a5ff',line:'Combo sospesa per 3 secondi. Controllo qualità fallito.'},
 {sprite:1,name:'SUNDAY MAN',kind:'bonus',points:0,badge:'+3s',color:'#5be3ed',line:'Tre secondi extra!'},
 {sprite:null,name:'Black-ALE',kind:'boss',points:0,badge:'COLPISCI!',color:'#ffda4c',line:'Black-ALE incassa.'},
 {sprite:4,name:'HYROX POLLO',kind:'negative',points:-200,badge:'−200',color:'#ff5364',line:'HYROX POLLO! −200 PT'},
 {sprite:2,name:'PANNOCCHIA RADIOATTIVA',kind:'points',points:500,badge:'+500',color:'#a7ff69',line:'PANNOCCHIA RADIOATTIVA! +500 BASE'},
 {sprite:8,name:'EXCEL CHEF 404',kind:'malus',points:0,badge:'NO COMBO 3s',color:'#c6a5ff',line:'EXCEL CHEF 404: combo bloccata!'}
];
export const RULES_VERSION='boost-finale-v107';
export const MADNESS_POINTS=[15,35,75,150];
export function comboMultiplier(combo,chaos=false){return chaos&&combo>=15?3:combo>=10?2:combo>=5?1.5:1;}
export function boostSchedule(seed,chaos=false,mutation=false,easy=false){
 let state=(seed^0x73a9f51d)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const phases=mutation&&easy?[
 {start:0,end:10000,gap:25,types:[0,0,0,1,1,1,2,2,2,3,3,4,5,6,8]},
 {start:10000,end:20000,gap:20,types:[0,0,1,1,1,2,2,2,2,3,3,3,3,4,5,6,7,0]},
 {start:20000,end:25000,gap:10,types:[1,2,2,3,3,3,10,11,12]},
 {start:25000,end:30000,gap:10,types:[9,9,9,9,9,9,9,9]},
 {start:30000,end:33000,gap:10,types:[1,2,2,3,3,3]}
 ]:mutation?[
 {start:0,end:10000,gap:25,types:[0,0,0,1,1,1,2,2,2,3,3,4,5,6,8]},
 {start:10000,end:20000,gap:20,types:[0,0,1,1,1,2,2,2,2,3,3,3,3,4,5,6,7,0]},
 {start:20000,end:25000,gap:10,types:[0,1,2,2,3,3,3,3,4,5,10,11,12]},
 {start:25000,end:30000,gap:10,types:[9,9,9,9,9,9,9,9,9,9,4]},
 {start:30000,end:33000,gap:10,types:[1,2,2,3,3,3,4,7]}
 ]:chaos?[
 {start:0,end:10000,gap:25,types:[0,0,0,1,1,1,2,2,2,3,3,4,5,6,8]},
 {start:10000,end:20000,gap:20,types:[0,0,1,1,1,2,2,2,2,3,3,3,3,4,5,6,7,0]},
 {start:20000,end:25000,gap:10,types:[0,1,1,2,2,2,3,3,3,3,4,5,7]},
 {start:25000,end:30000,gap:10,types:[9,9,9,9,9,9,9,9,9,4]},
 {start:30000,end:33000,gap:10,types:[1,2,2,3,3,3,4,7]}
 ]:[
 {start:0,end:10000,gap:25,types:[0,0,0,0,1,1,1,2,2,3,4,4,5,6,8]},
 {start:10000,end:20000,gap:25,types:[0,0,0,0,0,1,1,1,1,2,2,2,3,3,4,5,6,7]},
 {start:20000,end:25000,gap:20,types:[0,0,0,1,1,1,2,2,3,4,7]},
 {start:25000,end:30000,gap:10,types:[9,9,9,9,9,9,9,9,9,4]},
 {start:30000,end:33000,gap:10,types:[0,1,1,2,3,5,7]}
 ];
 let last=-1;const rounds=[];
 for(const phase of phases){
  const deck=phase.types.slice();
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  for(let i=0;i<deck.length;i++){
   let cell=Math.floor(rand()*(last<0?12:11));if(last>=0&&cell>=last)cell++;last=cell;
   const start=phase.start+Math.floor(i*(phase.end-phase.start)/deck.length);
   const end=phase.start+Math.floor((i+1)*(phase.end-phase.start)/deck.length)-phase.gap;
   rounds.push({id:rounds.length,cell,start,end,type:deck[i],boss:deck[i]===9});
  }
 }
 if(seed%12===0){const egg=rounds.find(r=>r.start>=20000&&r.start<25000&&r.type===1);if(egg)egg.egg=true;}return rounds;
}
export function evaluateBoost(seed,taps,chaos=false,mutation=false,easy=false,hybridBoost=false,finalPower=false){
 if(!Array.isArray(taps)||taps.length>100)throw Error('Registro partita non valido.');
 const rounds=boostSchedule(seed,chaos,mutation,easy);let score=0,hits=0,latency=0,prev=-1000,duration=30000,lockUntil=0,comboLockUntil=0,lastDelta=0,lastEffect=null,combo=0,bestCombo=0,bossHits=0,bombsHit=0,chefHits=0,eggFound=false,previousRound=-1,bossDefeated=false;const seen=new Set();
 for(const a of taps){if(!a||!Number.isInteger(a.id)||!Number.isInteger(a.cell)||!Number.isInteger(a.ms))throw Error('Tocco non valido.');
 const r=rounds[a.id];if(!r||seen.has(a.id)||a.cell!==r.cell||a.ms<r.start+65||a.ms>=r.end||a.ms>=duration||a.ms-prev<75||a.ms<lockUntil||(r.boss&&bossDefeated))throw Error('Sequenza di tocchi non valida.');
 for(let j=previousRound+1;j<r.id;j++){if(TARGETS[rounds[j].type].kind==='points')combo=0;}
 previousRound=r.id;seen.add(a.id);prev=a.ms;const k=TARGETS[r.type];let p=hybridBoost&&mutation&&r.type===11?(finalPower?2000:1000):chaos&&r.type<4?MADNESS_POINTS[r.type]:k.points;lastEffect=null;
 if(k.kind==='negative'||k.kind==='malus'){combo=0;bombsHit++;if(r.type===6){lockUntil=a.ms+1000;lastEffect='stop';}if(r.type===7||r.type===12){comboLockUntil=a.ms+3000;lastEffect='combo-stop';}}
 else {hits++;latency+=a.ms-r.start;if(k.kind==='points'){if(a.ms>=comboLockUntil){combo++;bestCombo=Math.max(bestCombo,combo);p=Math.round(p*comboMultiplier(combo,chaos));}else combo=0;if(chaos&&a.ms-r.start<=220){p+=finalPower?100:25;lastEffect='speed';}if(r.type===1)chefHits++;if(r.egg)eggFound=true;}
 if(k.kind==='bonus'){duration=33000;if(finalPower)p=500;lastEffect='time';}
 if(r.boss){bossHits++;if(bossHits===(mutation?(easy?5:8):7)){bossDefeated=true;p=mutation?(hybridBoost?(finalPower?4000:2000):1000):chaos?500:200;}}}
 score+=p;lastDelta=p;
 }return {score,hits,latency:hits?Math.round(latency/hits):30000,duration,lockUntil,comboLockUntil,lastDelta,lastEffect,combo,bestCombo,bossHits,bossDefeated,bombsHit,chefHits,chefTotal:rounds.filter(r=>r.type===1&&r.start<duration).length,eggFound};
}
