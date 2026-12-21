/* Frame-time probe: measures real render cost (renderer.render included) at several world locations. */
var report={area:'perf',samples:[]};
function foot(x,z,y){P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=y===undefined?Math.max(terrainH(x,z),platformY(x,z,terrainH(x,z)+1)):y;P.swim=false;player.group.position.set(P.x,P.y,P.z);keys={};}
function measure(label,x,z,n){
  n=n||60;foot(x,z);
  for(var i=0;i<10;i++)frame(); // warm up / let LOD-ish things settle
  var times=[];
  for(var i=0;i<n;i++){var t0=performance.now();frame();times.push(performance.now()-t0);}
  times.sort(function(a,b){return a-b;});
  var sum=0;for(var i=0;i<times.length;i++)sum+=times[i];
  var info=renderer.info;
  report.samples.push({label:label,avg:+(sum/times.length).toFixed(2),p95:+times[Math.floor(times.length*.95)].toFixed(2),max:+times[times.length-1].toFixed(2),fps:+(1000/(sum/times.length)).toFixed(1),
    calls:info.render.calls,triangles:info.render.triangles,geometries:info.memory.geometries,textures:info.memory.textures,programs:(info.programs||[]).length});
}
measure('Home base (spawn)',4,4);
measure('Near house/motor pool',-96,118);
measure('Harbor / Bramble village',80,151);
measure('Armory Island',window.ARMORY?window.ARMORY.x:2450,window.ARMORY?window.ARMORY.z:900);
measure('Chop Shop Island',window.CHOPSHOP?window.CHOPSHOP.x:-2650,window.CHOPSHOP?window.CHOPSHOP.z:1650);
measure('Alliance Isle',1400,-700);
measure('Pebble Cove Navy (subs/carriers)',-340,480);
measure('Boss Island',window.BOSS?window.BOSS.x:100,window.BOSS?window.BOSS.z:2250);
measure('Killer Islands',window.KILLER.x,window.KILLER.z);measure('Dungeon Islands',window.DUNGEON.x,window.DUNGEON.z);measure('Jungle Islands',window.JUNGLE.x,window.JUNGLE.z);measure('Mammoth City',window.MAMMOTH_CITY.x,window.MAMMOTH_CITY.z);measure('Ginormous motor pool',window.MOTOR_POOL.x,window.MOTOR_POOL.z);
measure('Verdant Isle',-800,1450);
measure('Open ocean (far, nothing nearby)',2000,-2000);
measure('Chop Shop Island (revisit)',window.CHOPSHOP?window.CHOPSHOP.x:-2650,window.CHOPSHOP?window.CHOPSHOP.z:1650);
measure('Pebble Cove Navy (revisit)',-340,480);
measure('Boss Island (revisit)',window.BOSS?window.BOSS.x:100,window.BOSS?window.BOSS.z:2250);
measure('Home base (revisit)',4,4);
document.documentElement.setAttribute('data-perf',encodeURIComponent(JSON.stringify(report)));
