/* The campaign: island missions and Oogalopolis levels alternate. Each island mission earns a thing that the next level needs; each level's
   prize opens the next island mission; vehicles unlock one at a time as you go. Free roam switches every gate off. */
window.createCampaign=function(c,M){
'use strict';
var LV=window.OOGA.LEVELS,free=false,won=false,hintAt={};
var ROUNDS=[
 {island:'zombie',islandName:'Moonmist Island',islandTask:'Make Moonmist safe: free the three dogs and cool every zombie with the water blaster',thing:'blaster',thingName:'the water blaster',gate:null},
 {island:'deathtrap',islandName:'Death Trap Island',islandTask:'Spring the pyramid trap, steal the invisibility cloak in the lava world and escape through its portal',thing:'cloak',thingName:'the invisibility cloak',gate:'deathtrap',gateText:'The pyramid floor rumbles but holds. The Ember Key from Frost Hollow opens the trap.'},
 {island:'planet',islandName:'the Red Planet',islandTask:'Launch to the Red Planet and free at least ten of the twenty dogs',thing:'army',thingName:'a dog army of ten',gate:'planet',gateText:'The rocket needs the Crystal Lens from Shadow Deep to focus its drive.'},
 {island:'verdant',islandName:'Verdant Isle',islandTask:'Gather in the rainforest and craft an Overcharge Cell at the lab workbench',thing:'cell',thingName:'an Overcharge Cell',gate:'workbench',gateText:'The workbench is dead. The Moon Cell from the Mire would power it up.'},
 {island:'godzilla',islandName:'Godzilla’s burrow',islandTask:'Open the burrow, take three kaiju scales (cloaked, or after bombing Godzilla) and craft the Kaiju Plate',thing:'plate',thingName:'the Kaiju Plate',gate:'burrow',gateText:'A boulder seals the burrow. The Kaiju Horn from Cinder Forge would call Godzilla out.'}
];
var LOCKS={plane:1,motorcycle:2,helicopter:2,rover:3,jet:3,fighter:4,battleship:4,sub1:4,sub2:4,sub3:4,carrier1:4,carrier2:4,carrier3:4};
function has(thing){if(free||won)return true;if(thing==='blaster')return !!M.zombie.save().complete;if(thing==='cloak')return !!M.deathtrap.save().escaped;if(thing==='army')return M.planet.freed()>=10;if(thing==='cell')return M.verdant.inv.cell>0;if(thing==='plate')return M.verdant.inv.plate>0;return false;}
function wonLevels(){var n=0;for(var i=0;i<LV.length;i++)if(M.ooga.won(i))n++;return n;}
function gate(id){if(free||won)return true;var r=ROUNDS.find(function(q){return q.gate===id;});if(!r)return true;var k=ROUNDS.indexOf(r);return M.ooga.won(k-1);}
function gateHint(id){var r=ROUNDS.find(function(q){return q.gate===id;});if(!r)return;var now=c.clock();if(now<(hintAt[id]||0))return;hintAt[id]=now+4;c.message('🔒 '+r.gateText,4200);}
function levelOpen(k){if(free||won)return true;if(k>0&&!M.ooga.won(k-1))return false;return has(LV[k].needs);}
function levelHint(k){if(k>0&&!M.ooga.won(k-1))return 'Finish '+LV[k-1].name+' first — its '+LV[k-1].prizeName+' opens the way down.';return LV[k].name+' needs '+LV[k].needsText+'.';}
function nextLevel(){for(var i=0;i<LV.length;i++)if(!M.ooga.won(i))return i;return -1;}
function stageText(){var k=nextLevel();if(k<0)return 'Oogalopolis is free. Everything is open.';var r=ROUNDS[k];if(!has(r.thing))return 'Round '+(k+1)+' · '+r.islandName+': '+r.islandTask+'.';return 'Round '+(k+1)+' · You have '+r.thingName+'. Descend the Oogalopolis Gate to '+LV[k].name+' ('+LV[k].element+').';}
function objective(){if(free)return 'Free roam — every gate is open';return stageText();}
function nextHint(){var k=nextLevel();if(k<0)return '';var r=ROUNDS[k];return 'NEXT: '+r.islandName.toUpperCase()+' — '+r.islandTask.toUpperCase()+'.';}
function applyLocks(){var n=wonLevels();Object.keys(LOCKS).forEach(function(k){var v=c.V[k];if(!v)return;v.locked=!(free||won)&&n<LOCKS[k];v.lockNote='🔒 '+v.name+' unlocks after '+LV[LOCKS[k]-1].name+' (Oogalopolis level '+LOCKS[k]+').';});}
function chainHTML(){var k=nextLevel();return ROUNDS.map(function(r,i){var islandDone=has(r.thing)||M.ooga.won(i),lvDone=M.ooga.won(i),cur=i===k;return '<span style="display:inline-block;margin:2px 6px 2px 0;padding:3px 8px;border-radius:8px;border:1px solid '+(cur?'#ffd27a':'#4a6a66')+';background:'+(cur?'#4a3a1a':'#1b3338')+'">'+(islandDone?'✅':cur?'➡️':'⬜')+' '+r.islandName+' → '+(lvDone?'✅':'⬜')+' '+LV[i].name.charAt(0)+LV[i].name.slice(1).toLowerCase()+'</span>';}).join('');}
function refreshPanel(){var line=document.getElementById('campaign-line'),obj=document.getElementById('campaign-objective'),btn=document.getElementById('campaign-mode');if(!line)return;line.innerHTML=chainHTML();obj.textContent=objective()+(won?' 🌋 You reached the Lava Portal.':'');btn.textContent=free?'Switch to Campaign mode':'Switch to Free roam (open everything)';}
var btn=document.getElementById('campaign-mode');if(btn)btn.addEventListener('click',function(){free=!free;applyLocks();refreshPanel();c.message(free?'Free roam: every island, level and vehicle is open.':'Campaign: islands and levels unlock in turn. '+stageText(),5000);});
function celebrate(){won=true;applyLocks();}
function update(dt){applyLocks();}
c.gate=gate;c.gateHint=gateHint;c.hasPlate=function(){return M.verdant.inv.plate>0;};
var api={has:has,gate:gate,levelOpen:levelOpen,levelHint:levelHint,nextLevel:nextLevel,objective:objective,nextHint:nextHint,celebrate:celebrate,update:update,refreshPanel:refreshPanel,setFree:function(v){free=!!v;applyLocks();},isFree:function(){return free;},hasWon:function(){return won;},rounds:ROUNDS,wonLevels:wonLevels,save:function(){return {free:free,won:won};},restore:function(s){if(!s)return;free=s.free===true;won=s.won===true;applyLocks();}};
c.campaign=api;return api;
};
