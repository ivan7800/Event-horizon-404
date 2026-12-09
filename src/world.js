// Original grid-based station simulation. Units are metres.
const MAP=[
'###############',
'##.....########',
'#......#......#',
'#......#......#',
'##..T..D......#',
'##.....#.....##',
'####D#####D####',
'####.......####',
'####.#...#.####',
'##...#####...##',
'##.S.D...D.A.##',
'##...#...#...##',
'###############',
'#.............#',
'#....#...#....#',
'#....#...#....#',
'#.##...##..##.#',
'#....#...#....#',
'#....#...#....#',
'#.............#',
'#.............#',
'###############',
'#.............#',
'#....#...#....#',
'#....#...#....#',
'#.##...##..##.#',
'#....#...#....#',
'#....#...#....#',
'#.............#',
'###############'];
for(const [x,z] of [[1,4],[1,5],[13,5]])MAP[z]=MAP[z].slice(0,x)+'.'+MAP[z].slice(x+1);
const CELL=3, HEIGHT=3.25;
const pos=(x,z)=>({x:(x+.5)*CELL,z:(z+.5)*CELL});
const doors=[{id:'airlock',x:5,z:10,requires:0},{id:'service',x:4,z:6,requires:0},{id:'lab',x:7,z:4,requires:1},{id:'observation',x:10,z:6,requires:1},{id:'anomaly',x:9,z:10,requires:2}];
const terminals=[{id:'power',...pos(4,4),label:'Consola de ingeniería',requires:0},{id:'signal',...pos(11,10),label:'Núcleo de la señal',requires:2}];
const logs=[{id:'crew',...pos(3,9),title:'018 · Bitácora de rescate',text:'La estación ha recibido una transmisión de rescate. Procede de nuestro propio futuro. Ingeniería ordena aislar refrigeración y alimentar comunicaciones y contención.'},{id:'lab',...pos(10,3),title:'047 · Informe de criogenia',text:'El horizonte no devuelve luz. Devuelve recuerdos. El sujeto repite el nombre del ingeniero de rescate. Clave de calibración: los tres dígitos de este informe.'},{id:'doctor',...pos(2,4),title:'061 · Dra. Vega',text:'La transmisión no solicita rescate. Contiene instrucciones para que alguien vuelva a abrir el canal. Si se aísla el núcleo, los recuerdos permanecerán aquí.'},{id:'future',...pos(12,3),title:'099 · Voz del mañana',text:'Soy tú. No envíes el mensaje. La primera vez que lo enviamos, NÉMESIS reapareció 47 años antes de desaparecer.'}];
// Half-extents shared by simulation and both renderers.
const props=[
 ...[[2,2],[6,2],[8,2],[12,2],[2,11],[12,11]].map(([x,z])=>({...pos(x,z),type:'cabinet',w:.55,d:.43,h:1.9})),
 {...pos(3,1),type:'reactor',w:.77,d:.68,h:2.55},
 {...pos(5,1),type:'reactor',w:.77,d:.68,h:2.55},
 {...pos(1,2),type:'cargo',w:.65,d:.65,h:1.1},
 {...pos(1,3),type:'cargo',w:.65,d:.65,h:1.4},
 {...pos(13,2),type:'cryo',w:.63,d:.65,h:2.3},
 {...pos(13,4),type:'cryo',w:.63,d:.65,h:2.3},
 {...pos(7,8),type:'cargo',w:.72,d:.55,h:1.15}
];
function sectorAt(x,z){if(z>=66)return "07 / HORIZONTE";if(z>=39)return "06 / CONTENCIÓN";const ix=Math.floor(x/CELL),iz=Math.floor(z/CELL);if(iz<=3&&ix<=6)return '02 / REACTOR AUXILIAR';if(iz<=5&&ix<=6)return '02 / INGENIERÍA';if(iz<=5&&ix>=8)return '03 / OBSERVACIÓN Y CRIOGENIA';if(iz===8&&ix>=6&&ix<=8)return '04 / ALMACÉN';if(iz>=9&&ix>=9)return '05 / NÚCLEO DE SEÑAL';if(iz>=9&&ix<=4)return '01 / ESCLUSA DE RESCATE';return '04 / GALERÍA DE SERVICIO';}
function advanceDoors(s,dt){for(const d of doors)if(s.doorTarget[d.id])s.door[d.id]=Math.min(1,s.door[d.id]+Math.max(0,Math.min(dt,.1))*1.65);}
const objectives=['Localiza la consola de ingeniería y restablece la energía.','Explora el laboratorio de observación y analiza la anomalía.','Alcanza el núcleo de la señal y transmite la advertencia.','Transmisión completada. Has terminado Lost Memories.'];
const anomaly=pos(11,4);
const spawn=pos(3,10);
function newState(research=false,beyond=false,campaignMode=false){return {omega:omegaState(),abyss:campaignMode?abyssState():null,difficulty:'normal',campaign:campaignMode?{step:0,rescued:false,oxygen:false,route:null,ending:null}:null,beyond:beyond?{sanity:100,phase:false,echo:false,complete:false}:null,research:research?{power:false,card:false,scan:false,choice:null}:null,x:spawn.x,z:spawn.z,yaw:Math.PI/2,pitch:0,stage:0,door:Object.fromEntries(doors.map(d=>[d.id,0])),doorTarget:Object.fromEntries(doors.map(d=>[d.id,false])),read:[],lamp:true,time:0,done:false,health:100,oxygen:100,stamina:100,inventory:{pistol:false,cutter:false,pulse:false,shotgun:false,gravity:false,ammo:0,cells:0,pulses:0,shells:0,charges:0,medkits:0,oxygenPacks:0},weapon:null,loaded:{pistol:0,cutter:0,pulse:0,shotgun:0,gravity:0},collected:[],destroyed:[],cooldown:0,reloadTime:0,flash:0,dead:false,enemies:createEnemies(campaignMode),noise:null,kills:0,stealth:false,enemyEvent:null};}
function cell(x,z){return MAP[z]?.[x]??'#';}
function doorAt(x,z){return doors.find(d=>d.x===x&&d.z===z);}
function blocked(s,x,z,r=.29){for(let iz=Math.floor((z-r)/CELL);iz<=Math.floor((z+r)/CELL);iz++)for(let ix=Math.floor((x-r)/CELL);ix<=Math.floor((x+r)/CELL);ix++){const c=cell(ix,iz),d=doorAt(ix,iz);if(c==='#'||phaseWall(s,ix,iz)||(d&&s.door[d.id]<.92)){const cx=Math.max(ix*CELL,Math.min(x,(ix+1)*CELL)),cz=Math.max(iz*CELL,Math.min(z,(iz+1)*CELL));if(Math.hypot(x-cx,z-cz)<r)return true;}}for(const t of [...terminals.map(t=>({...t,w:.51,d:.33})),...logs.map(t=>({...t,w:.28,d:.28})),...props]){const cx=Math.max(t.x-t.w,Math.min(x,t.x+t.w)),cz=Math.max(t.z-t.d,Math.min(z,t.z+t.d));if(Math.hypot(x-cx,z-cz)<r)return true;}return false;}
function move(s,forward,strafe,dt,sprint=false){const n=Math.max(1,Math.hypot(forward,strafe));const v=(sprint?4.7:2.9)*Math.min(.05,Math.max(0,dt))/n*gravityAt(s).speed;const dx=(Math.sin(s.yaw)*forward+Math.cos(s.yaw)*strafe)*v,dz=(-Math.cos(s.yaw)*forward+Math.sin(s.yaw)*strafe)*v;const free=(x,z)=>!blocked(s,x,z)&&!livingEnemies(s).some(e=>Math.hypot(x-e.x,z-e.z)<.56&&Math.hypot(x-e.x,z-e.z)<Math.hypot(s.x-e.x,s.z-e.z));if(free(s.x+dx,s.z))s.x+=dx;if(free(s.x,s.z+dz))s.z+=dz;}
function targets(s){if(s.beyond?.phase)return phaseTargets(s);if(s.campaign?.step>0)return [...campaignTargets(s),...abyssTargets(s),...engineeringTargets(s),...supplies.filter(o=>!o.locked&&!s.collected.includes(o.id)).map(o=>({...o,kind:"supply"})),...logs.filter(l=>!s.read.includes(l.id)).map(l=>({...l,kind:"log",label:"Registro de voz"}))];return [...phaseTargets(s),...abyssTargets(s),...engineeringTargets(s),...supplies.filter(o=>!o.locked&&!s.collected.includes(o.id)).map(o=>({...o,kind:'supply'})),...doors.map(d=>({...d,...pos(d.x,d.z),kind:'door',label:'Compuerta '+d.id})),...terminals.map(t=>({...t,kind:'terminal'})),...logs.filter(l=>!s.read.includes(l.id)).map(l=>({...l,kind:'log',label:'Registro de voz'})),...(!s.beyond||s.stage<2?[{id:'anomaly',kind:'anomaly',label:'Escanear anomalía',...anomaly}]:[])];}
function clearSight(s,t){const steps=Math.ceil(t.dist/.15);for(let i=1;i<steps;i++){const x=Math.floor((s.x+(t.x-s.x)*i/steps)/CELL),z=Math.floor((s.z+(t.z-s.z)*i/steps)/CELL);const d=doorAt(x,z);if(cell(x,z)==='#'||phaseWall(s,x,z)||(d&&s.door[d.id]<.92&&!(t.kind==='door'&&d.id===t.id)))return false;}return true;}
function focused(s){return targets(s).filter(t=>t.kind!=='door'||!s.doorTarget[t.id]).map(t=>({...t,dist:Math.hypot(t.x-s.x,t.z-s.z),dot:(Math.sin(s.yaw)*(t.x-s.x)-Math.cos(s.yaw)*(t.z-s.z))/(Math.hypot(t.x-s.x,t.z-s.z)||1)})).filter(t=>t.dist<3.3&&(t.dot>.64||t.dist<.7)&&clearSight(s,t)).sort((a,b)=>a.dist-b.dist)[0];}
function interact(s,t=focused(s)){if(!t||s.done||s.dead)return '';if(t.kind==='engineering')return engineeringPanel(s,t);if(t.kind==='abyss-clue')return abyssRead(s,t);if(t.kind==='campaign')return campaignInteract(s,t);if(t.kind==='phase')return phaseInteract(s,t);if(t.kind==='supply')return collect(s,t.id);if(t.kind==='door'){if(s.stage<t.requires||(s.research&&t.requires>=1&&!s.research.card))return 'ACCESO BLOQUEADO · restaura los sistemas y obtén la tarjeta';s.doorTarget[t.id]=true;return 'Compuerta abriendo…';}if(t.kind==='log'){if(!logs.some(l=>l.id===t.id)||s.read.includes(t.id))return '';s.read.push(t.id);return t.text;}if(t.id==='power'){if(s.stage===0){if(s.research&&!s.research.power)return 'Abre la interfaz de energía para resolver el circuito';s.stage=1;return 'ENERGÍA RESTAURADA · acceso a observación habilitado';}return 'Energía estable';}if(t.kind==='anomaly'){if(s.stage===1){if(s.research&&!s.research.scan)return 'Calibración requerida · consulta el informe de criogenia';s.stage=2;return 'ANOMALÍA ANALIZADA · la señal contiene tu voz';}return s.stage===0?'Sin energía para el escáner':'Análisis completado';}if(t.id==='signal'){if(s.stage===2){if(s.campaign&&s.beyond?.complete)return startCampaignWing(s,t);if(s.beyond&&!s.beyond.complete)return 'Estabiliza primero el eco temporal';if(s.research&&!s.research.choice)return 'Selecciona el protocolo de transmisión';s.stage=3;s.done=true;return s.research?.choice==='isolate'?'NÚCLEO AISLADO':'TRANSMISIÓN ENVIADA';}return 'Falta analizar la anomalía';}return '';}

// Research campaign extension. Legacy simulation remains available for regression tests.
function researchPanel(s,t=focused(s)){
 if(!s.research||s.dead||s.done||!t)return null;
 if(t.kind==='engineering'&&engineeringTargets(s).some(p=>p.id===t.id))return 'engineering-'+t.id;const extra=abyssCase(s,t);if(extra)return 'abyss-'+extra.id;
 if(t.id==='power'&&s.stage===0)return 'power';
 if(t.kind==='anomaly'&&s.stage===1)return 'scan';
 if(t.id==='signal'&&s.stage===2&&(!s.beyond||s.beyond.complete)&&!s.campaign)return 'signal';
 if(s.campaign?.step>0&&t.kind==='campaign'&&campaignTargets(s).some(p=>p.id===t.id)){if(t.id==='route')return 'route';if(t.id==='final')return 'final';}
 return null;
}
function resolveResearch(s,kind,value){
 if(typeof kind==='string'&&kind.startsWith('engineering-'))return repairSystem(s,kind.slice(12),value);if(typeof kind==='string'&&kind.startsWith('abyss-'))return abyssResolve(s,kind,value);
 const t=focused(s);if(researchPanel(s,t)!==kind)return {ok:false,text:'Terminal fuera de alcance o no disponible.'};
 const r=s.research;
 if(kind==='route'||kind==='final')return resolveCampaign(s,kind,value);
 if(kind==='power'){
  if(value!=='101')return {ok:false,text:'Circuito inestable. Comprueba el protocolo de alimentación.'};
  r.power=true;r.card=true;return {ok:true,text:interact(s,t)+' · TARJETA NIVEL 2 EMITIDA'};
 }
 if(kind==='scan'){
  if(!s.read.includes('lab'))return {ok:false,text:'Recupera primero el informe de criogenia (marcado en el mapa).'};
  if(value!=='047')return {ok:false,text:'Clave incorrecta. Consulta el diario de investigación.'};
  r.scan=true;return {ok:true,text:interact(s,t)};
 }
 if(kind==='signal'&&['transmit','isolate'].includes(value)){
  r.choice=value;return {ok:true,text:interact(s,t)};
 }
 return {ok:false,text:'Protocolo no válido.'};
}
function objectiveTarget(s){
 if(s.campaign?.step>0)return campaignBoss(s)||campaignTargets(s)[0]||campaignNodes.final;
 if(s.beyond&&s.stage===2&&!s.beyond.complete)return s.beyond.phase?(s.beyond.echo?phaseExit:phaseEcho):phaseEntry;
 if(s.stage===0)return terminals[0];
 if(s.stage===1)return s.research&&!s.read.includes('lab')?logs.find(l=>l.id==='lab'):anomaly;
 return terminals[1];
}
function objectiveText(s){
 if(s.campaign?.step>0)return campaignGoal(s);
 if(s.beyond&&s.stage===2&&!s.beyond.complete)return s.beyond.phase?(s.beyond.echo?'Eco estabilizado. Regresa por el portal.':'Encuentra el eco de tu otro yo. El espacio ha cambiado.'):'Entra en la fractura temporal del laboratorio.';
 if(!s.research)return objectives[s.stage];
 return ['Restablece la energía en ingeniería. Resuelve el circuito y recoge la autorización.',s.read.includes('lab')?'Introduce la clave de calibración en la anomalía.':'Recupera el informe de criogenia. La clave está en el registro.', 'Accede al núcleo y decide qué hacer con la señal.', 'Protocolo finalizado.'][s.stage];
}
function journalEntries(s){return [...logs.filter(l=>s.read.includes(l.id)),...(s.campaign?CHAPTER_RADIO.slice(0,chapterNumber(s)).map((text,i)=>({id:'radio-'+i,title:campaignChapters[i]+' · Transmisión',text})):[])];}
function endingFor(s){if(s.campaign?.ending)return campaignEndings[s.campaign.ending];const isolate=s.research?.choice==='isolate',evidence=s.read.includes('doctor')&&s.read.includes('future');return isolate?{title:'EL SILENCIO',body:evidence?'Has encerrado el eco. Los registros de Vega y de tu otro yo sobreviven en el traje. ¿Quién leerá sus advertencias?':'El canal se cierra. La estación deja de emitir, pero una voz sigue sonando dentro de tu casco.'}:{title:'EL ECO',body:evidence?'Has transmitido a pesar de las advertencias. Tu mensaje llega a una estación que todavía no ha desaparecido.':'La señal sale de NÉMESIS. Una respuesta llega antes de que termine la transmisión.'};}

// Survival systems. All rates use simulated seconds, not frame count.
const weapons={pistol:{name:'M-09',capacity:8,reserve:'ammo',delay:.30,reload:1.1,range:20,damage:34},cutter:{name:'Cortador',capacity:4,reserve:'cells',delay:.65,reload:1.5,range:10,damage:58},pulse:{name:'Rifle de pulsos',capacity:18,reserve:'pulses',delay:.13,reload:1.6,range:25,damage:23},shotgun:{name:'Escopeta de contención',capacity:3,reserve:'shells',delay:.85,reload:1.9,range:9,damage:105,spread:.24},gravity:{name:'Proyector gravitacional',capacity:2,reserve:'charges',delay:.9,reload:1.8,range:12,damage:12,slow:4}};
const supplies=[{id:'rescue-cache',...pos(3,11),label:'Abrir equipo de rescate',items:{pistol:true,ammo:24,medkits:2,oxygenPacks:1}},{id:'service-cache',...pos(4,8),label:'Abrir caja de herramientas',items:{cutter:true,cells:12}},{id:'engineering-cache',...pos(5,3),label:'Recoger suministros',items:{ammo:16,medkits:1,oxygenPacks:2}},{id:'lab-cache',...pos(12,4),label:'Recoger reserva de emergencia',items:{cells:8,oxygenPacks:1,medkits:1}}];
const training=[{id:'target-a',...pos(2,10),label:'Placa de calibración',hp:1},{id:'target-b',...pos(6,7),label:'Placa de calibración',hp:1}];
function collect(s,id){const c=supplies.find(o=>o.id===id);if(!c||(c.locked&&!s.omega?.repairs.includes(id.slice(7)))||s.collected.includes(id)||s.dead||s.done)return '';s.collected.push(id);for(const [k,v] of Object.entries(c.items)){if(typeof v==='boolean'){s.inventory[k]=true;if(!s.weapon)s.weapon=k;}else s.inventory[k]=Math.min(1000,s.inventory[k]+v);}for(const k of Object.keys(weapons)){if(c.items[k]&&s.loaded[k]===0){const w=weapons[k],n=Math.min(w.capacity,s.inventory[w.reserve]);s.loaded[k]=n;s.inventory[w.reserve]-=n;}}return 'SUMINISTROS · '+c.label.replace(/^(Abrir|Recoger) /,'');}
function equip(s,k){if(!weapons[k]||!s.inventory[k]||s.dead||s.done)return 'Arma no disponible';if(s.weapon!==k){s.weapon=k;s.reloadTime=0;}return weapons[k].name+' equipada';}
function reload(s){const w=weapons[s.weapon];if(!w||s.dead||s.done||s.reloadTime>0||s.cooldown>0||s.loaded[s.weapon]>=w.capacity||!s.inventory[w.reserve])return '';s.reloadTime=w.reload;return 'Recargando…';}
function damage(s,n){if(!Number.isFinite(n)||n<=0||s.dead||s.done)return;s.health=Math.max(0,s.health-n*difficultyProfile(s).damage*(s.omega?.mode==='survival'?Math.min(2,1+s.omega.wave*.035):1));if(s.health===0)s.dead=true;}
function useResource(s,k){if(s.dead||s.done)return '';const stat=k==='medkits'?'health':k==='oxygenPacks'?'oxygen':null;if(!stat||!s.inventory[k]||s[stat]>=100)return 'No se puede utilizar ahora';s.inventory[k]--;s[stat]=Math.min(100,s[stat]+(stat==='health'?45:65));return stat==='health'?'BOTIQUÍN UTILIZADO':'OXÍGENO RECARGADO';}
function hazardAt(s){return s.campaign?.step>0?s.campaign.step<=2&&!s.campaign.oxygen&&s.x>=9*CELL&&s.z>=39&&s.z<63:s.stage>=1&&s.x>=8*CELL&&s.z<6*CELL;}
function survivalTick(s,dt,sprinting=false){if(s.dead||s.done||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);s.stamina=Math.max(0,Math.min(100,s.stamina+(sprinting?-22:15)*dt));s.oxygen=Math.max(0,Math.min(100,s.oxygen+(hazardAt(s)?-1.6*difficultyProfile(s).oxygen:2.5)*dt));if(!s.oxygen)damage(s,12*dt);s.cooldown=Math.max(0,s.cooldown-dt);s.flash=Math.max(0,s.flash-dt);if(s.reloadTime>0){s.reloadTime=Math.max(0,s.reloadTime-dt);if(!s.reloadTime){const w=weapons[s.weapon];if(w){const n=Math.min(w.capacity-s.loaded[s.weapon],s.inventory[w.reserve]);s.loaded[s.weapon]+=n;s.inventory[w.reserve]-=n;}}}}
function fire(s){const w=weapons[s.weapon];if(!w||s.dead||s.done||s.reloadTime>0||s.cooldown>0)return {fired:false,text:''};if(!s.loaded[s.weapon])return {fired:false,text:'SIN MUNICIÓN · R recargar'};s.loaded[s.weapon]--;if(s.omega)s.omega.shots++;s.cooldown=w.delay;s.flash=.12;emitNoise(s,s.weapon==='pistol'?18:12);const sy=Math.sin(s.yaw),cy=Math.cos(s.yaw),candidates=[...training.filter(t=>!s.destroyed.includes(t.id)),...livingEnemies(s).map(e=>({...e,hostile:true}))].map(t=>({...t,depth:(t.x-s.x)*sy-(t.z-s.z)*cy,side:(t.x-s.x)*cy+(t.z-s.z)*sy,dist:Math.hypot(t.x-s.x,t.z-s.z)})).filter(t=>t.depth>.15&&t.dist<=w.range&&Math.abs(t.side)<.45+(w.spread||0)*t.depth&&Math.abs(Math.tan(s.pitch)*t.depth)<.45&&clearSight(s,t)&&(!t.hostile||unobstructed(s,s,t))).sort((a,b)=>a.depth-b.depth);const t=candidates[0];if(t){if(t.hostile){if(s.omega)s.omega.hits++;const e=s.enemies.find(e=>e.id===t.id);const falloff=s.weapon==='shotgun'?Math.max(.32,1-t.dist/14):1;e.hp=Math.max(0,e.hp-w.damage*falloff);if(w.slow)e.slow=w.slow;e.stagger=.3;e.mode=e.hp?'chase':'dead';e.goal={x:s.x,z:s.z};e.memory=4;if(!e.hp)s.kills++;return {fired:true,text:e.hp?'IMPACTO · '+enemyTypes[e.type].name:'AMENAZA NEUTRALIZADA'};}s.destroyed.push(t.id);return {fired:true,text:'CALIBRACIÓN · impacto confirmado'};}return {fired:true,text:''};}
// Hostile agents: deterministic patrols, acoustic memory and obstacle-aware grid navigation.
const enemyTypes={
 phased:{name:'Desfasado',hp:65,speed:2.1,sight:10,hearing:8,damage:14,interval:1.35,range:1.25,color:[.48,.57,.53]},
 symbiont:{name:'Simbionte',hp:105,speed:1.55,sight:7,hearing:13,damage:22,interval:1.8,range:1.45,color:[.38,.22,.28]},
 void:{name:'El Vacío',hp:80,speed:2.65,sight:2.5,hearing:18,damage:18,interval:1.25,range:1.35,color:[.30,.35,.42]}
};
const enemySpawns=[{id:'phased-1',type:'phased',stage:0,route:[[6,7],[8,7],[7,7]]},{id:'symbiont-1',type:'symbiont',stage:1,route:[[3,3],[5,4],[5,2]]},{id:'void-1',type:'void',stage:1,route:[[10,2],[11,3],[9,4]]},{id:'phased-2',type:'phased',stage:2,route:[[12,10],[11,11],[10,10]]}];
function createEnemies(campaignMode=false){return (campaignMode?[...enemySpawns,...campaignSpawns]:enemySpawns).map(o=>({id:o.id,type:o.type,...pos(...o.route[0]),hp:enemyTypes[o.type].hp,yaw:0,mode:'patrol',waypoint:1,goal:null,memory:0,attack:0,stagger:0,walk:0}));}
function livingEnemies(s){if(s.beyond?.phase)return [];return s.enemies.filter(e=>e.hp>0&&enemyActive(s,e));}
function shownEnemies(s){if(s.beyond?.phase)return [];return s.enemies.filter(e=>enemyActive(s,e));}
function emitNoise(s,radius){if(!s.noise||s.noise.ttl<=0||radius>=s.noise.radius)s.noise={x:s.x,z:s.z,radius,ttl:1.1};}
function unobstructed(s,a,b){const dist=Math.hypot(a.x-b.x,a.z-b.z),steps=Math.ceil(dist/.12);for(let i=1;i<steps;i++){const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps,ix=Math.floor(x/CELL),iz=Math.floor(z/CELL),d=doorAt(ix,iz);if(cell(ix,iz)==='#'||phaseWall(s,ix,iz)||(d&&s.door[d.id]<.92))return false;if(props.some(p=>Math.abs(p.x-x)<p.w&&Math.abs(p.z-z)<p.d))return false;}return true;}
function navStep(s,a,b){const sx=Math.floor(a.x/CELL),sz=Math.floor(a.z/CELL),gx=Math.floor(b.x/CELL),gz=Math.floor(b.z/CELL),key=(x,z)=>z*MAP[0].length+x;const start=key(sx,sz),end=key(gx,gz);if(start===end)return b;const q=[[sx,sz,null]],seen=new Set([start]);for(let i=0;i<q.length;i++){const [x,z,first]=q[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=key(nx,nz);if(nx<0||nz<0||nx>=MAP[0].length||nz>=MAP.length||seen.has(k)||cell(nx,nz)==='#')continue;const p=pos(nx,nz);if(blocked(s,p.x,p.z,.24))continue;seen.add(k);const f=first||p;if(k===end)return f;q.push([nx,nz,f]);}}return null;}
function enemyTick(s,dt,{moving=false,sprinting=false,stealth=false}={}){if(s.dead||s.done||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);s.enemyEvent=null;if(s.noise){s.noise.ttl-=dt;if(s.noise.ttl<=0)s.noise=null;}if(moving)emitNoise(s,sprinting?11:stealth?1.8:4.5);for(const e of livingEnemies(s)){const t=eliteProfile(e),def=spawnDef(e.id),dist=Math.hypot(s.x-e.x,s.z-e.z),visible=dist<=t.sight*(s.lamp?1: .58)*(stealth?.72:1)&&unobstructed(s,e,s),heard=s.noise&&Math.hypot(s.noise.x-e.x,s.noise.z-e.z)<=Math.min(t.hearing,s.noise.radius)&&unobstructed(s,e,s.noise);e.slow=Math.max(0,(e.slow||0)-dt);e.attack=Math.max(0,e.attack-dt*(e.slow>0?.25:1));e.stagger=Math.max(0,e.stagger-dt);e.notice=visible?Math.min(.2,(e.notice||0)+dt):0;if(visible&&(dist<3.5||e.notice>=.15)){if(e.mode!=='chase')s.enemyEvent={kind:'alert',type:e.type,x:e.x,z:e.z};e.mode='chase';e.goal={x:s.x,z:s.z};e.memory=4;}else if(visible){e.mode='suspect';e.goal={x:s.x,z:s.z};e.memory=2;}else if(heard){e.mode='investigate';e.goal={x:s.noise.x,z:s.noise.z};e.memory=5;}else if(e.mode!=='patrol'){e.memory-=dt;if(e.memory<=0){e.mode='patrol';e.goal=null;}}if(e.type==='void'&&s.lamp&&visible&&dist<2.8&&e.slow===0){e.mode='flee';e.goal={x:e.x+(e.x-s.x)*1.5,z:e.z+(e.z-s.z)*1.5};e.goal.x=Math.max(.5,Math.min(MAP[0].length*CELL-.5,e.goal.x));e.goal.z=Math.max(.5,Math.min(MAP.length*CELL-.5,e.goal.z));e.memory=1;}if(e.stagger>0){e.windup=0;continue;}if(t.special&&e.windup>0){e.windup=Math.max(0,e.windup-dt*(e.slow>0?.25:1));if(e.windup===0){if(e.type==='replica'&&e.attackAim)eliteLunge(s,e,e.attackAim);if(eliteCanHit(s,e,t)){damage(s,t.damage);if(e.type==='warden')s.oxygen=Math.max(0,s.oxygen-(t.phase===2?14:8));if(e.type==='anchor'&&s.beyond)s.beyond.sanity=Math.max(0,s.beyond.sanity-12);s.enemyEvent={kind:'hit',type:e.type,x:e.x,z:e.z};}e.attack=t.interval;}continue;}if(t.special&&e.attack>t.interval*.45)continue;if(e.mode!=='flee'&&dist<t.range&&unobstructed(s,e,s)){if(e.attack===0){if(t.special){e.windup=t.windup;e.attackAim={x:s.x,z:s.z};s.enemyEvent={kind:'alert',type:e.type,x:e.x,z:e.z};}else{damage(s,t.damage);e.attack=t.interval;s.enemyEvent={kind:'hit',type:e.type,x:e.x,z:e.z};}}continue;}let target=e.mode==='patrol'?pos(...def.route[e.waypoint]):e.goal;if(!target)continue;if(Math.hypot(target.x-e.x,target.z-e.z)<.22){if(e.mode==='patrol')e.waypoint=(e.waypoint+1)%def.route.length;else if(e.mode==='investigate')e.mode='search';continue;}const next=unobstructed(s,e,target)?target:cachedNav(s,e,target,dt);if(!next)continue;const dx=next.x-e.x,dz=next.z-e.z,n=Math.hypot(dx,dz);if(n<.001)continue;e.yaw=Math.atan2(dx,-dz);const v=Math.min(n,t.speed*(e.mode==='patrol'?.46:.85)*(e.slow>0?.22:1)*dt);const nx=e.x+dx/n*v,nz=e.z+dz/n*v;const clear=(x,z)=>!blocked(s,x,z,.24)&&Math.hypot(x-s.x,z-s.z)>.65&&!livingEnemies(s).some(o=>o!==e&&Math.hypot(o.x-x,o.z-z)<.55);let moved=false;if(clear(nx,e.z)){e.x=nx;moved=true;}if(clear(e.x,nz)){e.z=nz;moved=true;}if(moved)e.walk+=v;}}
function enemyThreat(s){const list=livingEnemies(s);return list.some(e=>e.mode==='chase')?'PERSECUCIÓN':list.some(e=>e.mode==='investigate'||e.mode==='search'||e.mode==='suspect')?'RUIDO DETECTADO':'SIN CONTACTO';}
const SAVE_KEY='event-horizon-404-survival-v1';
function serialize(s){return JSON.stringify({schema:1,state:s});}
function restore(raw,researchMode=false,beyondMode=false,campaignMode=false){try{if(typeof raw!=="string"||raw.length>2000000)return null;const p=JSON.parse(raw);if(p.schema!==1||!p.state)return null;const t=p.state;if(typeof t!=='object'||Array.isArray(t))return null;const s=newState(false,false,campaignMode||t.campaign!=null);for(const k of ['x','z','yaw','pitch','time','health','oxygen','stamina','cooldown','reloadTime','flash','stage'])if(!Number.isFinite(t[k]))return null;for(const k of ['health','oxygen','stamina'])if(t[k]<0||t[k]>100)return null;if(t.cooldown<0||t.cooldown>1||t.reloadTime<0||t.reloadTime>2||t.flash<0||t.flash>.2)return null;if(!Number.isInteger(t.stage)||t.stage<0||t.stage>2||t.health<=0||t.dead||t.done||t.time<0||Math.abs(t.pitch)>1.25)return null;for(const k of ['x','z','yaw','pitch','time','health','oxygen','stamina','stage'])s[k]=t[k];for(const d of doors){const v=t.door?.[d.id],target=t.doorTarget?.[d.id];if(!Number.isFinite(v)||v<0||v>1||typeof target!=='boolean'||(target&&d.requires>s.stage)||(!target&&v>0))return null;s.door[d.id]=v;s.doorTarget[d.id]=target;}if(t.difficulty!==undefined&&!Object.hasOwn(DIFFICULTY,t.difficulty))return null;s.difficulty=t.difficulty||'normal';if(t.beyond!=null){const b=t.beyond;if(typeof b!=='object'||!Number.isFinite(b.sanity)||b.sanity<0||b.sanity>100||!['phase','echo','complete'].every(k=>typeof b[k]==='boolean')||(s.stage<2&&(b.phase||b.echo||b.complete))||(b.complete&&(!b.echo||b.phase))||(b.phase&&(s.x<18||s.x>=27||s.z<30||s.z>=36)))return null;s.beyond={sanity:b.sanity,phase:b.phase,echo:b.echo,complete:b.complete};}else if(beyondMode)s.beyond={sanity:100,phase:false,echo:false,complete:false};if(blocked(s,s.x,s.z))return null;
 if(s.campaign){const c=t.campaign;if(c!=null){if(!Number.isInteger(c.step)||c.step<0||c.step>5||typeof c.rescued!=="boolean"||typeof c.oxygen!=="boolean"||(c.step<2&&c.oxygen)||(c.step>=3&&!c.oxygen)||c.ending!==null||![null,"rescue","contain"].includes(c.route)||(c.step<5&&c.route!==null)||(c.step===5&&c.route===null)||(c.step>0&&(s.stage!==2||!s.beyond?.complete))||(c.step===0&&(c.rescued||s.z>=39))||(c.step>0&&(s.z<39||s.z>=87))||(c.step<=2&&s.z>=66)||(c.step>=3&&s.z<66))return null;s.campaign={...c};}else if(s.z>=39)return null;}else if(s.z>=39)return null;for(const [k,defaultValue] of Object.entries(s.inventory)){const v=t.inventory?.[k]??(!t.omega&&['pulse','shotgun','gravity','pulses','shells','charges'].includes(k)?defaultValue:undefined);if(typeof defaultValue==='boolean'?typeof v!=='boolean':!Number.isInteger(v)||v<0||v>1000)return null;s.inventory[k]=v;}for(const k of Object.keys(weapons)){const n=t.loaded?.[k]??(!t.omega&&['pulse','shotgun','gravity'].includes(k)?0:undefined);if(!Number.isInteger(n)||n<0||n>weapons[k].capacity||(!s.inventory[k]&&n))return null;s.loaded[k]=n;}if(t.weapon!==null&&(!Object.hasOwn(weapons,t.weapon)||!s.inventory[t.weapon]))return null;s.weapon=t.weapon;if(!s.weapon&&t.reloadTime>0)return null;if(s.weapon&&t.reloadTime>weapons[s.weapon].reload)return null;s.cooldown=t.cooldown;s.reloadTime=t.reloadTime;s.flash=t.flash;for(const [k,allowed] of [['collected',supplies],['destroyed',training],['read',logs]]){if(!Array.isArray(t[k])||new Set(t[k]).size!==t[k].length||!t[k].every(id=>allowed.some(o=>o.id===id)))return null;s[k]=[...t[k]];}if(t.enemies!==undefined){if(!Array.isArray(t.enemies)||!(t.enemies.length===s.enemies.length||(s.campaign&&t.campaign==null&&t.enemies.length===enemySpawns.length)))return null;for(const e of s.enemies){const v=t.enemies.find(x=>x&&x.id===e.id),max=enemyTypes[e.type].hp,def=spawnDef(e.id);if(!v&&s.campaign&&t.campaign==null&&def.step)continue;if(!v||v.type!==e.type||!['patrol','chase','investigate','search','suspect','flee','dead'].includes(v.mode)||!['x','z','yaw','hp','memory','attack','stagger','walk'].every(k=>Number.isFinite(v[k]))||v.hp<0||v.hp>max||(v.hp===0)!==(v.mode==='dead')||blocked({...s,beyond:null},v.x,v.z,.23)||!Number.isInteger(v.waypoint)||v.waypoint<0||v.waypoint>=def.route.length||v.attack<0||v.attack>2||v.stagger<0||v.stagger>1||v.walk<0||v.memory< -1||v.memory>5|| (v.goal!==null&&(!v.goal||!Number.isFinite(v.goal.x)||!Number.isFinite(v.goal.z)||v.goal.x<0||v.goal.z<0||v.goal.x>=MAP[0].length*CELL||v.goal.z>=MAP.length*CELL)))return null;for(const k of ['x','z','yaw','hp','memory','attack','stagger','walk','mode','waypoint'])e[k]=v[k];e.goal=v.goal?{x:v.goal.x,z:v.goal.z}:null;if(v.windup!==undefined&&(!Number.isFinite(v.windup)||v.windup<0||v.windup>1.5))return null;e.windup=v.windup||0;if(v.slow!==undefined&&(!Number.isFinite(v.slow)||v.slow<0||v.slow>4))return null;e.slow=v.slow||0;if(v.attackAim!==undefined&&v.attackAim!==null&&(!Number.isFinite(v.attackAim.x)||!Number.isFinite(v.attackAim.z)||Math.abs(v.attackAim.x)>MAP[0].length*CELL||Math.abs(v.attackAim.z)>MAP.length*CELL))return null;e.attackAim=v.attackAim?{x:v.attackAim.x,z:v.attackAim.z}:null;}s.kills=s.enemies.filter(e=>!e.hp).length;}if(s.campaign?.step>0){const required=['custodian','warden','herald','replica'].slice(0,s.campaign.step-1);if(required.some(id=>!defeated(s,id))||(s.campaign.oxygen&&!defeated(s,'warden')))return null;}if(t.research!=null){const r=t.research;if(typeof r!=='object'||typeof r.power!=='boolean'||typeof r.card!=='boolean'||typeof r.scan!=='boolean'||r.choice!==null||r.power!==(s.stage>=1)||r.card!==r.power||r.scan!==(s.stage>=2)||(r.scan&&!s.read.includes('lab')))return null;s.research={power:r.power,card:r.card,scan:r.scan,choice:null};}else if(researchMode){s.research={power:s.stage>=1,card:s.stage>=1,scan:s.stage>=2,choice:null};if(s.stage>=2&&!s.read.includes('lab'))s.read.push('lab');}if(!restoreOmega(t.omega,s))return null;s.lamp=t.lamp!==false;if(t.abyss!=null&&!restoreAbyss(t.abyss,s))return null;return s;}catch{return null;}}
// Beyond Physics: a second temporal state of an existing station pocket.
const phaseEntry={id:'fracture',kind:'phase',label:'Entrar en fractura temporal',...pos(11,5)};
const phaseExit={id:'return',kind:'phase',label:'Regresar a NÉMESIS',...pos(6,11)};
const phaseEcho={id:'echo',kind:'phase',label:'Estabilizar eco temporal',...pos(8,11)};
const observer={...pos(7,10),id:'observer'};
function phaseWall(s,x,z){return !!s.beyond?.phase&&z===10&&(x===5||x===9||(x===7&&!s.beyond.echo));}
function phaseTargets(s){const b=s.beyond;if(!b||s.stage!==2||b.complete)return [];return b.phase?[phaseExit,...(!b.echo?[phaseEcho]:[])]:[phaseEntry];}
function gravityAt(s){if(!s.beyond||s.stage<1)return {speed:1,pull:0};if(s.beyond.phase)return {speed:.72,pull:0};const d=Math.hypot(s.x-anomaly.x,s.z-anomaly.z);return d<5?{speed:.62+.38*d/5,pull:.9*(1-d/5)}:{speed:1,pull:0};}
function beyondTick(s,dt){if(!s.beyond||s.dead||s.done||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);const b=s.beyond,g=gravityAt(s);if(g.pull>0){const dx=anomaly.x-s.x,dz=anomaly.z-s.z,d=Math.hypot(dx,dz);if(d>.65){const nx=s.x+dx/d*g.pull*dt,nz=s.z+dz/d*g.pull*dt;const free=(x,z)=>!blocked(s,x,z)&&!livingEnemies(s).some(e=>Math.hypot(x-e.x,z-e.z)<.56);if(free(nx,s.z))s.x=nx;if(free(s.x,nz))s.z=nz;}}b.sanity=Math.max(0,Math.min(100,b.sanity+(b.phase?-2.2:g.pull>0?-4.5:3.2)*dt));}
function phaseInteract(s,t){const b=s.beyond;if(!b||s.stage!==2||b.complete||s.dead||s.done||focused(s)?.id!==t.id)return '';if(t.id==='fracture'&&!b.phase){b.phase=true;Object.assign(s,pos(6,11));s.yaw=Math.PI/2;s.pitch=0;return 'FASE TEMPORAL · localiza tu eco. El Observador está aquí.';}if(t.id==='echo'&&b.phase&&!b.echo){b.echo=true;b.sanity=Math.min(100,b.sanity+25);return 'ECO 099 · «No eres el primero». La geometría se ha reconfigurado.';}if(t.id==='return'&&b.phase){const spots=[pos(11,5),pos(12,5),pos(10,5),pos(11,4)];const real={...s,beyond:null};const dest=spots.find(p=>!blocked(real,p.x,p.z)&&!livingEnemies(real).some(e=>Math.hypot(p.x-e.x,p.z-e.z)<.8));if(!dest)return 'Retorno inestable. Inténtalo de nuevo.';b.phase=false;b.complete=b.echo;Object.assign(s,dest);s.yaw=Math.PI;s.pitch=0;return b.complete?'FRACTURA ESTABILIZADA · accede al núcleo.':'RETORNO · el eco sigue pendiente.';}return '';}
function phaseVisuals(s){const b=s.beyond;if(!b)return [];const v=[...phaseTargets(s),...(s.campaign?.step>0?campaignTargets(s):[])].map(t=>({...t,type:t.kind==='campaign'?'terminal':'phase-marker',w:.55}));if(b.phase&&b.echo)v.push({...observer,type:'observer',w:.45});if(!b.phase&&b.sanity<65&&s.stage>=1){const p=pos(9,3);v.push({...p,type:'observer',w:.45});}return [...v,...abyssVisuals(s)];}

// v0.8 campaign: the original seven milestones lead into two additional sealed decks.
for(const [x,z,type] of [[1,14,'cryo'],[13,14,'cryo'],[1,18,'cabinet'],[13,18,'reactor'],[1,24,'cabinet'],[13,24,'reactor'],[1,27,'cargo'],[13,28,'reactor']])props.push({...pos(x,z),type,w:.62,d:.58,h:type==='cargo'?1.2:2.2});
const campaignNodes={
 rescue:{id:'rescue',...pos(3,14),label:'Localizar cápsula de Vega'},
 oxygen:{id:'oxygen',...pos(12,18),label:'Restablecer soporte vital'},
 transfer:{id:'transfer',...pos(7,20),label:'Activar ascensor al horizonte'},
 relay:{id:'relay',...pos(3,23),label:'Desactivar repetidor del Observador'},
 route:{id:'route',...pos(12,26),label:'Elegir protocolo de evacuación'},
 final:{id:'final',...pos(7,28),label:'Autorizar protocolo final'},
 survivor:{id:'survivor',...pos(2,19),label:'Liberar cápsula de un superviviente'}
};
const campaignChapters=['01 · La llamada','02 · El informe 047','03 · Tu propia voz','04 · La fractura','05 · El otro yo','06 · Regreso imposible','07 · El núcleo de señal','08 · Los que aún respiran','09 · El último oxígeno','10 · El repetidor','11 · La elección','12 · El horizonte'];
const campaignEndings={
 rescue:{title:'LOS QUE REGRESAN',body:'La cápsula cruza el límite y la estación se pierde. Vega recuerda tu nombre. En la Tierra, alguien recibe una señal que no debería existir.'},
 sacrifice:{title:'EL ÚLTIMO INGENIERO',body:'Cierras el canal desde dentro. El superviviente escapa mientras NÉMESIS se deshace en silencio. Por primera vez no escuchas tu propia voz.'},
 echo:{title:'EL ECO',body:'Abres el canal. El mensaje se propaga hacia el pasado. La estación volverá a llamar; quizá otro tú pueda romper el ciclo.'},
 silence:{title:'EL SILENCIO',body:'Aíslas el núcleo y destruyes el repetidor. NÉMESIS desaparece del registro de navegación. Nadie puede demostrar que estuviste allí.'}
};
Object.assign(enemyTypes,{
 custodian:{name:'Custodio de contención',hp:150,speed:1.55,sight:10,hearing:12,damage:23,interval:1.8,range:1.5,color:[.54,.34,.19]},
 warden:{name:'Vigilante de oxígeno',hp:130,speed:2.1,sight:8,hearing:15,damage:20,interval:1.5,range:1.4,color:[.21,.48,.43]},
 herald:{name:'Heraldo del horizonte',hp:150,speed:1.8,sight:13,hearing:9,damage:23,interval:1.8,range:1.5,color:[.52,.25,.60]},
 replica:{name:'Réplica de Vega',hp:110,speed:2.8,sight:5,hearing:18,damage:16,interval:1.1,range:1.3,color:[.65,.57,.45]},
 anchor:{name:'Ancla del Observador',hp:180,speed:1.35,sight:13,hearing:16,damage:26,interval:2,range:1.6,color:[.24,.24,.63]}
});
const campaignSpawns=[
 {id:'custodian',type:'custodian',step:1,route:[[3,15],[3,14],[4,13]]},
 {id:'cont-1',type:'void',step:1,route:[[7,14],[7,15],[6,13]]},
 {id:'cont-2',type:'phased',step:1,route:[[11,14],[12,15],[13,13]]},
 {id:'warden',type:'warden',step:2,route:[[12,19],[12,18],[13,17]]},
 {id:'cont-3',type:'symbiont',step:2,route:[[7,19],[8,18],[6,18]]},
 {id:'cont-4',type:'void',step:2,route:[[2,18],[3,17],[4,19]]},
 {id:'herald',type:'herald',step:3,route:[[3,24],[3,23],[4,22]]},
 {id:'hor-1',type:'phased',step:3,route:[[7,24],[7,23],[6,22]]},
 {id:'hor-2',type:'void',step:3,route:[[12,24],[11,23],[13,22]]},
 {id:'replica',type:'replica',step:4,route:[[12,27],[12,26],[13,26]]},
 {id:'hor-3',type:'symbiont',step:4,route:[[7,27],[8,26],[6,26]]},
 {id:'hor-4',type:'phased',step:4,route:[[2,27],[3,26],[4,28]]},
 {id:'anchor',type:'anchor',step:5,route:[[7,27],[7,28],[8,28]]},
 {id:'hor-5',type:'void',step:5,route:[[11,28],[12,28],[13,27]]}
];
function spawnDef(id){return enemySpawns.find(e=>e.id===id)||campaignSpawns.find(e=>e.id===id);}
function enemyActive(s,e){const d=spawnDef(e.id);const step=s.campaign?.step||0;return d?.step?step>=d.step&&((step<=2)===(d.step<=2)):step===0&&s.stage>=d.stage;}
// Checkpoint supplies are finite and optional; no automatic ammo replenishment.
for(const [id,x,z] of [['containment',2,13],['support',11,17],['horizon',2,22],['relay',11,26],['final',6,28]])supplies.push({id:'campaign-'+id,...pos(x,z),label:'Recoger reserva '+id,items:{pistol:true,cutter:true,ammo:32,cells:12,medkits:2,oxygenPacks:2}});
logs.push({id:'vega-survivor',...pos(2,15),title:'118 · Vega: cámara de contención',text:'El ascensor solo responde cuando el soporte vital está estable. Hay una segunda cápsula en el extremo sur. Nadie debería quedarse.'},{id:'horizon-rule',...pos(2,23),title:'202 · Protocolo del horizonte',text:'La transmisión repite el ciclo. El aislamiento requiere cerrar el canal. Una cápsula liberada permite sacar a alguien de NÉMESIS.'});
function chapterNumber(s){if(!s.stage)return 1;if(s.stage===1)return s.read.includes('lab')?3:2;if(!s.beyond?.complete)return !s.beyond?.phase?4:s.beyond.echo?6:5;return 7+(s.campaign?.step||0);}
function campaignTargets(s){const c=s.campaign;if(!c||!c.step)return [];const n=campaignNodes;const primary=[null,n.rescue,c.oxygen?n.transfer:n.oxygen,n.relay,n.route,n.final][c.step];const result=[primary];if(c.step===2&&!c.oxygen)result.push(n.transfer);if(c.step<=2&&!c.rescued)result.push(n.survivor);return result.filter(Boolean).map(t=>({...t,kind:'campaign'}));}
function campaignGoal(s){if(s.campaign.step===2&&s.campaign.oxygen)return 'Soporte vital restaurado. Activa el ascensor hacia Horizonte.';return [null,'Contención: neutraliza al Custodio y localiza la cápsula de Vega.','Neutraliza al Vigilante, restablece el soporte vital y activa el ascensor.','Horizonte: neutraliza al Heraldo y desactiva el repetidor.','Neutraliza a la Réplica y elige el protocolo de evacuación.','Neutraliza al Ancla y confirma el protocolo final.'][s.campaign.step];}
function campaignBoss(s){const id=[null,'custodian','warden','herald','replica','anchor'][s.campaign?.step||0];return id?s.enemies.find(e=>e.id===id&&e.hp>0):null;}
function defeated(s,id){return s.enemies.some(e=>e.id===id&&e.hp===0);}
function startCampaignWing(s,t){if(s.campaign.step||focused(s)?.id!==t.id)return '';s.campaign.step=1;Object.assign(s,pos(2,13));s.yaw=Math.PI/2;s.pitch=0;return 'CAPÍTULO 08 · acceso a contención. Encuentra a Vega.';}
function campaignInteract(s,t){const c=s.campaign;if(!c||focused(s)?.id!==t.id||!campaignTargets(s).some(n=>n.id===t.id))return '';if(t.id==='survivor'){c.rescued=true;return 'CÁPSULA LIBERADA · un superviviente podrá escapar.';}if(t.id==='rescue'&&c.step===1){if(!defeated(s,'custodian'))return 'CUSTODIO ACTIVO · neutraliza la amenaza.';c.step=2;return 'VEGA LOCALIZADA · restaura el soporte vital.';}if(t.id==='oxygen'&&c.step===2){if(!defeated(s,'warden'))return 'VIGILANTE ACTIVO · neutraliza la amenaza.';c.oxygen=true;return 'SOPORTE VITAL RESTAURADO · dirígete al ascensor.';}if(t.id==='transfer'&&c.step===2){if(!c.oxygen)return 'ASCENSOR BLOQUEADO · restaura el soporte vital.';c.step=3;Object.assign(s,pos(2,22));s.yaw=Math.PI/2;s.pitch=0;return 'CAPÍTULO 10 · acceso al horizonte.';}if(t.id==='relay'&&c.step===3){if(!defeated(s,'herald'))return 'HERALDO ACTIVO · neutraliza la amenaza.';c.step=4;return 'REPETIDOR DESACTIVADO · elige el protocolo.';}return 'Abre el terminal para elegir el protocolo.';}
function resolveCampaign(s,kind,value){const c=s.campaign;if(kind==='route'&&c.step===4&&['rescue','contain'].includes(value)){if(!defeated(s,'replica'))return {ok:false,text:'RÉPLICA ACTIVA · neutraliza la amenaza.'};c.route=value;c.step=5;return {ok:true,text:'PROTOCOLO REGISTRADO · alcanza el núcleo final.'};}if(kind==='final'&&c.step===5&&['transmit','isolate'].includes(value)){if(!defeated(s,'anchor'))return {ok:false,text:'ANCLA ACTIVA · neutraliza la amenaza.'};c.ending=value==='transmit'?(c.route==='rescue'&&c.rescued?'rescue':'echo'):(c.route==='rescue'&&c.rescued?'sacrifice':'silence');s.done=true;s.stage=3;return {ok:true,text:'PROTOCOLO COMPLETADO'};}return {ok:false,text:'Protocolo no válido.'};}


/* RC1: deterministic, testable navigation and difficulty; no external dependencies. */
const DIFFICULTY=Object.freeze({
 story:Object.freeze({damage:.65,oxygen:.65}),
 normal:Object.freeze({damage:1,oxygen:1}),
 nightmare:Object.freeze({damage:1.35,oxygen:1.35})
});
function difficultyProfile(s){return Object.hasOwn(DIFFICULTY,s.difficulty)?DIFFICULTY[s.difficulty]:DIFFICULTY.normal;}
const ELITE_ATTACKS=Object.freeze({
 custodian:{name:'GOLPE DE CONTENCIÓN',windup:1.05,range:2.15,damage:26,speed:1.55},
 warden:{name:'DRENAJE DE OXÍGENO',windup:.8,range:2.45,damage:16,speed:2.1},
 herald:{name:'PULSO DEL HORIZONTE',windup:1.1,range:4.2,damage:20,speed:1.65},
 replica:{name:'EMBESTIDA DE VEGA',windup:.48,range:1.75,damage:17,speed:2.8},
 anchor:{name:'ONDA DE RUPTURA',windup:1.2,range:3.1,damage:28,speed:1.35}
});
function eliteProfile(e){
 const t=enemyTypes[e.type],a=ELITE_ATTACKS[e.type];if(!a)return t;
 const phase=e.hp<=t.hp*.5?2:1;
 return {...t,...a,special:true,phase,range:a.range*(phase===2?1.12:1),speed:a.speed*(phase===2?1.25:1),damage:a.damage*(phase===2?1.2:1),interval:Math.min(2,t.interval*(phase===2?.75:1)),windup:a.windup*(phase===2?.8:1)};
}
function guideTarget(s){return !s.inventory.pistol&&!s.campaign?.step&&!s.beyond?.phase?supplies.find(o=>o.id==='rescue-cache'):objectiveTarget(s);}
function planRoute(s,target=guideTarget(s)){
 const start={x:s.x,z:s.z};if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.z))return {points:[],reachable:false,distance:0,door:null,target};
 const deck=s.z>=66?2:s.z>=39?1:0,lower=[0,39,66][deck],upper=[39,66,MAP.length*CELL][deck];
 if(target.z<lower||target.z>=upper)return {points:[],reachable:false,distance:0,door:null,target};
 const open={...s,door:{...s.door}};
 for(const d of doors)if(d.requires<=s.stage&&(!s.research||d.requires<1||s.research.card))open.door[d.id]=1;
 const step=.75,queue=[{...start,ix:0,iz:0,parent:-1}],seen=new Set(['0,0']);let end=-1;
 const isGoal=p=>{const dist=Math.hypot(p.x-target.x,p.z-target.z);return dist<=1.9&&clearSight({...open,x:p.x,z:p.z},{...target,dist});};
 for(let i=0;i<queue.length&&queue.length<10000;i++){const p=queue[i];if(isGoal(p)){end=i;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const ix=p.ix+dx,iz=p.iz+dz,key=ix+','+iz,x=start.x+ix*step,z=start.z+iz*step;
   if(seen.has(key)||x<0||x>=MAP[0].length*CELL||z<lower||z>=upper||blocked(open,x,z,.33)||blocked(open,(p.x+x)/2,(p.z+z)/2,.33))continue;
   seen.add(key);queue.push({x,z,ix,iz,parent:i});
  }
 }
 if(end<0)return {points:[],reachable:false,distance:0,door:null,target};
 const route=[];for(let i=end;i>=0;i=queue[i].parent)route.push({x:queue[i].x,z:queue[i].z});route.reverse();
 let distance=0,door=null,points=route;
 for(let i=1;i<route.length;i++){distance+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);
  if(!door){const p=route[i],q=route[i-1];const near=(x,z,d)=>Math.hypot(x-Math.max(d.x*CELL,Math.min(x,(d.x+1)*CELL)),z-Math.max(d.z*CELL,Math.min(z,(d.z+1)*CELL)))<.34;const d=doors.find(d=>s.door[d.id]<.92&&(near(p.x,p.z,d)||near((p.x+q.x)/2,(p.z+q.z)/2,d)));if(d){door={...d,...pos(d.x,d.z)};points=route.slice(0,i);}}
 }
 return {points,reachable:true,distance:distance+Math.hypot(route.at(-1).x-target.x,route.at(-1).z-target.z),door,target};
}
const CHECKPOINT_KEY='event-horizon-404-checkpoint-v1';
function checkpointSafe(s){return !s.dead&&!s.done&&s.health>=25&&s.oxygen>=25&&!hazardAt(s)&&!s.beyond?.phase&&!livingEnemies(s).some(e=>e.mode==='chase'||Math.hypot(e.x-s.x,e.z-s.z)<4);}


/* RC3 optional investigations: independent of the twelve mandatory milestones. */
const ABYSS_CASES=[
 {id:'blackbox',title:'La caja negra',deck:0,minStage:1,clue:{...pos(3,3),title:'Registro A-17 · La caja negra',text:'El canal de emergencia invierte el orden de las señales. Recepción: 4, 1, 3. Introduce los dígitos en orden inverso.'},console:{...pos(6,5),label:'Descifrar caja negra'},code:'314',reward:{ammo:12,medkits:1},epilogue:'La caja negra conserva una prueba de que la llamada precedió a la desaparición.'},
 {id:'medical',title:'Los nombres de los ausentes',deck:1,minStep:1,clue:{...pos(4,17),title:'Registro M-08 · Triage',text:'Tres pacientes siguen vivos en las fichas: 5, 2 y 6. El terminal pide sus identificadores en ese orden.'},console:{...pos(10,19),label:'Recuperar archivo médico'},code:'526',reward:{medkits:2,oxygenPacks:2},epilogue:'Los nombres recuperados impiden que toda la tripulación desaparezca del registro histórico.'},
 {id:'mirror',title:'El mensaje que nunca enviamos',deck:2,minStep:3,clue:{...pos(4,26),title:'Registro H-12 · Paradoja',text:'El repetidor muestra 7-0-2. La copia del mañana siempre se lee de derecha a izquierda.'},console:{...pos(10,28),label:'Abrir archivo del espejo'},code:'207',reward:{cells:12,ammo:8},epilogue:'El mensaje del espejo revela que otras versiones del ingeniero intentaron cerrar el horizonte.'}
];
const ABYSS_EVENTS=[
 {id:'knock',deck:0,minStage:1,...pos(5,5),text:'INTERFERENCIA · Tres golpes desde el interior del casco. «No abras la puerta».'},
 {id:'ghost',deck:0,minStage:2,...pos(11,3),text:'ECO · La voz de Vega pronuncia tu nombre antes de que hables.'},
 {id:'triage',deck:1,minStep:1,...pos(6,16),text:'RADIO · «Hay seis pacientes. Hay siete sombras».'},
 {id:'clock',deck:1,minStep:2,...pos(10,17),text:'ANOMALÍA · El reloj del traje retrocede. Una figura se materializa.'},
 {id:'mirror',deck:2,minStep:3,...pos(7,23),text:'ECO · «No es la primera vez que llegas hasta aquí».'},
 {id:'last',deck:2,minStep:4,...pos(10,26),text:'RADIO · Tu propia voz: «No confíes en la versión que salga de aquí».'}
];
function abyssState(){return {clues:[],solved:[],seen:[],scanUntil:0,scanReady:0,eventUntil:0,eventId:null};}
function deckOf(s){return s.z>=66?2:s.z>=39?1:0;}
function abyssAvailable(s,d){return !!s.abyss&&!!s.campaign&&!s.beyond?.phase&&deckOf(s)===d.deck&&s.stage>=(d.minStage||0)&&(s.campaign.step||0)>=(d.minStep||0);}
function abyssTargets(s){if(!s.abyss||s.dead||s.done)return [];return ABYSS_CASES.filter(d=>abyssAvailable(s,d)&&!s.abyss.solved.includes(d.id)).flatMap(d=>[...(!s.abyss.clues.includes(d.id)?[{...d.clue,id:'clue-'+d.id,kind:'abyss-clue',label:'Recuperar pista · '+d.title}]:[]),{...d.console,id:'case-'+d.id,kind:'abyss-case'}]);}
function abyssCase(s,t){return t?.kind==='abyss-case'?ABYSS_CASES.find(d=>t.id==='case-'+d.id&&abyssAvailable(s,d)&&!s.abyss.solved.includes(d.id)):null;}
function abyssRead(s,t){if(s.dead||s.done||focused(s)?.id!==t?.id)return '';const d=ABYSS_CASES.find(d=>t.id==='clue-'+d.id&&abyssAvailable(s,d));if(!d||s.abyss.clues.includes(d.id))return '';s.abyss.clues.push(d.id);return d.clue.title+' · '+d.clue.text;}
function abyssResolve(s,kind,value){const d=abyssCase(s,focused(s));if(s.dead||s.done||!d||kind!=='abyss-'+d.id)return {ok:false,text:'Archivo fuera de alcance.'};if(!s.abyss.clues.includes(d.id))return {ok:false,text:'Falta la pista. Busca el registro violeta en esta cubierta.'};if(value!==d.code)return {ok:false,text:'Clave incorrecta. Consulta la pista en el diario.'};s.abyss.solved.push(d.id);for(const [k,n] of Object.entries(d.reward))s.inventory[k]=Math.min(1000,s.inventory[k]+n);return {ok:true,text:'ARCHIVO RECUPERADO · '+d.title+' · suministros transferidos'};}
function scannerPulse(s){if(!s.abyss||s.dead||s.done)return '';if(s.time<s.abyss.scanReady)return 'ESCÁNER · recargando';s.abyss.scanUntil=s.time+6;s.abyss.scanReady=s.time+22;emitNoise(s,9);return 'ESCÁNER · seis segundos de lectura; el pulso genera ruido';}
function scannerContacts(s){if(!s.abyss||s.time>=s.abyss.scanUntil)return [];return livingEnemies(s).filter(e=>Math.hypot(e.x-s.x,e.z-s.z)<=15);}
function abyssTick(s){if(!s.abyss||s.dead||s.done||s.time<s.abyss.eventUntil)return null;const e=ABYSS_EVENTS.find(e=>abyssAvailable(s,e)&&!s.abyss.seen.includes(e.id)&&Math.hypot(e.x-s.x,e.z-s.z)<2.8);if(!e)return null;s.abyss.seen.push(e.id);s.abyss.eventId=e.id;s.abyss.eventUntil=s.time+4;if(s.beyond)s.beyond.sanity=Math.max(0,s.beyond.sanity-8);return e;}
function abyssVisuals(s){const markers=abyssTargets(s).map(t=>({...t,type:'abyss-marker',w:.32}));const e=ABYSS_EVENTS.find(e=>e.id===s.abyss?.eventId);if(e&&s.time<s.abyss.eventUntil&&abyssAvailable(s,e))markers.push({...e,type:'observer',w:.45});return markers;}
function restoreAbyss(t,s){if(t===undefined)return true;if(!t||typeof t!=='object')return false;for(const [k,allowed] of [['clues',ABYSS_CASES],['solved',ABYSS_CASES],['seen',ABYSS_EVENTS]]){if(!Array.isArray(t[k])||new Set(t[k]).size!==t[k].length||!t[k].every(id=>allowed.some(d=>d.id===id)))return false;}if(!t.solved.every(id=>t.clues.includes(id)))return false;for(const id of [...t.clues,...t.solved]){const d=ABYSS_CASES.find(x=>x.id===id);if(!s.campaign||s.stage<(d.minStage||0)||s.campaign.step<(d.minStep||0))return false;}for(const id of t.seen){const d=ABYSS_EVENTS.find(x=>x.id===id);if(!s.campaign||s.stage<(d.minStage||0)||s.campaign.step<(d.minStep||0))return false;}for(const [k,max] of [['scanUntil',6],['scanReady',22],['eventUntil',4]])if(!Number.isFinite(t[k])||t[k]<0||t[k]>s.time+max+.1)return false;if(t.eventId!==null&&!t.seen.includes(t.eventId))return false;s.abyss={clues:[...t.clues],solved:[...t.solved],seen:[...t.seen],scanUntil:t.scanUntil,scanReady:t.scanReady,eventUntil:t.eventUntil,eventId:t.eventId};return true;}
function abyssEpilogue(s){return ABYSS_CASES.filter(d=>s.abyss?.solved.includes(d.id)).map(d=>d.epilogue).join(' ');}


/* RC4: validate before replacing a usable local save. Backup is independent of the checkpoint. */
function readValidatedSave(storage,key){for(const slot of [key,key+'-backup']){try{const raw=storage.getItem(slot),state=restore(raw,true,true,true);if(state)return {state,backup:slot!==key};}catch{}}return null;}
function writeValidatedSave(storage,key,state){const raw=serialize(state);if(!restore(raw,true,true,true))return false;
 try{const previous=storage.getItem(key);if(restore(previous,true,true,true))storage.setItem(key+'-backup',previous);storage.setItem(key,raw);return storage.getItem(key)===raw;}catch{return false;}
}
function visualQuality(value){return value==='low'?.65:value==='high'?1.5:1;}
function visibleDeckObject(s,o,maxDistance=55){return deckOf(s)===deckOf(o)&&Math.hypot(s.x-o.x,s.z-o.z)<=maxDistance;}


/* OMEGA: optional systems are additive; schema 1 and existing save keys remain stable. */
const ENGINEERING = [
 {id:'pressure',deck:1,...pos(8,15),title:'Colector de presión',hint:'Iguala las válvulas: entrada 2 + reserva 1 = salida 3.',solution:'213',reward:{shotgun:true,shells:9},text:'La escopeta estaba sellada bajo la camilla. Su último operador dejó una sola instrucción: no dispares a una sombra.'},
 {id:'frequency',deck:2,...pos(8,23),title:'Radio de onda corta',hint:'El registro pide dos pulsos cortos y uno largo: C · C · L.',solution:'CCL',reward:{gravity:true,charges:6},text:'Vega: «Tu nombre no aparece en la lista de embarque. Lo grabé yo, antes de conocerte».'},
 {id:'powerbank',deck:0,...pos(6,3),title:'Banco de ingeniería',hint:'Alimenta soporte vital y radio; aísla el canal desconocido: ON · ON · OFF.',solution:'110',reward:{pulse:true,pulses:54},text:'La orden de rescate lleva tu firma. El sello de tiempo está cortado; debajo hay otro número de misión.'}
];
// These optional caches complement, but never replace, the original finite supplies.
for(const r of ENGINEERING)supplies.push({id:'repair-'+r.id,x:r.x,z:r.z,label:r.title,items:r.reward,locked:true});
function engineeringTargets(s){return s.omega&&!s.beyond?.phase?ENGINEERING.filter(r=>deckOf(s)===r.deck&&!s.omega.repairs.includes(r.id)).map(r=>({...r,kind:'engineering',label:'Reparar · '+r.title})):[];}
function engineeringPanel(s,t){return 'Interfaz de ingeniería · '+t.title;}
function repairSystem(s,id,value){const r=ENGINEERING.find(r=>r.id===id);if(!r||s.dead||s.done||focused(s)?.id!==id||!engineeringTargets(s).some(t=>t.id===id))return {ok:false,text:'Sistema fuera de alcance.'};if(value!==r.solution)return {ok:false,text:'Configuración inestable. '+r.hint};s.omega.repairs.push(id);collect(s,'repair-'+id);return {ok:true,text:r.text};}

function emergencyStrike(s){if(s.dead||s.done||s.cooldown>0||s.reloadTime>0)return '';if(s.stamina<25)return 'HERRAMIENTA · recupera resistencia';const e=livingEnemies(s).filter(e=>{const dx=e.x-s.x,dz=e.z-s.z,d=Math.hypot(dx,dz);return d<1.7&&(Math.sin(s.yaw)*dx-Math.cos(s.yaw)*dz)/(d||1)>.55&&unobstructed(s,s,e);}).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];if(!e)return 'HERRAMIENTA · amenaza fuera de alcance';s.stamina-=25;s.cooldown=.75;emitNoise(s,6);e.hp=Math.max(0,e.hp-18);e.stagger=.3;e.windup=0;e.mode=e.hp?'chase':'dead';if(!e.hp)s.kills++;return e.hp?'GOLPE DE EMERGENCIA · retrocede para recuperar resistencia':'AMENAZA NEUTRALIZADA';}
function eliteLunge(s,e,aim){const dx=aim.x-e.x,dz=aim.z-e.z,len=Math.hypot(dx,dz);if(len<.01)return;for(let i=0;i<8;i++){const x=e.x+dx/len*.14,z=e.z+dz/len*.14;if(blocked(s,x,z,.24)||Math.hypot(x-s.x,z-s.z)<.7||livingEnemies(s).some(o=>o!==e&&Math.hypot(o.x-x,o.z-z)<.55))break;e.x=x;e.z=z;}}
function eliteCanHit(s,e,t){const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz);if(d>=t.range||!unobstructed(s,e,s))return false;const aim=e.attackAim||s,ax=aim.x-e.x,az=aim.z-e.z,n=Math.hypot(ax,az)||1;
 if(e.type==='anchor')return d>1.05;
 if(e.type==='herald')return Math.abs(dx*az-dz*ax)/n<.65&&(dx*ax+dz*az)>0;
 if(e.type==='custodian')return (dx*ax+dz*az)/(n*(d||1))>.45;
 if(e.type==='replica')return Math.hypot(s.x-aim.x,s.z-aim.z)<1.1;
 return true;
}
function omegaState(){return {revision:1,repairs:[],stasisReady:0,director:{next:40,rest:0,index:0,last:null,until:0},tutorial:[],shots:0,hits:0,mode:'campaign',wave:0,waveReady:0};}
function restoreOmega(o,s){if(o===undefined)return true;if(!o||o.revision!==1||!['campaign','ngplus','survival'].includes(o.mode))return false;
 for(const [k,max] of [['stasisReady',s.time+24.1],['shots',1e7],['hits',1e7],['wave',10000],['waveReady',s.time+8.1]])if(!Number.isFinite(o[k])||o[k]<0||o[k]>max)return false;
 if(o.hits>o.shots||!Array.isArray(o.repairs)||new Set(o.repairs).size!==o.repairs.length||!o.repairs.every(id=>ENGINEERING.some(r=>r.id===id))||!Array.isArray(o.tutorial)||new Set(o.tutorial).size!==o.tutorial.length||!o.tutorial.every(id=>TUTORIAL.some(t=>t.id===id)))return false;
 for(const r of ENGINEERING)if(o.repairs.includes(r.id)!==s.collected.includes('repair-'+r.id))return false;
 const d=o.director;if(!d||!['next','rest','index','until'].every(k=>Number.isFinite(d[k])&&d[k]>=0)||d.next>s.time+120||d.rest>s.time+60||d.until>s.time+6||!Number.isInteger(d.index)||![null,...DIRECTOR_EVENTS.map(e=>e.id)].includes(d.last))return false;
 s.omega={...o,repairs:[...o.repairs],tutorial:[...o.tutorial],director:{...d}};return true;
}
function stasisPulse(s){if(!s.omega||s.dead||s.done||s.time<s.omega.stasisReady)return 'ESTASIS · recargando';const targets=livingEnemies(s).filter(e=>Math.hypot(e.x-s.x,e.z-s.z)<7&&unobstructed(s,s,e));if(!targets.length)return 'ESTASIS · sin contacto visible a menos de 7 m';for(const e of targets){e.slow=4;e.windup=0;}s.omega.stasisReady=s.time+24;emitNoise(s,8);return 'ESTASIS · amenazas ralentizadas durante 4 s';}
const DIRECTOR_EVENTS=[
 {id:'footsteps',text:'[Pasos a tu espalda. Se detienen cuando escuchas.]',cue:'foot'},
 {id:'blackout',text:'[La luz de emergencia pierde intensidad. El traje sigue operativo.]',cue:'door'},
 {id:'radio',text:'VEGA: «Si oyes mi voz dos veces, espera a la tercera».',cue:'radio'},
 {id:'hull',text:'[Tres golpes recorren el casco, de dentro hacia fuera.]',cue:'door'},
 {id:'observer',text:'[Una silueta queda impresa en el cristal. Ya no está.]',cue:'phase'},
 {id:'clock',text:'TRAJE: desfase de seis segundos. Registro de origen: desconocido.',cue:'radio'}
];
function directorTick(s){if(!s.omega||s.dead||s.done)return null;const d=s.omega.director,near=livingEnemies(s).some(e=>e.mode==='chase'||Math.hypot(e.x-s.x,e.z-s.z)<6);
 if(near||s.health<35||s.oxygen<30||s.beyond?.phase||s.beyond?.sanity<30){d.rest=s.time+30;return null;}
 if(s.time<d.next||s.time<d.rest||s.time<s.abyss?.eventUntil)return null;
 const ammo=Object.keys(weapons).reduce((n,k)=>n+(s.loaded[k]||0)+(s.inventory[weapons[k].reserve]||0),0),i=(d.index+deckOf(s)+(s.abyss?.seen.length||0))%DIRECTOR_EVENTS.length,e=DIRECTOR_EVENTS[i];
 d.index++;d.last=e.id;d.until=s.time+5;d.next=s.time+(ammo<8?90:55)+(s.beyond?.sanity<60?15:0)+(d.index%3)*7;return e;
}
const TUTORIAL=[
 {id:'move',text:'WASD / stick izquierdo: camina hasta la caja de rescate. Ratón o flechas: mira.'},
 {id:'gear',text:'Gira hacia la caja verde y pulsa E / A para recoger tu equipo.'},
 {id:'fire',text:'Apunta a una placa naranja. Clic / Espacio / RT dispara; R / RB recarga.'},
 {id:'scan',text:'Q / LT activa el escáner. Los contactos rojos aparecen en el mapa.'},
 {id:'stealth',text:'Mantén Ctrl / R3 para caminar en silencio. F / X apaga la linterna.'},
 {id:'save',text:'K guarda tu partida. En pausa también puedes guardar y recuperar el respaldo.'}
];
function tutorialObserve(s,action){if(!s.omega||!TUTORIAL.some(t=>t.id===action)||s.omega.tutorial.includes(action))return;s.omega.tutorial.push(action);}
function tutorialHint(s){return TUTORIAL.find(t=>!s.omega.tutorial.includes(t.id))?.text|| (hazardAt(s)?'Atmósfera tóxica: O / cruceta abajo recarga oxígeno.':'Z / B: estasis · 1–5 / LB: armas · J / View: diario · K: guardar');}
function cachedNav(s,e,target,dt){e.pathWait=Math.max(0,(e.pathWait||0)-dt);const key=Math.floor(target.x/CELL)+','+Math.floor(target.z/CELL);if(!e.pathWait||e.pathKey!==key||!e.pathNext||Math.hypot(e.x-e.pathNext.x,e.z-e.pathNext.z)<.25){e.pathNext=navStep(s,e,target);e.pathKey=key;e.pathWait=.4;}return e.pathNext;}
function nextWeapon(s){const owned=Object.keys(weapons).filter(k=>s.inventory[k]);return owned[(owned.indexOf(s.weapon)+1)%owned.length]||'pistol';}

function newReplay(mode){if(!['ngplus','survival'].includes(mode))return null;const s=newState(true,true,true);s.omega.mode=mode;s.difficulty='nightmare';for(const k of Object.keys(weapons)){s.inventory[k]=true;s.loaded[k]=weapons[k].capacity;s.inventory[weapons[k].reserve]=weapons[k].capacity*3;}s.weapon='pistol';if(mode==='survival'){s.stage=2;s.research={power:true,card:true,scan:true,choice:null};s.read=['lab'];s.beyond={sanity:100,phase:false,echo:true,complete:true};s.campaign.step=1;Object.assign(s,pos(7,19));s.omega.wave=1;s.omega.director.next=100;}return s;}
function survivalWave(s){if(s.dead||s.done||s.omega?.mode!=='survival'||livingEnemies(s).length)return null;const o=s.omega;if(!o.waveReady){o.waveReady=s.time+8;return {rest:true,text:'CUBIERTA DESPEJADA · ocho segundos para reagruparte'};}if(s.time<o.waveReady)return null;
 const candidates=s.enemies.filter(e=>['custodian','cont-1','cont-2'].includes(e.id)).map(e=>({e,p:pos(...spawnDef(e.id).route[0])})).filter(({p})=>Math.hypot(p.x-s.x,p.z-s.z)>8&&!unobstructed(s,s,p));if(!candidates.length)return {blocked:true,text:'COMPUERTAS BAJO PRESIÓN · aléjate del acceso norte para iniciar la siguiente oleada'};
 o.waveReady=0;o.wave++;for(const {e,p} of candidates)Object.assign(e,p,{hp:enemyTypes[e.type].hp,mode:'patrol',memory:0,attack:1,windup:0,slow:0,goal:null});for(const k of Object.keys(weapons))s.inventory[weapons[k].reserve]=Math.min(1000,s.inventory[weapons[k].reserve]+weapons[k].capacity*2);s.health=Math.min(100,s.health+25);return {wave:o.wave,text:'OLEADA '+o.wave+' · suministros recuperados'};
}

logs.push({id:'morgue-note',...pos(1,5),title:'073 · El turno que falta',text:'Turno de morgue, 04:10. La bolsa número nueve contiene mi identificación. Pedí a Vega que no la abriera hasta que terminara mi guardia.'});
supplies.push({id:'observatory-secret',...pos(13,5),label:'Recuperar reserva del observatorio',items:{pulses:18,medkits:1}});
const CHAPTER_RADIO=[
 'CONTROL: NÉMESIS-09 no figura en las cartas. El identificador de tu traje sí aparece en su lista de desaparecidos.',
 'VEGA: He conservado la luz del laboratorio. No mires las cápsulas al pasar.',
 'REGISTRO: El ingeniero autorizó el experimento. La fotografía tiene tu cara, cuarenta y siete años más vieja.',
 'VEGA: El umbral no conduce a otro lugar. Conduce a una decisión que aún no has tomado.',
 'ECO: Revisé cada cable. La avería estaba en la llamada. Cada rescate abre otra puerta.',
 'VEGA: Volviste. El otro no lo hizo. No me preguntes cómo los distingo.',
 'CONTROL: Tenemos tu señal desde el interior del núcleo. También desde tu nave vacía.',
 'VEGA: Dejé las cápsulas conectadas al circuito de contención. El Custodio no sabe que siguen vivos.',
 'VEGA: El Vigilante está vaciando los depósitos. El aire que respiras tiene memoria.',
 'REPETIDOR: No hay destinatario. La transmisión está enseñando al horizonte a pronunciar nuestros nombres.',
 'RÉPLICA: Te he esperado toda mi vida. Tú solo me has esperado unos minutos.',
 'VEGA: No sé qué saldrá contigo. Pero sé quién se queda si cierras el canal.'
];

if(typeof module!=='undefined')module.exports={emergencyStrike,newReplay,survivalWave,eliteCanHit,eliteLunge,ENGINEERING,engineeringTargets,repairSystem,stasisPulse,directorTick,DIRECTOR_EVENTS,TUTORIAL,tutorialHint,tutorialObserve,nextWeapon,CHAPTER_RADIO,readValidatedSave,writeValidatedSave,visualQuality,visibleDeckObject,ABYSS_CASES,ABYSS_EVENTS,abyssTargets,abyssResolve,abyssTick,abyssVisuals,abyssEpilogue,scannerPulse,scannerContacts,DIFFICULTY,difficultyProfile,ELITE_ATTACKS,eliteProfile,guideTarget,planRoute,CHECKPOINT_KEY,checkpointSafe,MAP,CELL,HEIGHT,doors,terminals,logs,anomaly,spawn,newState,cell,blocked,move,focused,interact,objectives,pos,props,sectorAt,advanceDoors,weapons,supplies,training,collect,equip,reload,damage,useResource,hazardAt,survivalTick,fire,serialize,restore,SAVE_KEY,enemyTypes,enemySpawns,livingEnemies,shownEnemies,enemyTick,enemyThreat,emitNoise,unobstructed,navStep,researchPanel,resolveResearch,objectiveTarget,objectiveText,journalEntries,endingFor,phaseEntry,phaseExit,phaseEcho,phaseWall,phaseTargets,phaseInteract,gravityAt,beyondTick,phaseVisuals,campaignNodes,campaignChapters,campaignSpawns,campaignTargets,chapterNumber,campaignEndings,campaignBoss};
