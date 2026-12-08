const {test}=require('node:test'),a=require('node:assert/strict'),w=require('../src/world');
const {newState,pos,enemyTick,enemyTypes,enemySpawns,livingEnemies,enemyThreat,emitNoise,navStep,blocked,fire,collect,serialize,restore,unobstructed,survivalTick}=w;
function steps(s,n,options={}){for(let i=0;i<n;i++)enemyTick(s,.05,options);}
function one(s){return s.enemies[0];}
function setup(){let s=newState();Object.assign(s,pos(7,7));Object.assign(one(s),pos(6,7));return s;}
test('all patrol waypoints are free and enemy ids distinct',()=>{let s=newState();a.equal(new Set(s.enemies.map(e=>e.id)).size,4);for(const d of enemySpawns)for(const p of d.route){let q=pos(...p);a.equal(blocked(s,q.x,q.z,.24),false);}});
test('encounters activate according to mission progression',()=>{let s=newState();a.equal(livingEnemies(s).length,1);s.stage=1;a.equal(livingEnemies(s).length,3);s.stage=2;a.equal(livingEnemies(s).length,4);});
test('closed doors prevent detection and navigation',()=>{let s=newState(),e=one(s);Object.assign(e,pos(6,7));Object.assign(s,pos(4,5));a.equal(unobstructed(s,e,s),false);a.equal(navStep(s,e,s),null);steps(s,20);a.equal(e.mode,'patrol');});
test('navigation can cross an opened service door',()=>{let s=newState();s.door.service=1;s.doorTarget.service=true;let next=navStep(s,pos(6,7),pos(4,5));a.deepEqual(next,pos(5,7));});
test('visible player triggers chase and enemy closes distance',()=>{let s=setup(),e=one(s);let before=Math.hypot(s.x-e.x,s.z-e.z);steps(s,10);a.equal(e.mode,'chase');a.equal(enemyThreat(s),'PERSECUCIÓN');a.ok(Math.hypot(s.x-e.x,s.z-e.z)<before);});
test('quiet movement in darkness reduces detection range',()=>{let s=newState();Object.assign(s,pos(8,7));Object.assign(one(s),pos(5,7));s.lamp=false;steps(s,1,{moving:true,stealth:true});a.equal(one(s).mode,'patrol');a.equal(s.noise.radius,1.8);});
test('sprinting or shot noise attracts blind enemy outside sight range',()=>{let s=newState();s.stage=1;Object.assign(s,pos(11,3));let e=s.enemies[2];Object.assign(e,pos(9,3));s.lamp=false;emitNoise(s,18);steps(s,1);a.equal(e.mode,'investigate');});
test('attack causes bounded damage and respects cooldown',()=>{let s=setup();s.x=one(s).x+1;steps(s,1);a.equal(s.health,100-enemyTypes.phased.damage);steps(s,10);a.equal(s.health,86);});
test('enemy attacks can kill the player',()=>{let s=setup();s.x=one(s).x+1;s.health=5;steps(s,1);a.equal(s.dead,true);});
test('two pistol hits neutralize phased creature, corpse no longer attacks',()=>{let s=setup();s.yaw=-Math.PI/2;s.destroyed=['target-b'];collect(s,'rescue-cache');a.match(fire(s).text,/IMPACTO/);for(let i=0;i<7;i++)survivalTick(s,.05);a.match(fire(s).text,/NEUTRALIZADA/);a.equal(s.kills,1);a.equal(livingEnemies(s).length,0);steps(s,100);a.equal(s.health,100);});
test('enemy state persists, invalid hp is rejected',()=>{let s=setup();let e=one(s);e.hp=0;e.mode='dead';s.kills=1;let r=restore(serialize(s));a.equal(r.kills,1);a.equal(r.enemies[0].mode,'dead');e.hp=999;a.equal(restore(serialize(s)),null);});
test('old v0.4 save migrates with fresh enemies',()=>{let s=newState();delete s.enemies;delete s.kills;let r=restore(serialize(s));a.equal(r.enemies.length,4);a.equal(r.kills,0);});
test('long simulation does not put enemies inside walls',()=>{let s=newState();s.stage=2;for(let i=0;i<1500;i++){enemyTick(s,.05);for(const e of livingEnemies(s))a.equal(blocked(s,e.x,e.z,.24),false);}});
test('lost contact decays to patrol',()=>{let s=setup();steps(s,1);a.equal(one(s).mode,'chase');Object.assign(s,pos(3,10));steps(s,110);a.equal(one(s).mode,'patrol');});
test('hostile behind closed bulkhead cannot be damaged',()=>{let s=newState();Object.assign(s,pos(4,5),{yaw:Math.PI});Object.assign(one(s),pos(4,7));collect(s,'rescue-cache');const hp=one(s).hp;fire(s);a.equal(one(s).hp,hp);});
test('player movement cannot push through a live enemy',()=>{let s=setup();s.yaw=-Math.PI/2;for(let i=0;i<100;i++)w.move(s,1,0,.05);a.ok(Math.hypot(s.x-one(s).x,s.z-one(s).z)>=.56);});
