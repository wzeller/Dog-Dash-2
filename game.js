/* Gnardog Proving Ground — Dog Dash 2, Direction B (stylized realism) playable sketch.
   Plain script, expects a global THREE (r128). */
(function () {
  'use strict';
  if (!window.THREE) return;

  /* ────────────────────────────────────────────────────────────────
     Direction B palette + world constants
  ──────────────────────────────────────────────────────────────── */
  var PAL = {
    skyTop: 0x0f1f4a, skyMid: 0x27448f, skyHorizon: 0x5a7fd0, skyWarm: 0xf0a86a,
    fog: 0x4b6fc4,
    sun: 0xffc9a0, hemiSky: 0x6f8fe0, hemiGround: 0x4a3070,
    sand: 0xd9c58a, grass: 0x4f9a5a, grassDark: 0x2f6f4a, rock: 0x7a58a6, rockDark: 0x4a3a7a,
    water: 0x2a7fb0, waterDeep: 0x184f80,
    orange: 0xffa64a, teal: 0x4fc3c8, white: 0xe6e8ee
  };
  var TRAVEL_LIMIT = 3800;
  var WORLD = 1000;          // terrain extent
  var SEA = 0;               // water level
  var PAD_Y = 6;             // base plateau height
  var G = 9.8;
  var HOME = {x:-145,y:3.5,z:140};
  var GNARDOG_CAMP = {x:-285,y:5,z:0};
  var GNARDOG_DOCK = {x:-318,y:5,z:0};
  var WILD_ISLAND = {x:330,y:5,z:-250};
  var WILD_DOCK = {x:275,y:3,z:-250};
  var RETURN_BRIDGE={x1:180,x2:310,z:-200,width:9};
  // Buildings at the camp (world axis-aligned). w spans x, d spans z. Terrain is flattened under each.
  var BUILDINGS = [
    { id: 'post',     name: 'Command Post', x: 24,  z: -18, w: 12, d: 9,  h: 4.2, door: { wall: 'w', width: 2.2, height: 2.7 } },
    { id: 'barracks', name: 'Barracks',     x: 28,  z: 16,  w: 14, d: 8,  h: 3.8, door: { wall: 'w', width: 2.2, height: 2.7 } },
    { id: 'hangar',   name: 'Hangar',       x: 28,  z: -46, w: 22, d: 16, h: 7,   door: { wall: 'w', width: 9,   height: 5.4 } }
  ];
  var TOWER = { x: -30, z: -34, deck: 6, height: 5, rampLen: 12, rampW: 2.4 };
  var FLATS = BUILDINGS.map(function (b) { return { x: b.x, z: b.z, w: b.w + 10, d: b.d + 10 }; })
    .concat([{ x: TOWER.x + TOWER.rampLen / 2, z: TOWER.z, w: TOWER.deck + TOWER.rampLen + 4, d: TOWER.deck + 4 }]);

  /* ────────────────────────────────────────────────────────────────
     Noise + terrain
  ──────────────────────────────────────────────────────────────── */
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function noise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    var u = smooth(xf), v = smooth(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct) {
    var s = 0, amp = 1, f = 1, norm = 0;
    for (var i = 0; i < oct; i++) { s += noise(x * f, y * f) * amp; norm += amp; amp *= 0.5; f *= 2.07; }
    return s / norm;
  }
  function smoothstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpAngle(a, b, t) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  // A continuous, gently graded coastal route, shared by terrain and trail art.
  var COAST = { x: 174, z: 108 }, GARDEN = { x: 184, z: 151 };
  var COAST_PATH = [[16, 6, 6], [16, 31, 6], [48, 40, 6], [83, 55, 5.5], [116, 85, 4], [151, 106, 2.8], [174, 108, 2.8]];
  var SECRET_PATH = [[174, 108, 2.8], [161, 125, 3], [164, 144, 3.2], [184, 151, 3.2]];
  var HOME_PATH = [[-12,28,6],[-48,52,6],[-85,85,5],[-128.5,112,3.5],[-128.5,130,3.5]];
  var VILLAGE_PATH = [[16,31,6],[36,65,5.5],[60,105,4.5],[80,138,4]];
  var PACK_PATH = [[0,-10,6],[-62,-30,7],[-125,-31,8],[-188,-18,7],[-244,-3,5],[-285,0,5]];
  var WILD_SEA_PATH = [[175,-145,-4],[205,-175,-4],[228,-207,-4],[250,-238,-4]];
  function pathSample(x, z, path) {
    var best = { d: Infinity, h: 0 };
    for (var i = 1; i < path.length; i++) {
      var a = path[i - 1], b = path[i], dx = b[0] - a[0], dz = b[1] - a[1];
      var t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      var d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (d < best.d) best = { d: d, h: lerp(a[2], b[2], t) };
    }
    return best;
  }

  function terrainH(x, z) {
    if(window.fortressHeight && Math.hypot((x-650)/155,(z-40)/145)<1.18)return window.fortressHeight(x,z);
    if(window.gnardogHomelandHeight && Math.hypot((x+1000)/510,(z+700)/440)<1.18)return window.gnardogHomelandHeight(x,z,fbm);
    if(window.deathTrapHeight && Math.hypot((x+700)/150,(z-800)/150)<1.18)return window.deathTrapHeight(x,z,fbm);
    if(window.colossusHeight && Math.hypot((x-900)/640,(z-1050)/560)<1.18)return window.colossusHeight(x,z,fbm);
    if(window.mammothHeight && (Math.hypot((x+1700)/700,(z-400)/600)<1.18 || (window.megaCityInside && window.megaCityInside(x,z))))return window.mammothHeight(x,z,fbm);
    if(window.arcadeIsleHeight && Math.hypot(x/60,(z+900)/130)<1.18)return window.arcadeIsleHeight(x,z,fbm);
    if(window.colossusCastleHeight && Math.hypot((x+750)/380,(z+2000)/330)<1.18)return window.colossusCastleHeight(x,z,fbm);
    if(window.verdantHeight && Math.hypot((x+800)/350,(z-1450)/330)<1.18)return window.verdantHeight(x,z,fbm);
    // Alliance Isle owns its own ground; around it the archipelago's small islands show through (the hook's sea would otherwise flatten them)
    if(window.armoryHeight && Math.hypot((x-2450)/560,(z-900)/480)<1.18)return window.armoryHeight(x,z,fbm);
    if(window.chopShopHeight && Math.hypot((x+2650)/480,(z-1650)/400)<1.18)return window.chopShopHeight(x,z,fbm);
    if(window.bossHeight && Math.hypot((x-100)/520,(z-2250)/430)<1.18)return window.bossHeight(x,z,fbm);
    if(window.killerHeight && Math.hypot((x+1600)/560,(z-2500)/620)<1.18)return window.killerHeight(x,z,fbm);
    if(window.dungeonHeight && Math.hypot((x-1800)/420,(z-2450)/800)<1.18)return window.dungeonHeight(x,z,fbm);
    if(window.jungleHeight && Math.hypot((x-150)/420,(z-3180)/470)<1.18)return window.jungleHeight(x,z,fbm);
    if(window.allianceHeight && Math.hypot((x-1400)/950,(z+700)/950)<1.18){var ah=window.allianceHeight(x,z,fbm);return Math.hypot(x-1400,z+700)<950*.9?ah:Math.max(ah,baseTerrainH(x,z));}
    return baseTerrainH(x,z);
  }
  function baseTerrainH(x, z) {
    var r = Math.sqrt(x * x + z * z) / (WORLD * 0.5);
    var base = fbm(x * 0.0035 + 40, z * 0.0035 + 40, 5);
    var h = Math.pow(base, 1.35) * 95 - 20;
    h += (fbm(x * 0.02 + 7, z * 0.02 + 7, 3) - 0.5) * 6;
    var mask = 1 - smoothstep(0.5, 0.98, r);
    h = h * mask - 14 * (1 - mask);
    // base plateau + runway strip (runway runs along z)
    var d = Math.sqrt(x * x + z * z);
    var padK = 1 - smoothstep(38, 60, d);
    var rx = Math.abs(x) - 12, rz = Math.max(z - 40, -150 - z);
    var runK = 1 - smoothstep(0, 14, Math.max(rx, rz));
    var flat = Math.max(padK, runK);
    for (var i = 0; i < FLATS.length; i++) {
      var f = FLATS[i], fx = Math.abs(x - f.x) - f.w / 2, fz = Math.abs(z - f.z) - f.d / 2;
      flat = Math.max(flat, 1 - smoothstep(0, 12, Math.max(fx, fz)));
    }
    h = lerp(h, PAD_Y, flat);
    var beach = Math.hypot((x - 178) * 0.85, z - 110);
    h = lerp(h, 2.8, 1 - smoothstep(24, 46, beach));
    // A sheltered inlet connects the beach to the existing ocean.
    var inlet = smoothstep(184, 214, x) * (1 - smoothstep(17, 42, Math.abs(z - 106)));
    h = lerp(h, -4, inlet);
    var garden = Math.hypot(x - GARDEN.x, z - GARDEN.z);
    h = lerp(h, 3.2, 1 - smoothstep(12, 25, garden));
    var route = pathSample(x, z, COAST_PATH), secret = pathSample(x, z, SECRET_PATH);
    h = lerp(h, route.h, 1 - smoothstep(5, 13, route.d));
    h = lerp(h, secret.h, 1 - smoothstep(3, 9, secret.d));
    var yard=Math.max(Math.abs(x-(HOME.x+4.5))-24,Math.abs(z-HOME.z)-23);
    var villageYard=Math.max(Math.abs(x-86)-43,Math.abs(z-164)-37);
    h=lerp(h,4,1-smoothstep(0,12,villageYard));
    var villageRoad=pathSample(x,z,VILLAGE_PATH);h=lerp(h,villageRoad.h,1-smoothstep(3,8,villageRoad.d));
    var villageBay=smoothstep(202,218,z)*(1-smoothstep(44,60,Math.abs(x-86)));h=lerp(h,-5,villageBay);
    if(z>=196&&z<=234)h=lerp(h,Math.min(h,lerp(4.1,1.6,clamp((z-196)/22,0,1))-.3),1-smoothstep(3,6,Math.abs(x-80)));
    h=lerp(h,HOME.y,1-smoothstep(0,12,yard));
    var drive=pathSample(x,z,HOME_PATH);h=lerp(h,drive.h,1-smoothstep(4,11,drive.d));
    var homeBay=smoothstep(HOME.z+24,HOME.z+41,z)*(1-smoothstep(38,64,Math.abs(x-HOME.x)));h=lerp(h,-5,homeBay);
    // Keep the shore below the ramp so its planks form a continuous walking surface.
    if(z>=HOME.z+12&&z<=HOME.z+58){
      var rampTop=lerp(HOME.y+.12,1.6,clamp((z-HOME.z-12)/22,0,1));
      h=lerp(h,Math.min(h,rampTop-.3),1-smoothstep(3,6,Math.abs(x-HOME.x)));
    }
    var packTrail=pathSample(x,z,PACK_PATH);h=lerp(h,packTrail.h,1-smoothstep(6,15,packTrail.d));
    var sanctuary=Math.hypot(x-GNARDOG_CAMP.x,z-GNARDOG_CAMP.z);
    h=lerp(h,GNARDOG_CAMP.y,1-smoothstep(34,55,sanctuary));
    var harbor=smoothstep(318,346,-x)*(1-smoothstep(22,45,Math.abs(z)));
    h=lerp(h,-4,harbor);
    // A separate, compact island inside a circular belt of open water.
    var wildD=Math.hypot(x-WILD_ISLAND.x,z-WILD_ISLAND.z);
    if(wildD<125){
      var wildGround=WILD_ISLAND.y+(fbm(x*.026+91,z*.026-37,3)-.5)*5;
      if(wildD<92)h=lerp(-5,wildGround,1-smoothstep(58,82,wildD));
      else h=lerp(-5,h,smoothstep(92,125,wildD));
    }
    var wildChannel=pathSample(x,z,WILD_SEA_PATH);h=lerp(h,-4,1-smoothstep(8,20,wildChannel.d));
    var stormD=Math.hypot(x+260,z-270);
    if(stormD<105){var stormH=5+(fbm(x*.025,z*.025,3)-.5)*2;
      h=stormD<82?lerp(-5,stormH,1-smoothstep(57,80,stormD)):lerp(-5,h,smoothstep(82,105,stormD));}
    var moonD=Math.hypot(x-250,z-280);
    if(moonD<105){var moonH=4.8+(fbm(x*.02+8,z*.02,3)-.5)*2;
      h=moonD<82?lerp(-5,moonH,1-smoothstep(55,80,moonD)):lerp(-5,h,smoothstep(82,105,moonD));}
    // registered flats (motor pool, bridgeheads, kiosks) win over every carve above so a pad is level wherever it is put
    if (window.EXTRA_FLATS) for (var i = 0; i < window.EXTRA_FLATS.length; i++) { var ef = window.EXTRA_FLATS[i], ex = Math.abs(x - ef.x) - ef.w / 2, ez = Math.abs(z - ef.z) - ef.d / 2; h = lerp(h, ef.y, 1 - smoothstep(0, ef.blend || 12, Math.max(ex, ez))); }
    return h;
  }
  function terrainNormal(x, z) {
    var e = 1.5;
    var hx = terrainH(x + e, z) - terrainH(x - e, z);
    var hz = terrainH(x, z + e) - terrainH(x, z - e);
    var n = new THREE.Vector3(-hx, 2 * e, -hz);
    return n.normalize();
  }
  function bridgeHeight(x){
    var b=RETURN_BRIDGE,t=clamp((x-b.x1)/(b.x2-b.x1),0,1);
    return lerp(terrainH(b.x1,b.z),terrainH(b.x2,b.z),t)+Math.sin(t*Math.PI)*3;
  }
  function drivingH(x,z,y){
    if(expeditions&&expeditions.driveH){var deck=expeditions.driveH(x,z,y);if(deck!==null&&deck!==undefined)return deck;}
    if(expeditions&&expeditions.fortress&&x>=180&&x<=545&&Math.abs(z-40)<=6.5)return Math.max(terrainH(x,z),expeditions.fortress.bridgeY(x));
    var b=RETURN_BRIDGE,h=terrainH(x,z);
    return x>=b.x1&&x<=b.x2&&Math.abs(z-b.z)<=b.width/2?Math.max(h,bridgeHeight(x)):h;
  }
  function waveH(x, z, t) {
    return 0.22 * Math.sin(x * 0.08 + t * 1.1) + 0.16 * Math.sin(z * 0.11 + t * 0.9) + 0.1 * Math.sin((x + z) * 0.05 - t * 1.4);
  }
  function fwd(theta) { return new THREE.Vector3(Math.cos(theta), 0, -Math.sin(theta)); }
  // Where shots go. In first person they fly at the point under the white dot: march the camera's ray until it meets the ground or a
  // wall (150 m at most), then aim from the shooter at that point — so looking up or down aims up or down (it used to stay level).
  // In third person the camera looks at you, so shots keep flying the way you face.
  function aimDir(){if(!view.fp)return fwd(cam.yaw);var o=camera.position,d=new THREE.Vector3();camera.getWorldDirection(d);var gp0=P.vehicle&&P.vehicle.obj&&P.vehicle.obj.group?P.vehicle.obj.group.position:P;var head=P.vehicle?P.vehicle.theta+cam.userYaw:cam.yaw,camHead=Math.atan2(-d.z,d.x),dh=Math.atan2(Math.sin(camHead-head),Math.cos(camHead-head));if(Math.hypot(o.x-gp0.x,o.z-gp0.z)>4||Math.abs(d.y)<.03||Math.abs(dh)>.35)return fwd(cam.yaw);   /* a level's own camera (the arcade's), a camera not yet turned to where you face, or looking straight ahead: the old level aim */var hit=null;
    for(var s=4;s<=150;s+=1.5){var px=o.x+d.x*s,py=o.y+d.y*s,pz=o.z+d.z*s;if(py<=terrainH(px,pz)||collide({x:px,z:pz},.1,py-.1,py+.1)){hit=new THREE.Vector3(px,py,pz);break;}}
    if(!hit)hit=o.clone().addScaledVector(d,150);var gp=P.vehicle&&P.vehicle.obj&&P.vehicle.obj.group?P.vehicle.obj.group.position:null,so=gp?new THREE.Vector3(gp.x,gp.y+1.5,gp.z):new THREE.Vector3(P.x,P.y+1.3,P.z),r=hit.sub(so);return r.lengthSq()<4?d:r.normalize();}

  /* ────────────────────────────────────────────────────────────────
     Renderer, scene, camera
  ──────────────────────────────────────────────────────────────── */
  var canvas = document.getElementById('c');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;   // soft-filtered: thin shadows (rotor blades, rails) read as shapes instead of stair-steps
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));

  // Static scenery is most of the world's ~32,000 objects: skip recomposing an object's matrix (and its world matrix) when its
  // position, rotation and scale haven't changed since the last frame. Movers still update; children of moved parents are forced.
  (function(){var O=THREE.Object3D.prototype,orig=O.updateMatrix;O.updateMatrix=function(){var p=this.position,q=this.quaternion,s=this.scale,c=this.__lastTRS;
    if(c&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return;
    if(!c)c=this.__lastTRS=new Float64Array(10);c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;orig.call(this);};})();
  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PAL.fog, 0.0016);
  var camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.3, 900);

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // Environment for reflective materials
  var env = (function () {
    var pm = new THREE.PMREMGenerator(renderer);
    var s = new THREE.Scene();
    s.background = new THREE.Color(PAL.skyMid);
    var geo = new THREE.SphereGeometry(1, 16, 12);
    function l(c, x, y, z, r) { var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); m.scale.setScalar(r); s.add(m); }
    l(PAL.sun, -6, 5, 6, 3.4); l(PAL.skyHorizon, 7, 2, -4, 2.6); l(PAL.orange, 2, -6, 2, 1.6);
    var t = pm.fromScene(s, 0.04).texture; pm.dispose(); return t;
  })();

  // Sky dome
  var sunDir = new THREE.Vector3(-0.55, 0.16, -0.82).normalize();
  var sky = new THREE.Mesh(new THREE.SphereGeometry(camera.far * 0.95, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(PAL.skyTop) }, mid: { value: new THREE.Color(PAL.skyMid) },
      hor: { value: new THREE.Color(PAL.skyHorizon) }, warm: { value: new THREE.Color(PAL.skyWarm) },
      sun: { value: sunDir }
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform vec3 top, mid, hor, warm, sun; varying vec3 vDir;',
      'void main(){',
      '  float y = clamp(vDir.y, -0.2, 1.0);',
      '  vec3 c = mix(hor, mid, smoothstep(0.0, 0.25, y));',
      '  c = mix(c, top, smoothstep(0.25, 0.9, y));',
      '  float s = max(dot(normalize(vDir), sun), 0.0);',
      '  float glow = pow(s, 6.0) * 0.9 + pow(s, 40.0) * 1.2;',
      '  float band = (1.0 - smoothstep(0.0, 0.18, y)) * (0.35 + 0.65 * pow(s, 2.0));',
      '  c = mix(c, warm, clamp(band * 0.8 + glow, 0.0, 1.0));',
      '  float st = step(0.9985, fract(sin(dot(floor(vDir.xz * 240.0), vec2(12.98, 78.23))) * 43758.5)) * smoothstep(0.15, 0.6, y);',
      '  c += st * 0.9;',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'].join('\n')
  }));
  scene.add(sky);

  // Lights
  var sun = new THREE.DirectionalLight(PAL.sun, 2.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -110; sun.shadow.camera.right = 110;
  sun.shadow.camera.top = 110; sun.shadow.camera.bottom = -110;
  sun.shadow.camera.near = 10; sun.shadow.camera.far = 600;
  sun.shadow.bias = -0.0006;
  scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(PAL.hemiSky, PAL.hemiGround, 1.05));

  /* ────────────────────────────────────────────────────────────────
     Terrain mesh, water, trees
  ──────────────────────────────────────────────────────────────── */
  (function buildTerrain() {
    var segs = 220;
    var geo = new THREE.PlaneGeometry(WORLD, WORLD, segs, segs);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position, n = pos.count;
    var colors = new Float32Array(n * 3);
    var cSand = new THREE.Color(PAL.sand).convertSRGBToLinear(), cGrass = new THREE.Color(PAL.grass).convertSRGBToLinear(), cGrassD = new THREE.Color(PAL.grassDark).convertSRGBToLinear();
    var cRock = new THREE.Color(PAL.rock).convertSRGBToLinear(), cRockD = new THREE.Color(PAL.rockDark).convertSRGBToLinear(), c = new THREE.Color();
    for (var i = 0; i < n; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    var nrmAttr = geo.attributes.normal;
    for (var i = 0; i < n; i++) {
      var x = pos.getX(i), z = pos.getZ(i), h = pos.getY(i);
      var slope = 1 - nrmAttr.getY(i);
      var v = noise(x * 0.05, z * 0.05);
      if (h < 1.6) c.copy(cSand);
      else if (h < 3.2) c.copy(cSand).lerp(cGrass, (h - 1.6) / 1.6);
      else c.copy(cGrass).lerp(cGrassD, v * 0.8);
      if (h > 34) c.lerp(cRock, smoothstep(34, 48, h));
      if (slope > 0.25) c.lerp(slope > 0.45 ? cRockD : cRock, smoothstep(0.25, 0.5, slope));
      if (h > 62) c.lerp(new THREE.Color(0xe8ecff), smoothstep(62, 72, h));
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }));
    mesh.receiveShadow = true; mesh.castShadow = true;
    scene.add(mesh);

    // Sea floor tint below water so shallows read
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(TRAVEL_LIMIT * 2.5, TRAVEL_LIMIT * 2.5), new THREE.MeshStandardMaterial({ color: PAL.waterDeep, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -16; scene.add(floor);

    // Runway surface + centerline
    var run = new THREE.Mesh(new THREE.PlaneGeometry(18, 190), new THREE.MeshStandardMaterial({ color: 0x2b2f4a, roughness: 0.9 }));
    run.rotation.x = -Math.PI / 2; run.position.set(0, PAD_Y + 0.04, -55); run.receiveShadow = true; scene.add(run);
    var dash = new THREE.BoxGeometry(0.4, 0.02, 4), dashMat = new THREE.MeshStandardMaterial({ color: 0xffe0b0, emissive: 0x554422 });
    for (var zz = -140; zz < 36; zz += 10) { var d = new THREE.Mesh(dash, dashMat); d.position.set(0, PAD_Y + 0.06, zz); scene.add(d); }
    var edge = new THREE.BoxGeometry(0.3, 0.02, 190), edgeMat = new THREE.MeshStandardMaterial({ color: PAL.orange, emissive: 0x663300 });
    [-8.8, 8.8].forEach(function (x) { var e = new THREE.Mesh(edge, edgeMat); e.position.set(x, PAD_Y + 0.06, -55); scene.add(e); });
  })();

  var water = (function () {
    var size = 2400, segs = 110;
    var geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);
    var mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(PAL.water).convertSRGBToLinear(), roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.86,
      envMap: env, envMapIntensity: 0.9
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = SEA;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  })();
  function updateWater(t) {
    var pos = water.geometry.attributes.position, ox = water.position.x, oz = water.position.z;
    for (var i = 0; i < pos.count; i++) pos.setY(i, waveH(pos.getX(i) + ox, pos.getZ(i) + oz, t));
    pos.needsUpdate = true;
    water.geometry.computeVertexNormals();
  }

  (function buildTrees() {
    var count = 320;
    var trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.4, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: 0.9 }), count);
    var crown = new THREE.InstancedMesh(new THREE.ConeGeometry(2.2, 6, 7), new THREE.MeshStandardMaterial({ color: 0x2f7a5a, roughness: 0.85 }), count);
    var m = new THREE.Matrix4(), placed = 0, tries = 0, q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    while (placed < count && tries < 6000) {
      tries++;
      var x = (hash(tries, 3) - 0.5) * WORLD * 0.9, z = (hash(tries, 9) - 0.5) * WORLD * 0.9;
      var h = terrainH(x, z), slope = 1 - terrainNormal(x, z).y;
      if (h < 3.5 || h > 40 || slope > 0.3) continue;
      if (window.EXTRA_FLATS && window.EXTRA_FLATS.some(function (f) { return Math.abs(x - f.x) < f.w / 2 + 10 && Math.abs(z - f.z) < f.d / 2 + 10; })) continue;
      if(Math.hypot(x+260,z-270)<60||Math.hypot(x-250,z-280)<60)continue;
      if(x>35&&x<140&&z>122&&z<240||pathSample(x,z,VILLAGE_PATH).d<7)continue;
      if(x>RETURN_BRIDGE.x1-8&&x<RETURN_BRIDGE.x2+8&&Math.abs(z-RETURN_BRIDGE.z)<9)continue;
      if (Math.abs(x) < 24 && z > -160 && z < 60) continue;
      if (Math.sqrt(x * x + z * z) < 62) continue;
      if(Math.abs(x-(HOME.x+4.5))<31&&Math.abs(z-HOME.z)<31)continue;
      if(pathSample(x,z,HOME_PATH).d<7)continue;
      if(pathSample(x,z,PACK_PATH).d<8||Math.hypot(x-GNARDOG_CAMP.x,z-GNARDOG_CAMP.z)<43)continue;
      if (pathSample(x, z, COAST_PATH).d < 10 || pathSample(x, z, SECRET_PATH).d < 7 || Math.hypot(x - COAST.x, z - COAST.z) < 30) continue;
      var sc = 0.8 + hash(tries, 5) * 0.9;
      s.set(sc, sc, sc);
      p.set(x, h + 1.0 * sc, z); m.compose(p, q, s); trunk.setMatrixAt(placed, m);
      p.set(x, h + 4.6 * sc, z); m.compose(p, q, s); crown.setMatrixAt(placed, m);
      placed++;
    }
    trunk.count = placed; crown.count = placed;
    trunk.castShadow = true; crown.castShadow = true;
    scene.add(trunk); scene.add(crown);
  })();

  /* ────────────────────────────────────────────────────────────────
     Model builders (all models face +x)
  ──────────────────────────────────────────────────────────────── */
  function std(color, opts) {
    var o = { color: new THREE.Color(color).convertSRGBToLinear(), roughness: 0.75, metalness: 0.05 };
    if (opts) for (var k in opts) o[k] = opts[k];
    return new THREE.MeshStandardMaterial(o);
  }
  function mesh(geo, mat, x, y, z, parent) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }

  function buildGnardog(opts) {
    var g = new THREE.Group();
    var fur = std(opts.color, { roughness: 0.88 });
    var furDark = std(opts.dark, { roughness: 0.9 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff5a10, emissiveIntensity: 2.2, roughness: 0.3 });
    var toothMat = std(0xf2ecd8, { roughness: 0.5 });
    var metal = std(0x3a3f4c, { metalness: 0.8, roughness: 0.35, envMap: env });

    var body = mesh(new THREE.SphereGeometry(1, 20, 14), fur, -0.2, 2.05, 0, g); body.scale.set(1.9, 1.15, 1.2);
    var chest = mesh(new THREE.SphereGeometry(1, 20, 14), fur, 1.0, 2.2, 0, g); chest.scale.set(1.25, 1.3, 1.35);
    var haunch = mesh(new THREE.SphereGeometry(1, 16, 12), furDark, -1.5, 2.15, 0, g); haunch.scale.set(1.0, 1.05, 1.15);

    var head = new THREE.Group(); head.position.set(2.1, 3.0, 0); g.add(head);
    var skull = mesh(new THREE.SphereGeometry(0.95, 20, 14), fur, 0, 0, 0, head); skull.scale.set(1.15, 1.0, 1.05);
    mesh(new THREE.BoxGeometry(0.9, 0.36, 1.25), furDark, 0.35, 0.42, 0, head);                 // brow
    var muzzle = mesh(new THREE.BoxGeometry(1.15, 0.62, 0.82), fur, 0.95, -0.25, 0, head);
    var jaw = mesh(new THREE.BoxGeometry(0.95, 0.26, 0.72), furDark, 0.85, -0.66, 0, head);
    mesh(new THREE.SphereGeometry(0.2, 10, 8), std(0x141018, { roughness: 0.35 }), 1.55, -0.1, 0, head); // nose
    for (var i = 0; i < 4; i++) {
      var tx = 0.55 + i * 0.25;
      var t1 = mesh(new THREE.ConeGeometry(0.06, 0.22, 5), toothMat, tx, -0.62, 0.3, head); t1.rotation.x = Math.PI;
      var t2 = mesh(new THREE.ConeGeometry(0.06, 0.22, 5), toothMat, tx, -0.62, -0.3, head); t2.rotation.x = Math.PI;
    }
    var eyeL = mesh(new THREE.SphereGeometry(0.17, 10, 8), eyeMat, 0.72, 0.16, 0.4, head);
    var eyeR = mesh(new THREE.SphereGeometry(0.17, 10, 8), eyeMat, 0.72, 0.16, -0.4, head);
    var earL = mesh(new THREE.ConeGeometry(0.3, 0.9, 6), furDark, -0.35, 0.85, 0.55, head); earL.rotation.set(-0.3, 0, 0.45);
    var earR = mesh(new THREE.ConeGeometry(0.3, 0.9, 6), furDark, -0.35, 0.85, -0.55, head); earR.rotation.set(0.3, 0, 0.45);

    // spiked collar around the neck (neck runs along x)
    var collar = mesh(new THREE.TorusGeometry(0.98, 0.17, 10, 24), metal, 1.5, 2.7, 0, g); collar.rotation.y = Math.PI / 2;
    for (var k = 0; k < 8; k++) {
      var a = k / 8 * Math.PI * 2;
      var sp = mesh(new THREE.ConeGeometry(0.1, 0.42, 5), metal, 1.5, 2.7 + Math.cos(a) * 1.1, Math.sin(a) * 1.1, g);
      sp.rotation.x = -a;
    }

    var legs = [];
    [[1.1, 0.6], [1.1, -0.6], [-1.15, 0.62], [-1.15, -0.62]].forEach(function (p, idx) {
      var hip = new THREE.Group(); hip.position.set(p[0], 1.95, p[1]); g.add(hip);
      mesh(new THREE.CylinderGeometry(0.3, 0.26, 1.05, 8), fur, 0, -0.5, 0, hip);
      var knee = new THREE.Group(); knee.position.set(0, -1.0, 0); hip.add(knee);
      mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.9, 8), furDark, 0, -0.45, 0, knee);
      var paw = mesh(new THREE.SphereGeometry(0.36, 10, 8), furDark, 0.1, -0.92, 0, knee); paw.scale.set(1.25, 0.6, 1.0);
      for (var c = -1; c <= 1; c++) mesh(new THREE.ConeGeometry(0.06, 0.2, 5), toothMat, 0.5, -1.05, c * 0.18, knee).rotation.z = -Math.PI / 2;
      legs.push({ hip: hip, knee: knee, phase: idx % 2 === 0 ? 0 : Math.PI, side: idx < 2 ? 1 : -1 });
    });

    var tail = mesh(new THREE.CylinderGeometry(0.1, 0.22, 1.6, 7), furDark, -2.5, 2.9, 0, g); tail.rotation.z = -0.9;

    var light = null;
    if (opts.light) { light = new THREE.PointLight(0xff6a1a, 1.5, 30, 2); light.position.set(2.8, 3.0, 0); g.add(light); }

    g.scale.setScalar(opts.scale);
    return { group: g, head: head, jaw: jaw, legs: legs, tail: tail, eyes: [eyeL, eyeR], eyeMat: eyeMat, shoulder: 2.9 * opts.scale, scale: opts.scale };
  }

  function buildRanger(opts) {
    var g = new THREE.Group();
    var suit = std(opts.suit || 0x3ea8c8, { roughness: 0.6 });
    var suitDark = std(opts.suitDark || 0x1f3550, { roughness: 0.7 });
    var accent = std(opts.accent || PAL.orange, { roughness: 0.5 });
    var skin = std(opts.skin || 0xd9a279, { roughness: 0.7 });
    var visor = new THREE.MeshStandardMaterial({ color: 0x4fc3c8, emissive: 0x2fd0dc, emissiveIntensity: 1.6, roughness: 0.2 });
    var hat = opts.hat || 'helmet', hair = opts.hair || 'none', hairMat = std(opts.hairColor || 0x3a2a1a, { roughness: 0.9 });

    var torso = mesh(new THREE.BoxGeometry(0.34, 0.58, 0.5), suit, 0, 1.2, 0, g);
    if (opts.backpack !== false) mesh(new THREE.BoxGeometry(0.2, 0.42, 0.4), suitDark, -0.24, 1.22, 0, g);   // backpack
    mesh(new THREE.BoxGeometry(0.36, 0.14, 0.52), accent, 0.01, 1.0, 0, g);     // belt
    var head = new THREE.Group(); head.position.set(0, 1.72, 0); g.add(head);
    mesh(new THREE.SphereGeometry(0.25, 14, 12), skin, 0, 0, 0, head);
    if (hat === 'helmet') {
      var helmet = mesh(new THREE.SphereGeometry(0.29, 14, 12), suitDark, -0.02, 0.06, 0, head); helmet.scale.set(1, 0.85, 1);
      mesh(new THREE.BoxGeometry(0.1, 0.09, 0.34), visor, 0.24, 0.02, 0, head);
      if (opts.lamp !== false) { var lamp = new THREE.PointLight(0x4fc3c8, 0.5, 6, 2); lamp.position.set(0.3, 0.1, 0); head.add(lamp); }
    } else {
      // a bare face: eyes and a smile, then hair and the chosen hat
      [-1, 1].forEach(function (z) { mesh(new THREE.SphereGeometry(0.035, 8, 6), std(0x1a1a1a), 0.225, 0.05, z * 0.09, head); });
      mesh(new THREE.BoxGeometry(0.03, 0.025, 0.12), std(0xa05050), 0.24, -0.08, 0, head);
      if (hair === 'short' || hair === 'long' || hair === 'ponytail') { var top = mesh(new THREE.SphereGeometry(0.265, 14, 12), hairMat, -0.03, 0.09, 0, head); top.scale.set(1, 0.7, 1); }
      if (hair === 'long') mesh(new THREE.BoxGeometry(0.22, 0.5, 0.44), hairMat, -0.2, -0.12, 0, head);
      if (hair === 'ponytail') { var tail = mesh(new THREE.CylinderGeometry(0.07, 0.04, 0.5, 8), hairMat, -0.3, -0.05, 0, head); tail.rotation.z = 0.5; }
      if (hair === 'mohawk') mesh(new THREE.BoxGeometry(0.46, 0.22, 0.1), hairMat, -0.02, 0.3, 0, head);
      if (hair === 'curly') for (var ci = 0; ci < 7; ci++) { var ca = ci / 7 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.11, 8, 6), hairMat, Math.cos(ca) * 0.17 - 0.03, 0.17, Math.sin(ca) * 0.17, head); }
      if (hat === 'cap') { var cap = mesh(new THREE.SphereGeometry(0.27, 14, 12), suitDark, -0.02, 0.1, 0, head); cap.scale.set(1, 0.55, 1); mesh(new THREE.BoxGeometry(0.26, 0.035, 0.3), suitDark, 0.26, 0.12, 0, head); }
      if (hat === 'beanie') { var bean = mesh(new THREE.SphereGeometry(0.28, 14, 12), accent, -0.02, 0.1, 0, head); bean.scale.set(1, 0.8, 1); mesh(new THREE.SphereGeometry(0.07, 8, 6), std(0xffffff), -0.02, 0.4, 0, head); }
      if (hat === 'cowboy') { mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 16), std(0x7a5a3a), -0.02, 0.17, 0, head); mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 12), std(0x7a5a3a), -0.02, 0.3, 0, head); mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 16), accent, -0.02, 0.2, 0, head).rotation.x = Math.PI / 2; }
      if (hat === 'crown') { mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.14, 12), std(0xf1c15e, { metalness: 0.7, roughness: 0.3 }), -0.02, 0.3, 0, head); for (var ki = 0; ki < 5; ki++) { var ka = ki / 5 * Math.PI * 2; mesh(new THREE.ConeGeometry(0.04, 0.12, 5), std(0xf1c15e, { metalness: 0.7, roughness: 0.3 }), Math.cos(ka) * 0.2 - 0.02, 0.42, Math.sin(ka) * 0.2, head); } }
      if (hat === 'bandana') { var band = mesh(new THREE.SphereGeometry(0.27, 14, 12), accent, -0.02, 0.1, 0, head); band.scale.set(1, 0.45, 1); mesh(new THREE.BoxGeometry(0.1, 0.3, 0.14), accent, -0.26, -0.02, 0, head); }
      if (hat === 'goggles') { mesh(new THREE.BoxGeometry(0.08, 0.1, 0.34), std(0x222222), 0.23, 0.2, 0, head); [-1, 1].forEach(function (z) { mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), visor, 0.27, 0.2, z * 0.1, head).rotation.z = Math.PI / 2; }); }
    }

    if (opts.face === 'outlaw') {
      // An outlaw's bandana: a cloth over the lower face, knotted at the back, hanging in a point under the chin.
      var band = std(opts.faceColor || 0xb03030, { roughness: 0.8 });
      var cover = mesh(new THREE.SphereGeometry(0.268, 14, 10), band, 0, -0.1, 0, head); cover.scale.set(1, 0.55, 1);
      var tri = mesh(new THREE.ConeGeometry(0.21, 0.3, 4), band, 0.11, -0.33, 0, head); tri.rotation.x = Math.PI; tri.scale.set(1, 1, 0.6);
      mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), band, -0.27, -0.03, 0, head);
      [-1, 1].forEach(function (z) { var tl = mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), band, -0.3, -0.15, z * 0.04, head); tl.rotation.z = z * 0.3; });
    }
    var limbs = { arms: [], legs: [] };
    [0.33, -0.33].forEach(function (z, i) {
      var sh = new THREE.Group(); sh.position.set(0, 1.42, z); g.add(sh);
      mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.56, 7), suit, 0, -0.28, 0, sh);
      mesh(new THREE.SphereGeometry(0.085, 8, 6), suitDark, 0, -0.58, 0, sh);
      limbs.arms.push(sh);
    });
    [0.13, -0.13].forEach(function (z) {
      var hip = new THREE.Group(); hip.position.set(0, 0.9, z); g.add(hip);
      mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.72, 7), suitDark, 0, -0.36, 0, hip);
      mesh(new THREE.BoxGeometry(0.34, 0.16, 0.22), accent, 0.05, -0.78, 0, hip);   // big boots
      limbs.legs.push(hip);
    });
    if (opts.rifle !== false) {
      var rifle = mesh(new THREE.BoxGeometry(0.7, 0.08, 0.07), suitDark, 0.3, 1.02, 0.34, g);
      mesh(new THREE.BoxGeometry(0.16, 0.14, 0.06), accent, 0.1, 1.0, 0.34, g);
    }
    return { group: g, head: head, limbs: limbs };
  }

  function buildBuggy() {
    if(window.createDogDashBuggy) {
      var detailed=window.createDogDashBuggy(THREE,env);
      if(detailed) {
        var seated=buildRanger({rifle:false});
        seated.group.position.set(-.52,.35,-.4);seated.group.scale.setScalar(.72);
        seated.limbs.legs.forEach(function(l){l.rotation.z=Math.PI/2;});
        seated.limbs.arms.forEach(function(l){l.rotation.z=1.1;});
        seated.group.visible=false;detailed.group.add(seated.group);detailed.pilot=seated.group;
        var light=new THREE.SpotLight(0xffe2ad,1.3,35,.55,.7,1.5);
        light.position.set(1.93,1.02,0);light.target.position.set(12,.5,0);detailed.group.add(light);detailed.group.add(light.target);
        return detailed;
      }
    }
    var g = new THREE.Group();
    var body = std(PAL.orange, { roughness: 0.45, metalness: 0.2, envMap: env, envMapIntensity: 0.5 });
    var dark = std(0x1b2238, { roughness: 0.6 });
    var tire = std(0x151820, { roughness: 0.95 });
    var rim = std(0xb8c0d8, { metalness: 0.8, roughness: 0.35, envMap: env });
    var lamp = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffe0a0, emissiveIntensity: 2.0 });

    var b = mesh(new THREE.BoxGeometry(2.8, 0.55, 1.6), body, 0, 0.85, 0, g);
    mesh(new THREE.BoxGeometry(1.2, 0.5, 1.4), dark, -0.25, 1.35, 0, g);                 // cabin
    mesh(new THREE.BoxGeometry(0.9, 0.35, 1.5), body, 1.45, 0.75, 0, g);                  // nose
    mesh(new THREE.BoxGeometry(0.15, 0.5, 1.8), dark, -1.5, 1.2, 0, g);                   // rear wing
    // roll cage
    var bar = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6);
    [[-0.85, 0.75], [-0.85, -0.75], [0.35, 0.75], [0.35, -0.75]].forEach(function (p) { mesh(bar, rim, p[0], 1.65, p[1], g); });
    var top = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), rim, -0.85, 2.38, 0, g); top.rotation.x = Math.PI / 2;
    var top2 = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), rim, 0.35, 2.38, 0, g); top2.rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.12, 8, 6), lamp, 1.9, 0.85, 0.45, g);
    mesh(new THREE.SphereGeometry(0.12, 8, 6), lamp, 1.9, 0.85, -0.45, g);
    var head = new THREE.SpotLight(0xfff0c0, 1.8, 40, 0.5, 0.6, 1.5); head.position.set(1.9, 0.9, 0); head.target.position.set(12, -1, 0); g.add(head); g.add(head.target);
    var wheels = [];
    [[1.0, 0.95], [1.0, -0.95], [-1.05, 0.95], [-1.05, -0.95]].forEach(function (p) {
      var w = new THREE.Group(); w.position.set(p[0], 0.5, p[1]); w.rotation.x = Math.PI / 2; g.add(w);
      mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.38, 14), tire, 0, 0, 0, w);
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.4, 8), rim, 0, 0, 0, w);
      wheels.push(w);
    });
    var pilot = buildRanger({ rifle: false }); pilot.group.position.set(-0.3, 0.55, 0); pilot.group.scale.setScalar(0.85); pilot.group.visible = false; g.add(pilot.group);
    return { group: g, wheels: wheels, pilot: pilot.group };
  }

  function buildBoat() {
    var model=window.createDogDashBoat(THREE,env,scene,waveH);
    var pilot=buildRanger({rifle:false});pilot.group.position.set(-.16,.3,-.36);pilot.group.scale.setScalar(.85);
    pilot.limbs.legs.forEach(function(l){l.rotation.z=1;});pilot.limbs.arms.forEach(function(l){l.rotation.z=1.2;});
    pilot.group.visible=false;model.group.add(pilot.group);model.pilot=pilot.group;return model;
  }

  function buildPlane() {
    var model=window.createDogDashPlane(THREE,env);
    var pilot=buildRanger({rifle:false});pilot.group.position.set(.05,.96,0);pilot.group.scale.setScalar(.56);
    pilot.limbs.legs.forEach(function(l){l.rotation.z=-1.1;});pilot.limbs.arms.forEach(function(l){l.rotation.z=-.65;});
    pilot.group.visible=false;model.group.add(pilot.group);model.pilot=pilot.group;return model;
  }

  function buildRover(){
    var m=window.createDogDashRover(THREE,env),pilot=buildRanger({rifle:false});
    pilot.group.position.set(2.94,1.58,-.62);pilot.group.scale.setScalar(.66);
    pilot.limbs.legs.forEach(function(l){l.rotation.z=-1.1;});pilot.limbs.arms.forEach(function(l){l.rotation.z=-.7;});
    pilot.group.visible=false;m.group.add(pilot.group);m.pilot=pilot.group;return m;
  }

  /* ────────────────────────────────────────────────────────────────
     Populate the world
  ──────────────────────────────────────────────────────────────── */
  // Base camp
  (function buildBase() {
    var crate = std(0x8a5a3a, { roughness: 0.85 }), crate2 = std(0x2a6f9a);
    [[-14, 10, 0], [-16, 12, 0.3], [-14, 13.5, 1.6], [-18, 8, -0.4]].forEach(function (p, i) {
      var c = mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), i % 2 ? crate2 : crate, p[0], PAD_Y + 0.8, p[1]); c.rotation.y = p[2]; scene.add(c);
    });
    var pole = mesh(new THREE.CylinderGeometry(0.08, 0.1, 9, 6), std(0xb8c0d8, { metalness: 0.7, roughness: 0.4 }), -10, PAD_Y + 4.5, 16); scene.add(pole);
    var flag = mesh(new THREE.BoxGeometry(0.06, 1.6, 2.6), std(PAL.orange), -10, PAD_Y + 8.1, 17.4); scene.add(flag);
    // sandbag wall + spotlights facing the island
    var bag = std(0xa89468, { roughness: 1 });
    for (var i = 0; i < 9; i++) { var s = mesh(new THREE.SphereGeometry(0.75, 8, 6), bag, -30 + Math.sin(i * 0.5) * 2, PAD_Y + 0.5 + (i % 2) * 0.5, -10 + i * 2.2); s.scale.set(1.3, 0.7, 1); scene.add(s); }
    [[-24, 22], [-24, -18]].forEach(function (p) {
      scene.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 6, 6), std(0x2a2f48), p[0], PAD_Y + 3, p[1]));
      var lampHead = mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffd090, emissiveIntensity: 2.5 }), p[0], PAD_Y + 6.2, p[1]); scene.add(lampHead);
      var sl = new THREE.SpotLight(0xfff0c0, 2.2, 90, 0.45, 0.5, 1.2); sl.position.set(p[0], PAD_Y + 6.2, p[1]); sl.target.position.set(p[0] - 60, PAD_Y, p[1]); scene.add(sl); scene.add(sl.target);
    });
  })();

  /* ────────────────────────────────────────────────────────────────
     Buildings you can walk (and drive) into
  ──────────────────────────────────────────────────────────────── */
  var COLLIDERS = [];   // {x1,x2,y1,y2,z1,z2}
  var PLATFORMS = [];   // {x1,x2,z1,z2, yAt(x,z)}
  function solid(x1, x2, y1, y2, z1, z2) { COLLIDERS.push({ x1: Math.min(x1, x2), x2: Math.max(x1, x2), y1: y1, y2: y2, z1: Math.min(z1, z2), z2: Math.max(z1, z2) }); }
  function box(w, h, d, mat, x, y, z, parent, collide) {
    var m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
    if (collide) solid(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2);
    return m;
  }
  var WALL = std(0x9aa3b8, { roughness: 0.85 }), WALL_DARK = std(0x5b6480, { roughness: 0.85 }), TRIM = std(PAL.orange, { roughness: 0.5 });
  var ROOF = std(0x2b3350, { roughness: 0.8 }), FLOOR = std(0x3a4160, { roughness: 0.9 }), WOOD = std(0x8a5a3a, { roughness: 0.85 });
  var STEEL = std(0xb8c0d8, { metalness: 0.75, roughness: 0.35, envMap: env });
  var GLOW = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffe0a0, emissiveIntensity: 1.6 });
  var SCREEN = new THREE.MeshStandardMaterial({ color: 0x4fc3c8, emissive: 0x2fd0dc, emissiveIntensity: 1.4, roughness: 0.3 });
  var WINDOW = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb860, emissiveIntensity: 1.2, roughness: 0.3 });

  function buildBuilding(b) {
    var g = new THREE.Group(); scene.add(g);
    var t = 0.3, y0 = PAD_Y, x1 = b.x - b.w / 2, x2 = b.x + b.w / 2, z1 = b.z - b.d / 2, z2 = b.z + b.d / 2;
    box(b.w, 0.12, b.d, FLOOR, b.x, y0 + 0.06, b.z, g, false);
    box(b.w + 0.7, 1.2, b.d + 0.7, WALL_DARK, b.x, y0 - 0.25, b.z, g, false);   // plinth: hides the seam where the ground meets the walls
    box(b.w + 0.6, t, b.d + 0.6, ROOF, b.x, y0 + b.h + t / 2, b.z, g, true);
    box(b.w + 0.9, 0.25, b.d + 0.9, TRIM, b.x, y0 + b.h + t + 0.1, b.z, g, false);   // roof edge
    // walls: n (+z), s (−z), e (+x), w (−x); the door wall is split around the opening
    function wall(side) {
      var alongX = side === 'n' || side === 's';
      var len = alongX ? b.w : b.d, cx = b.x, cz = b.z;
      if (side === 'n') cz = z2 - t / 2; if (side === 's') cz = z1 + t / 2;
      if (side === 'e') cx = x2 - t / 2; if (side === 'w') cx = x1 + t / 2;
      var mat = alongX ? WALL : WALL_DARK;
      if (b.door.wall === side) {
        var dw = b.door.width, dh = b.door.height, seg = (len - dw) / 2;
        var offs = [-(dw / 2 + seg / 2), (dw / 2 + seg / 2)];
        offs.forEach(function (o) {
          if (alongX) box(seg, b.h, t, mat, cx + o, y0 + b.h / 2, cz, g, true); else box(t, b.h, seg, mat, cx, y0 + b.h / 2, cz + o, g, true);
        });
        var lh = b.h - dh;
        if (alongX) box(dw, lh, t, mat, cx, y0 + dh + lh / 2, cz, g, true); else box(t, lh, dw, mat, cx, y0 + dh + lh / 2, cz, g, true);
        // door frame
        if (alongX) { box(dw + 0.4, 0.2, t + 0.2, TRIM, cx, y0 + dh + 0.1, cz, g, false); box(0.2, dh, t + 0.2, TRIM, cx - dw / 2 - 0.1, y0 + dh / 2, cz, g, false); box(0.2, dh, t + 0.2, TRIM, cx + dw / 2 + 0.1, y0 + dh / 2, cz, g, false); }
        else { box(t + 0.2, 0.2, dw + 0.4, TRIM, cx, y0 + dh + 0.1, cz, g, false); box(t + 0.2, dh, 0.2, TRIM, cx, y0 + dh / 2, cz - dw / 2 - 0.1, g, false); box(t + 0.2, dh, 0.2, TRIM, cx, y0 + dh / 2, cz + dw / 2 + 0.1, g, false); }
        // a lamp over the door
        var lamp = mesh(new THREE.SphereGeometry(0.16, 8, 6), GLOW, alongX ? cx : cx + (side === 'w' ? -0.4 : 0.4), y0 + dh + 0.6, alongX ? cz + (side === 'n' ? 0.4 : -0.4) : cz, g);
      } else {
        if (alongX) box(len, b.h, t, mat, cx, y0 + b.h / 2, cz, g, true); else box(t, b.h, len, mat, cx, y0 + b.h / 2, cz, g, true);
        // windows: a lit strip on both faces
        var n = Math.max(1, Math.floor(len / 4.5));
        for (var i = 0; i < n; i++) {
          var o = (i - (n - 1) / 2) * (len / n);
          if (alongX) box(1.6, 1.0, t + 0.1, WINDOW, cx + o, y0 + b.h * 0.6, cz, g, false); else box(t + 0.1, 1.0, 1.6, WINDOW, cx, y0 + b.h * 0.6, cz + o, g, false);
        }
      }
    }
    ['n', 's', 'e', 'w'].forEach(wall);
    // interior light(s)
    var lights = b.w > 16 ? [[b.x - b.w / 4, b.z], [b.x + b.w / 4, b.z]] : [[b.x, b.z]];
    lights.forEach(function (p) {
      box(1.4, 0.12, 0.5, GLOW, p[0], y0 + b.h - 0.2, p[1], g, false);
      var l = new THREE.PointLight(0xffe6c0, 1.6, b.w * 1.4, 1.6); l.position.set(p[0], y0 + b.h - 0.5, p[1]); g.add(l);
    });
    // name plate beside the door
    b.group = g;
    return g;
  }

  function furnish(b) {
    var g = b.group, y0 = PAD_Y;
    if (b.id === 'post') {
      box(5, 0.12, 1.6, STEEL, b.x + 0.5, y0 + 1.0, b.z, g, true);                      // ops table
      [[-1.6, 0.2], [0, 0], [1.6, -0.2]].forEach(function (p) {
        var s = box(1.3, 0.8, 0.06, SCREEN, b.x + 0.5 + p[0], y0 + 1.5, b.z - 0.5, g, false); s.rotation.x = -0.35; s.rotation.y = p[1];
      });
      for (var i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.6, 10), WOOD, b.x - 1.1 + i * 1.6, y0 + 0.3, b.z + 1.5, g);
      var map = box(0.08, 2.2, 5, std(0x1e2a4a), b.x + b.w / 2 - 0.36, y0 + 2.2, b.z, g, false);
      for (var k = 0; k < 7; k++) box(0.04, 0.18, 0.18, k % 3 ? SCREEN : TRIM, b.x + b.w / 2 - 0.4, y0 + 1.5 + hash(k, 2) * 1.6, b.z - 2 + k * 0.65, g, false);
      box(1.2, 1.6, 0.6, WALL_DARK, b.x - 4.6, y0 + 0.8, b.z - 3.4, g, true);              // server cabinet
      box(0.6, 0.6, 0.04, SCREEN, b.x - 4.6, y0 + 1.2, b.z - 3.07, g, false);
    }
    if (b.id === 'barracks') {
      for (var i = 0; i < 3; i++) {
        var bx = b.x - 4 + i * 4;
        box(2.2, 0.5, 1.0, WOOD, bx, y0 + 0.5, b.z + 2.9, g, true); box(2.1, 0.22, 0.95, std(0x3ea8c8), bx, y0 + 0.86, b.z + 2.9, g, false);
        box(2.2, 0.5, 1.0, WOOD, bx, y0 + 1.8, b.z + 2.9, g, false); box(2.1, 0.22, 0.95, TRIM, bx, y0 + 2.16, b.z + 2.9, g, false);
        [bx - 1.05, bx + 1.05].forEach(function (px) { box(0.1, 2.6, 0.1, STEEL, px, y0 + 1.3, b.z + 2.45, g, false); box(0.1, 2.6, 0.1, STEEL, px, y0 + 1.3, b.z + 3.35, g, false); });
      }
      for (var j = 0; j < 5; j++) box(0.9, 2.2, 0.6, j % 2 ? WALL_DARK : TRIM, b.x - 4.5 + j * 1.2, y0 + 1.1, b.z - 3.4, g, true);
      box(3, 0.1, 1.2, WOOD, b.x + 4, y0 + 0.9, b.z - 1.5, g, true);                       // mess table
    }
    if (b.id === 'hangar') {
      box(5, 0.12, 1.4, STEEL, b.x + 6, y0 + 1.0, b.z + 5.5, g, true);                     // workbench
      for (var d = 0; d < 5; d++) { var drum = mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 12), d % 2 ? TRIM : std(0x4fc3c8), b.x + 8 + (d % 3) * 1.4, y0 + 0.7, b.z - 5 + Math.floor(d / 3) * 1.4, g); }
      solid(b.x + 7, b.x + 12, y0, y0 + 1.4, b.z - 6, b.z - 3);
      for (var w = 0; w < 4; w++) { var tyre = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.38, 14), std(0x151820, { roughness: 0.95 }), b.x - 8, y0 + 0.2 + w * 0.4, b.z - 5, g); }
      box(0.2, 5.5, b.d - 2, WALL_DARK, b.x + b.w / 2 - 0.5, y0 + 2.75, b.z, g, true);      // tool wall
      for (var r = 0; r < 12; r++) box(0.12, 0.5 + hash(r, 4) * 0.6, 0.12, r % 3 ? STEEL : TRIM, b.x + b.w / 2 - 0.66, y0 + 1.2 + hash(r, 6) * 3, b.z - 6 + r, g, false);
      box(b.w - 2, 0.3, 0.3, STEEL, b.x, y0 + b.h - 0.6, b.z, g, false);                   // crane rail
      var hook = box(0.3, 1.6, 0.3, STEEL, b.x - 3, y0 + b.h - 1.6, b.z, g, false);
      // floor markings
      for (var s = 0; s < 4; s++) box(0.25, 0.02, b.d - 3, TRIM, b.x - 6 + s * 1.5, y0 + 0.13, b.z, g, false);
    }
  }

  BUILDINGS.forEach(function (b) { buildBuilding(b); furnish(b); });

  (function buildTower() {
    var g = new THREE.Group(); scene.add(g);
    var x = TOWER.x, z = TOWER.z, dk = TOWER.deck, top = PAD_Y + TOWER.height;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      box(0.35, TOWER.height, 0.35, WOOD, x + c[0] * (dk / 2 - 0.4), PAD_Y + TOWER.height / 2, z + c[1] * (dk / 2 - 0.4), g, true);
    });
    box(dk, 0.25, dk, WOOD, x, top - 0.125, z, g, false);
    // railings (open on the east side where the ramp arrives)
    box(dk, 0.08, 0.08, STEEL, x, top + 1.0, z - dk / 2, g, true); box(dk, 0.08, 0.08, STEEL, x, top + 1.0, z + dk / 2, g, true);
    box(0.08, 0.08, dk, STEEL, x - dk / 2, top + 1.0, z, g, true);
    box(0.08, 0.08, (dk - TOWER.rampW) / 2, STEEL, x + dk / 2, top + 1.0, z - dk / 4 - TOWER.rampW / 4, g, true);
    box(0.08, 0.08, (dk - TOWER.rampW) / 2, STEEL, x + dk / 2, top + 1.0, z + dk / 4 + TOWER.rampW / 4, g, true);
    for (var i = -1; i <= 1; i++) { box(0.06, 1.0, 0.06, STEEL, x + i * dk / 2 * 0.98, top + 0.5, z - dk / 2, g, false); box(0.06, 1.0, 0.06, STEEL, x + i * dk / 2 * 0.98, top + 0.5, z + dk / 2, g, false); }
    // searchlight
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6), STEEL, x - 1.5, top + 0.6, z - 1.5, g);
    mesh(new THREE.SphereGeometry(0.45, 10, 8), GLOW, x - 1.5, top + 1.4, z - 1.5, g);
    var sl = new THREE.SpotLight(0xfff0c0, 2.5, 160, 0.35, 0.5, 1.0); sl.position.set(x - 1.5, top + 1.4, z - 1.5); sl.target.position.set(x - 120, PAD_Y, z - 60); g.add(sl); g.add(sl.target);
    // ramp: rises westward from ground level to the deck
    var rx1 = x + dk / 2, rx2 = rx1 + TOWER.rampLen;
    var ramp = box(TOWER.rampLen / Math.cos(Math.atan2(TOWER.height, TOWER.rampLen)), 0.2, TOWER.rampW, WOOD, (rx1 + rx2) / 2, PAD_Y + TOWER.height / 2 - 0.1, z, g, false);
    ramp.rotation.z = -Math.atan2(TOWER.height, TOWER.rampLen);
    for (var p = 1; p < 4; p++) { var px = rx1 + p * TOWER.rampLen / 4, ph = TOWER.height * (1 - p / 4); box(0.25, ph, 0.25, WOOD, px, PAD_Y + ph / 2, z - TOWER.rampW / 2 + 0.2, g, false); box(0.25, ph, 0.25, WOOD, px, PAD_Y + ph / 2, z + TOWER.rampW / 2 - 0.2, g, false); }
    PLATFORMS.push({ x1: x - dk / 2, x2: x + dk / 2, z1: z - dk / 2, z2: z + dk / 2, yAt: function () { return top; } });
    PLATFORMS.push({ x1: rx1, x2: rx2, z1: z - TOWER.rampW / 2, z2: z + TOWER.rampW / 2, yAt: function (px) { return PAD_Y + TOWER.height * clamp((rx2 - px) / TOWER.rampLen, 0, 1); } });
    TOWER.top = top;
  })();

  // push a point out of the colliders; returns true if it touched anything
  // Colliders and platforms may belong to a moving frame (a group with yaw + position): tests run in its local space.
  function frameLocal(f, x, z) { var c = Math.cos(f.rotation.y), s = Math.sin(f.rotation.y), dx = x - f.position.x, dz = z - f.position.z; return { x: dx * c - dz * s, z: dx * s + dz * c }; }
  function frameWorld(f, lx, lz) { var c = Math.cos(f.rotation.y), s = Math.sin(f.rotation.y); return { x: f.position.x + lx * c + lz * s, z: f.position.z - lx * s + lz * c }; }
  // Demolition: a bomb, shell or blast of atomic fire flattens the scenery inside its radius (houses, walls, trees, crates, lamps,
  // signs and the like), drops their colliders, throws debris and leaves a scorch mark. Landmarks, vehicles, characters and anything
  // a mission needs are left standing. Flattened scenery stays flat for the session; Mammoth Isle keeps its own persistent wreckage.
  var DEMOLISH_OK=/house|hut|cottage|cabin|shed|hangar|barn|stall|market|tent|wall|roof|fence|lamp|post|sign|crate|barrel|box|table|chair|rock|boulder|tree|trunk|canopy|palm|pine|bush|shrub|fern|log|stump|rubble|vat|rack|pipe|statue|pillar|column|totem|antenna|dish|window|door|chimney|awning|cactus|flower|moss|leaves|ivy|liana|bloom|understory|jungle|root|bone|skull|plank|shack|kiosk|booth|bin|cart|wagon|hedge|planter|flag|banner|pole|bench|stool|shelf|cabinet|sofa|bed|server|screen|tower/i;
  var DEMOLISH_KEEP=/dog|pup|pebble|ranger|villager|islander|mayor|portal|console|workbench|helm|wheel|lever|bell|gate|dock|pier|ramp|deck|bridge|platform|stair|bunker|terrain|isle|island|water|sky|sun|runway|pad|road|floor|ground|planet|moon|temple|pyramid|ship|raft|boat|plane|jet|rover|buggy|helicopter|motorcycle|atv|battle|godzilla|burrow|mound|tunnel|den|nest|egg|skywatch|castle|fortress|hotel|cinema|derby|track|arcade|lab floor|hull|gantry|rocket|launch|beam|bomb|shell|blast|scorch|debris|haze|mist|fall|lantern/i;
  var debris=[],scorches=[],scorchAt=0,debrisMat=new THREE.MeshStandardMaterial({color:0x4a4038,roughness:1}),scorchMat=new THREE.MeshBasicMaterial({color:0x14110e,transparent:true,opacity:.75,depthWrite:false});
  for(var di=0;di<40;di++){var dm=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),debrisMat);dm.visible=false;dm.castShadow=true;scene.add(dm);debris.push({mesh:dm,vel:new THREE.Vector3(),life:0,spin:0});}
  for(var si=0;si<30;si++){var sm=new THREE.Mesh(new THREE.CircleGeometry(1,16),scorchMat);sm.rotation.x=-Math.PI/2;sm.visible=false;sm.renderOrder=2;scene.add(sm);scorches.push(sm);}
  function demolishable(o){var n=o.name||'';if(!n||!DEMOLISH_OK.test(n)||DEMOLISH_KEEP.test(n)||o.userData.keep)return false;if(o===player.group)return false;for(var k in V)if(V[k]&&V[k].obj&&(V[k].obj.group===o||V[k].obj.group.parent===o))return false;return true;}
  // gun hits and small blasts dent the ground too: a scorch tilted to the slope, sized by the hit
  window.scorchGround=function(p,r){var ground=terrainH(p.x,p.z);if(ground<.2)return;if(typeof p.y==='number'&&p.y-ground>3)return;   /* a round that hits a wall or a deck high above the ground leaves no mark on the ground below */var sc=scorches[scorchAt%scorches.length];scorchAt++;sc.visible=true;sc.position.set(p.x,ground+.08,p.z);sc.scale.setScalar(Math.max(1,r));var gn=new THREE.Vector3(-(terrainH(p.x+1,p.z)-terrainH(p.x-1,p.z))/2,1,-(terrainH(p.x,p.z+1)-terrainH(p.x,p.z-1))/2).normalize();sc.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),gn);};
  // The camera's far plane is 900 m and the fog swallows everything well before that, so a scene-level group whose origin is more
  // than 2 km away cannot be seen: hiding it skips its whole subtree in the render and shadow passes (a third of the world from
  // the home base, nine tenths from the far islands). Only groups the culler hid itself are shown again, so a module that hides
  // something on purpose keeps it hidden.
  var FAR_CULL2=2000*2000,cullFrames=0;
  function cullFar(){if(++cullFrames<8)return;   /* the first frames draw everything once so every geometry is uploaded; culling from the start made arrivals hitch */
    var cx=camera.position.x,cz=camera.position.z,ch=scene.children;for(var i=0;i<ch.length;i++){var o=ch[i];if(!o.isGroup||o.children.length===0||o===player.group)continue;
      // a group holding a light is never hidden: the light count is baked into every shader, so hiding one recompiles them all (a one-second hitch)
      if(o.__hasLight===undefined){o.__hasLight=false;o.traverse(function(x){if(x.isLight)o.__hasLight=true;});}if(o.__hasLight)continue;
      var dx=o.position.x-cx,dz=o.position.z-cz,far=dx*dx+dz*dz>FAR_CULL2;if(far){if(o.visible){o.visible=false;o.__farCulled=true;}}else if(o.__farCulled){o.__farCulled=false;o.visible=true;}}}
  function demolish(p,r){var n=0,tmp=new THREE.Vector3(),box=new THREE.Box3();
    scene.children.forEach(function(o){
      if(!o.visible)return;
      if(o.isInstancedMesh){if(!demolishable(o))return;var m=new THREE.Matrix4(),hit=0;for(var i=0;i<o.count;i++){o.getMatrixAt(i,m);tmp.setFromMatrixPosition(m);if(Math.hypot(tmp.x-p.x,tmp.z-p.z)<r&&tmp.y>p.y-8&&tmp.y<p.y+40&&m.elements[0]!==0){m.makeScale(0,0,0);m.setPosition(tmp);o.setMatrixAt(i,m);hit++;for(var j=COLLIDERS.length-1;j>=0;j--){var tc=COLLIDERS[j];if(!tc.frame&&(tc.x2-tc.x1)<3&&(tc.z2-tc.z1)<3&&Math.abs((tc.x1+tc.x2)/2-tmp.x)<1.5&&Math.abs((tc.z1+tc.z2)/2-tmp.z)<1.5&&tmp.y>=tc.y1-1&&tmp.y<=tc.y2+40)COLLIDERS.splice(j,1);}}}if(hit){o.instanceMatrix.needsUpdate=true;n+=hit;}return;}
      if(!(o.isMesh||o.isGroup)||!demolishable(o))return;
      o.getWorldPosition(tmp);if(Math.hypot(tmp.x-p.x,tmp.z-p.z)>r+8)return;
      box.setFromObject(o);if(box.isEmpty())return;var size=box.getSize(new THREE.Vector3());if(Math.max(size.x,size.y,size.z)>26)return;
      var cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2,near=Math.hypot(Math.max(0,Math.abs(p.x-cx)-size.x/2),Math.max(0,Math.abs(p.z-cz)-size.z/2));
      if(near>r||box.max.y<p.y-6||box.min.y>p.y+14)return;
      o.visible=false;o.userData.demolished=true;n++;
      for(var i=COLLIDERS.length-1;i>=0;i--){var cb=COLLIDERS[i];if(cb.frame||cb.keep)continue;var ccx=(cb.x1+cb.x2)/2,ccz=(cb.z1+cb.z2)/2;if(ccx>=box.min.x-.5&&ccx<=box.max.x+.5&&ccz>=box.min.z-.5&&ccz<=box.max.z+.5&&cb.y2>box.min.y-.5&&cb.y1<box.max.y+.5&&(cb.x2-cb.x1)<30&&(cb.z2-cb.z1)<30)COLLIDERS.splice(i,1),colliderGen++;}
    });
    var ground=Math.max(terrainH(p.x,p.z),0);
    for(var i=0;i<Math.min(16,6+n*2);i++){var d=debris[(scorchAt*16+i)%debris.length],a=Math.random()*Math.PI*2,sp=4+Math.random()*9;d.mesh.visible=true;d.mesh.position.set(p.x+Math.cos(a)*1.5,ground+1+Math.random()*2,p.z+Math.sin(a)*1.5);d.mesh.scale.setScalar(.6+Math.random()*1.4);d.vel.set(Math.cos(a)*sp,6+Math.random()*9,Math.sin(a)*sp);d.life=2.2+Math.random();d.spin=(Math.random()-.5)*8;}
    if(ground>.2){var sc=scorches[scorchAt%scorches.length];scorchAt++;sc.visible=true;sc.position.set(p.x,ground+.08,p.z);sc.scale.setScalar(Math.max(3,r*.6));
      // lie on the slope instead of floating off it: tilt the disc to the ground's normal
      var gn=new THREE.Vector3(-(terrainH(p.x+1,p.z)-terrainH(p.x-1,p.z))/2,1,-(terrainH(p.x,p.z+1)-terrainH(p.x,p.z-1))/2).normalize();sc.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),gn);}
    return n;}
  function updateDebris(dt){debris.forEach(function(d){if(!d.mesh.visible)return;d.life-=dt;d.vel.y-=22*dt;d.mesh.position.addScaledVector(d.vel,dt);d.mesh.rotation.x+=d.spin*dt;d.mesh.rotation.z+=d.spin*.7*dt;var g=terrainH(d.mesh.position.x,d.mesh.position.z);if(d.mesh.position.y<g+.25){d.mesh.position.y=g+.25;d.vel.set(d.vel.x*.5,-d.vel.y*.3,d.vel.z*.5);}if(d.life<=0)d.mesh.visible=false;});}
  // A vehicle that runs into a wall or railing glances off it (or bounces straight back from a head-on hit) instead of grinding to a halt against it.
  function bounceOff(v, before, after) {
    var px = after.x - before.x, pz = after.z - before.z, n = Math.hypot(px, pz); if (n < 1e-5) { v.v *= 0.5; return; }
    px /= n; pz /= n; var f = fwd(v.theta), dot = f.x * px + f.z * pz, dir = v.v >= 0 ? 1 : -1;
    if (dot * dir >= 0) return;
    var rx = f.x - 2 * dot * px, rz = f.z - 2 * dot * pz, turn = Math.acos(clamp(f.x * rx + f.z * rz, -1, 1));
    if (turn > 1.9) { v.v = -v.v * 0.35; } else { v.theta = Math.atan2(-rz, rx); v.v *= 0.6; }
    after.x += px * 0.25; after.z += pz * 0.25;
  }
  // Static colliders live in a 24 m grid so a probe only looks at the boxes around it (there are thousands now); moving ones
  // (deck-mounted `frame` boxes and the `keep` feet of the big monsters) are few and are checked every time. The grid is rebuilt
  // whenever the collider list changes (demolition splices boxes out, modules push new ones).
  var CELL=24,grid=null,gridLen=-1,gridGen=-1,colliderGen=0,dynamic=[];
  function cellKey(cx,cz){return (cx+2048)*8192+(cz+2048);}
  // frame-mounted colliders (bridge rails, decks, ramps, lifts) are grouped by frame with a bounding radius, so a probe far from a
  // frame skips all of its boxes with one distance check instead of testing a thousand railings every call
  var frameGroups=[];
  function buildGrid(){grid=new Map();dynamic=[];frameGroups=[];var byFrame=new Map();for(var i=0;i<COLLIDERS.length;i++){var c=COLLIDERS[i];if(c.frame){var fg=byFrame.get(c.frame);if(!fg){fg={frame:c.frame,list:[],radius:0};byFrame.set(c.frame,fg);frameGroups.push(fg);}fg.list.push(c);fg.radius=Math.max(fg.radius,Math.hypot(Math.max(Math.abs(c.x1),Math.abs(c.x2)),Math.max(Math.abs(c.z1),Math.abs(c.z2))));continue;}if(c.keep){dynamic.push(c);continue;}
      var x1=Math.floor((c.x1-4)/CELL),x2=Math.floor((c.x2+4)/CELL),z1=Math.floor((c.z1-4)/CELL),z2=Math.floor((c.z2+4)/CELL);if(x2-x1>400||z2-z1>400){dynamic.push(c);continue;}
      for(var cx=x1;cx<=x2;cx++)for(var cz=z1;cz<=z2;cz++){var k=cellKey(cx,cz),list=grid.get(k);if(!list){list=[];grid.set(k,list);}list.push(c);}}
    gridLen=COLLIDERS.length;gridGen=colliderGen;}
  function collideOne(c,p,r,y1,y2){var px=p.x,pz=p.z,ly1=y1,ly2=y2;
    if(c.frame){var l=frameLocal(c.frame,p.x,p.z);px=l.x;pz=l.z;ly1-=c.frame.position.y;ly2-=c.frame.position.y;}
    if(ly2<=c.y1||ly1>=c.y2)return false;
    var ox=Math.min(px-(c.x1-r),(c.x2+r)-px),oz=Math.min(pz-(c.z1-r),(c.z2+r)-pz);
    if(ox<=0||oz<=0)return false;
    if(ox<oz)px+=(px<(c.x1+c.x2)/2)?-ox:ox;else pz+=(pz<(c.z1+c.z2)/2)?-oz:oz;
    if(c.frame){var w=frameWorld(c.frame,px,pz);p.x=w.x;p.z=w.z;}else{p.x=px;p.z=pz;}
    return true;}
  // every collider whose grid cell the segment a→b passes near, plus the moving ones (used by the camera's wall clip)
  function collidersAlong(a,b){if(!grid||gridLen!==COLLIDERS.length||gridGen!==colliderGen)buildGrid();var out=dynamic.slice(),seen=new Set(),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},half=Math.hypot(a.x-b.x,a.z-b.z)/2;for(var fi=0;fi<frameGroups.length;fi++){var fg=frameGroups[fi],fp=fg.frame.position;if(Math.hypot(mid.x-fp.x,mid.z-fp.z)<=fg.radius+half+3)for(var k=0;k<fg.list.length;k++)out.push(fg.list[k]);}var x1=Math.floor((Math.min(a.x,b.x)-2)/CELL),x2=Math.floor((Math.max(a.x,b.x)+2)/CELL),z1=Math.floor((Math.min(a.z,b.z)-2)/CELL),z2=Math.floor((Math.max(a.z,b.z)+2)/CELL);
    for(var cx=x1;cx<=x2;cx++)for(var cz=z1;cz<=z2;cz++){var list=grid.get(cellKey(cx,cz));if(list)for(var i=0;i<list.length;i++){var c=list[i];if(!seen.has(c)){seen.add(c);out.push(c);}}}return out;}
  function collide(p, r, y1, y2) {
    if(!grid||gridLen!==COLLIDERS.length||gridGen!==colliderGen)buildGrid();
    var hit=false;
    for(var i=0;i<dynamic.length;i++)if(collideOne(dynamic[i],p,r,y1,y2))hit=true;
    for(var fi=0;fi<frameGroups.length;fi++){var fg=frameGroups[fi],fp=fg.frame.position;if(Math.hypot(p.x-fp.x,p.z-fp.z)>fg.radius+r+3)continue;for(var i=0;i<fg.list.length;i++)if(collideOne(fg.list[i],p,r,y1,y2))hit=true;}
    var x1=Math.floor((p.x-r)/CELL),x2=Math.floor((p.x+r)/CELL),z1=Math.floor((p.z-r)/CELL),z2=Math.floor((p.z+r)/CELL);
    for(var cx=x1;cx<=x2;cx++)for(var cz=z1;cz<=z2;cz++){var list=grid.get(cellKey(cx,cz));if(list)for(var i=0;i<list.length;i++)if(collideOne(list[i],p,r,y1,y2))hit=true;}
    return hit;
  }
  function platformY(x, z, curY) {
    var y = -1e9;
    for (var i = 0; i < PLATFORMS.length; i++) {
      var pl = PLATFORMS[i], px = x, pz = z, off = 0;
      if (pl.frame) { var l = frameLocal(pl.frame, x, z); px = l.x; pz = l.z; off = pl.frame.position.y; }
      if (px < pl.x1 || px > pl.x2 || pz < pl.z1 || pz > pl.z2) continue;
      var py = pl.yAt(px, pz) + off;
      if (curY >= py - 1.0 && py > y) y = py;
    }
    return y;
  }
  function buildingAt(x, z) {
    for (var i = 0; i < BUILDINGS.length; i++) {
      var b = BUILDINGS[i];
      if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) return b;
    }
    return null;
  }

  // NPC rangers at the base
  var npcs = [];
  [[-12, 4, 2.2], [-8, 18, 0.6], [-26, -2, 3.1], [TOWER.x - 1, TOWER.z + 1, 2.6, TOWER.top]].forEach(function (p, i) {
    var r = buildRanger({ suit: i === 1 ? 0x2a8fa8 : 0x3ea8c8, rifle: false });
    r.group.position.set(p[0], p[3] || PAD_Y, p[1]); r.group.rotation.y = p[2];
    scene.add(r.group); npcs.push({ r: r, base: p[2], patrol: i === 1 });
  });

  // Gnardogs
  var gnardogs = [];
  var VARIANTS = [
    { name: 'Gnardog Brute', color: 0x4a4e6a, dark: 0x2a2c40, scale: 2.3 },
    { name: 'Gnardog Howler', color: 0x8a4a3a, dark: 0x4a2620, scale: 2.0 },
    { name: 'Gnardog Brute', color: 0x3a3450, dark: 0x1e1a30, scale: 2.5 }
  ];
  (function spawnGnardogs() {
    for (var placed=0;placed<9;placed++) {
      var a=placed/9*Math.PI*2,ring=placed%2?22:15;
      var x=GNARDOG_CAMP.x+Math.cos(a)*ring,z=GNARDOG_CAMP.z+Math.sin(a)*ring;
      var v=VARIANTS[placed%VARIANTS.length];
      var dog=buildGnardog({color:v.color,dark:v.dark,scale:v.scale});
      dog.name=v.name;dog.group.position.set(x,terrainH(x,z),z);dog.theta=a+Math.PI;
      dog.target=null;dog.speed=0;dog.alert=0;dog.walk=Math.random()*6;dog.packIndex=placed;
      scene.add(dog.group);gnardogs.push(dog);
    }
    var alpha = buildGnardog({ color: 0x1e1a2e, dark: 0x0e0c18, scale: 4.2, light: true });
    alpha.name = 'Gnardog Alpha'; alpha.isAlpha = true;
    alpha.group.position.set(GNARDOG_CAMP.x, terrainH(GNARDOG_CAMP.x,GNARDOG_CAMP.z), GNARDOG_CAMP.z);
    alpha.theta = Math.PI;alpha.target=null;alpha.speed=0;alpha.alert=0;alpha.walk=0;alpha.packIndex=9;
    scene.add(alpha.group); gnardogs.push(alpha);
  })();

  // Vehicles
  var buggy = buildBuggy(); buggy.group.position.set(16, PAD_Y, 6); scene.add(buggy.group);
  var rover=buildRover();rover.group.position.set(-8,PAD_Y,-4);rover.group.rotation.y=Math.PI/2;scene.add(rover.group);
  var boat = buildBoat();
  var plane = buildPlane(); plane.group.position.set(0, PAD_Y + 0.04, 20); plane.group.rotation.y=Math.PI/2; scene.add(plane.group);

  var homeDock=window.createCoveredDock({THREE:THREE,scene:scene,home:HOME,platforms:PLATFORMS,colliders:COLLIDERS});
  boat.group.position.set(homeDock.berth.x,SEA+.12,homeDock.berth.z);
  boat.theta=-Math.PI/2;boat.group.rotation.y=boat.theta;scene.add(boat.group);

  var V = {
    rover:{kind:'rover',obj:rover,theta:Math.PI/2,v:0,name:'Mars Rover',enterR:7,craneOpen:false,craneBlend:0},
    buggy: { kind: 'buggy', obj: buggy, theta: -Math.PI / 2, v: 0, name: 'Buggy', enterR: 5 },
    boat: { kind: 'boat', obj: boat, theta: boat.theta, v: 0, name: 'Cove Runner', enterR: 7 },
    plane: { kind: 'plane', obj: plane, theta: Math.PI / 2, v: 0, pitch: 0, roll: 0, grounded: true, throttle:0, heave:0, name: 'Cove Hopper', enterR: 6 }
  };
  V.boat.home = { x: boat.group.position.x, z: boat.group.position.z, theta: V.boat.theta };
  plane.group.rotation.order = 'YZX';
  buggy.group.rotation.order = 'YZX';
  boat.group.rotation.order = 'YZX';

  // Player
  var player = buildRanger({ suit: 0x3ea8c8, rifle: false });
  player.group.position.set(4, PAD_Y, 4);
  player.theta = Math.PI;
  scene.add(player.group);
  var P = { mode: 'foot', vehicle: null, x: 4, z: 4, y: PAD_Y, theta: Math.PI, moving: 0, swim: false };

  /* ────────────────────────────────────────────────────────────────
     Input
  ──────────────────────────────────────────────────────────────── */
  var keys = {};
  var pressed = {};
  var CAPTURE = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1 };
  window.addEventListener('keydown', function (e) {
    if (e.code in CAPTURE || /^Key[WASDECRVF]$/.test(e.code) || /^Digit[12345]$/.test(e.code)) e.preventDefault();
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  // Mouse look, the way Dog Dash 1 does it: click locks the cursor, raw movement accumulates and is
  // applied once per frame at a fixed sensitivity. Drag is the fallback where the lock is refused.
  var SENS = 0.002;
  // Where the cursor cannot be captured (sandboxed embeds), "free look" takes over after a click:
  // mouse movement turns the view with nothing held, and pushing the cursor toward a screen edge
  // keeps turning that way. Esc frees the cursor so the panels can be used.
  var MOUSE = { dx: 0, dy: 0, unavailable: false, free: false, nx: 0, ny: 0, attempt: -1 };
  var cam = { yaw: Math.PI, pitch: 0.0, dist: 9, userYaw: 0, lastDrag: -10 };
  var view = { fp: true };
  var drag = null;
  var focusEl = document.getElementById('focus');
  function locked() { return document.pointerLockElement === canvas; }
  function showHint(t) { focusEl.textContent = t; focusEl.classList.remove('hide'); }
  function hideHint() { focusEl.classList.add('hide'); }
  function setFree(on) {
    MOUSE.free = on;
    canvas.style.cursor = on ? 'none' : '';
    if (on) hideHint(); else if (!isTouch) showHint('Click to look with the mouse · Esc to free the cursor');
  }
  function lockPointer() {
    if (isTouch || MOUSE.unavailable || locked() || !canvas.requestPointerLock) return;
    MOUSE.attempt = now;
    try { var p = canvas.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (err) { lockRefused(); }
  }
  // Browsers refuse a capture for a second or so after Esc released the last one, and a busy frame can delay the answer;
  // neither means capture is impossible, so only give up after several refusals in a row and keep retrying on clicks.
  function lockRefused() {
    MOUSE.attempt = -1; MOUSE.fails = (MOUSE.fails || 0) + 1;
    if (MOUSE.fails < 4) { if (!isTouch) showHint('Click again to capture the mouse'); return; }
    if (MOUSE.unavailable) return;
    MOUSE.unavailable = true;
    setFree(true);
    message('Cursor capture is blocked here, so the mouse steers the view directly. Esc frees the cursor', 4500);
  }
  canvas.addEventListener('pointerdown', function (e) {
    canvas.focus();
    drag = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (e.pointerType === 'mouse') { if (MOUSE.unavailable) { setFree(true); if (now - (MOUSE.lastTry || -9) > 2) { MOUSE.lastTry = now; MOUSE.unavailable = false; lockPointer(); } } else lockPointer(); }
    if (isTouch) hideHint();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (locked()) return;
    if (MOUSE.free) {
      MOUSE.dx += e.movementX; MOUSE.dy += e.movementY;
      MOUSE.nx = (e.clientX / window.innerWidth) * 2 - 1; MOUSE.ny = (e.clientY / window.innerHeight) * 2 - 1;
      return;
    }
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    MOUSE.dx += dx * 2.5; MOUSE.dy += dy * 2.5;
  });
  canvas.addEventListener('pointerleave', function () { MOUSE.nx = 0; MOUSE.ny = 0; });
  document.addEventListener('mousemove', function (e) {
    if (!locked()) return;
    MOUSE.dx += e.movementX; MOUSE.dy += e.movementY;
  });
  canvas.addEventListener('pointerup', function () { drag = null; });
  canvas.addEventListener('pointercancel', function () { drag = null; });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist = clamp(cam.dist * (1 + e.deltaY * 0.001), 3, 40); }, { passive: false });
  document.addEventListener('pointerlockchange', function () {
    if (locked()) { MOUSE.unavailable = false; MOUSE.fails = 0; MOUSE.attempt = -1; hideHint(); }
    else if (!isTouch && !MOUSE.unavailable) showHint('Click to capture the mouse');
    MOUSE.dx = 0; MOUSE.dy = 0;
  });
  document.addEventListener('pointerlockerror', lockRefused);
  window.addEventListener('keydown', function (e) { if (e.code === 'Escape' && MOUSE.free) setFree(false); });
  function applyLook(dt) {
    // a lock request that never answers is a refusal too
    if (MOUSE.attempt >= 0 && !locked() && now - MOUSE.attempt > 2.0) { MOUSE.attempt = -1; lockRefused(); }
    var lim = Math.PI / 2.5;
    var lo = view.fp ? -lim : 0.02, hi = view.fp ? lim : 1.25;
    if (MOUSE.free && !cast.on) {
      var ex = Math.abs(MOUSE.nx) > 0.7 ? Math.sign(MOUSE.nx) * Math.pow((Math.abs(MOUSE.nx) - 0.7) / 0.3, 2) : 0;
      var ey = Math.abs(MOUSE.ny) > 0.72 ? Math.sign(MOUSE.ny) * Math.pow((Math.abs(MOUSE.ny) - 0.72) / 0.28, 2) : 0;
      if (ex || ey) { cam.userYaw -= ex * 2.2 * dt; cam.pitch = clamp(cam.pitch + ey * 1.1 * dt, lo, hi); cam.lastDrag = now; }
    }
    if (MOUSE.dx === 0 && MOUSE.dy === 0) return;
    cam.userYaw -= MOUSE.dx * SENS;
    cam.pitch = clamp(cam.pitch + MOUSE.dy * SENS, lo, hi);
    cam.lastDrag = now;
    MOUSE.dx = 0; MOUSE.dy = 0;
  }

  var crosshair = document.getElementById('crosshair');
  function setView(fp, quiet) {
    view.fp = fp;
    cam.pitch = fp ? clamp(cam.pitch, -Math.PI / 2.5, Math.PI / 2.5) : clamp(cam.pitch, 0.02, 1.25);
    if(fp&&(P.mode==='plane'||P.mode==='rover'))cam.pitch=0;
    if (crosshair) crosshair.hidden = !fp;
    player.group.visible = !fp && P.mode === 'foot';
    for (var k in V) V[k].obj.pilot.visible = !fp && P.vehicle === V[k];
    if (!quiet) message(fp ? 'First person' : 'Third person', 900);
  }

  // Touch buttons map onto key codes
  var isTouch = window.matchMedia('(pointer: coarse)').matches && ('ontouchstart' in window);
  if (isTouch) document.body.classList.add('touch');
  document.querySelectorAll('#touch button').forEach(function (b) {
    var code = b.getAttribute('data-key');
    function down(e) { e.preventDefault(); if (!keys[code]) pressed[code] = true; keys[code] = true; b.classList.add('on'); hideHint(); }
    function up(e) { e.preventDefault(); keys[code] = false; b.classList.remove('on'); }
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  });

  /* ────────────────────────────────────────────────────────────────
     HUD
  ──────────────────────────────────────────────────────────────── */
  var modeEl = document.getElementById('mode'), speedEl = document.getElementById('speed'), keysEl = document.getElementById('keys');
  var msgEl = document.getElementById('message'), msgTimer = 0;
  function message(t, ms) { msgEl.textContent = t; msgEl.classList.add('show'); clearTimeout(msgTimer); msgTimer = setTimeout(function () { msgEl.classList.remove('show'); }, ms || 2600); }
  var KEYS = {
    jetski:[['W / S','throttle, reverse'],['A / D','steer and lean'],['Shift','brake'],['V','rider view'],['E','step off'],['R','return to the pier']],
    ship:[['W / S','ahead / astern'],['A / D','rudder'],['Shift','all stop'],['V','bridge view'],['E','leave the helm'],['R','return to the berth']],
    helicopter:[['W / S','forward / reverse'],['A / D','turn'],['Space / Shift','ascend / descend'],['V','cockpit'],['E','exit when landed'],['R','return to base']],
    foot: [['W A S D', 'walk'], ['Shift', 'sprint'], ['Mouse', 'look around'], ['V', 'change view'], ['E', 'interact / enter vehicle'], ['F', 'fire an equipped blaster'], ['Q', 'switch hot / cold water'], ['1 2 3 4 5 6 7 8', 'buggy, boat, plane, bike, rover, helicopter, jet, gunship'], ['9 0', 'use crafted items'], ['C', 'cast gallery']],
    buggy: [['W / S', 'throttle, reverse'], ['A / D', 'steer'], ['Space', 'handbrake'], ['Mouse', 'look around'], ['V', 'first person'], ['E', 'get out']],
    motorcycle: [['W / S', 'throttle, reverse'], ['A / D', 'steer and lean'], ['Space', 'jump'], ['Shift', 'brake'], ['Mouse', 'look around'], ['V', 'helmet view'], ['E', 'get off']],
    rover:[['W / S','drive, reverse'],['A / D','steer'],['Shift','brake'],['Space','deploy / stow crane when stopped'],['V','cockpit view'],['E','get out'],['R','reset to runway']],
    boat: [['W / S', 'throttle, reverse'], ['A / D', 'steer'], ['Shift', 'slow docking'], ['Mouse', 'look around'], ['V', 'first person'], ['E', 'get out at the shore'], ['R', 'return to the home dock']],
    plane: [['Space / Shift', 'power up / down; brake on ground'], ['S / W', 'pull up, push down'], ['A / D', 'bank'], ['Mouse', 'look around'], ['V', 'cockpit view'], ['E', 'get out (on the ground)'], ['R', 'reset to runway']],
    cast: [['← →', 'next character'], ['C', 'back to the world']]
  };
  var modeNames = { jetski:'Jetski', ship:'Cruise ship', helicopter:'Helicopter', foot: 'On foot', buggy: 'Buggy', motorcycle:'Motorcycle', rover:'Mars Rover', boat: 'Boat', plane: 'Plane', cast: 'Cast' };
  function setHUD(mode) {
    modeEl.textContent = modeNames[mode];
    document.getElementById('t-a').textContent=mode==='rover'?'Crane':mode==='motorcycle'?'Jump':mode==='helicopter'?'Ascend':mode==='plane'?'Power +':'▲';
    document.getElementById('t-b').textContent=mode==='motorcycle'||mode==='rover'?'Brake':mode==='boat'?'Dock':mode==='helicopter'?'Descend':mode==='plane'?'Power −':'▼';
    keysEl.innerHTML = '';
    KEYS[mode].forEach(function (k) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      k[0].split(' ').forEach(function (key, i, arr) { var kb = document.createElement('kbd'); kb.textContent = key; if (key === '/' || key === ',') { dt.appendChild(document.createTextNode(key + ' ')); return; } dt.appendChild(kb); });
      dd.textContent = k[1]; keysEl.appendChild(dt); keysEl.appendChild(dd);
    });
  }
  setHUD('foot');
  var flightEl=document.createElement('div');flightEl.id='flight-status';flightEl.hidden=true;flightEl.style.cssText='position:fixed;bottom:100px;left:50%;transform:translateX(-50%);padding:8px 12px;border-radius:12px;background:#142c38dc;color:#fff3d1;font:14px system-ui;pointer-events:none;white-space:nowrap';document.body.appendChild(flightEl);

  // Five-heart vitality display, styled after DogDash 1's orange WOOF meter.
  var heartEls=Array.prototype.slice.call(document.querySelectorAll('#hearts span'));
  var heartBox=document.getElementById('hearts'),damageFlash=document.getElementById('damage-flash');
  var health={value:5,max:5,hurtUntil:0,downUntil:0};
  function updateHealthHUD() {
    heartEls.forEach(function(el,i){el.classList.toggle('full',i<health.value);});
    heartBox.setAttribute('aria-label',health.value+' of '+health.max+' hearts');
  }
  function healPlayer(amount) {
    var before=health.value;health.value=Math.min(health.max,health.value+amount);updateHealthHUD();
    if(health.value>before)message('Heart restored!',1500);
  }
  function damagePlayer(amount,source,why) {
    if(now<health.hurtUntil||health.downUntil||window.DOGDASH_CAMERA_HOOK)return false;   // nobody gets hurt while watching a show
    health.value=Math.max(0,health.value-amount);health.hurtUntil=now+1.15;updateHealthHUD();sfxHit();
    damageFlash.classList.add('on');setTimeout(function(){damageFlash.classList.remove('on');},180);
    if(source&&P.mode==='foot'){
      // Knockback moves in short steps and stops at walls, so a hit beside a wall never pushes the player through it.
      var dx=P.x-source.x,dz=P.z-source.z,d=Math.hypot(dx,dz)||1;for(var step=0;step<8;step++){var kb={x:P.x+dx/d*.25,z:P.z+dz/d*.25};if(collide(kb,.35,P.y+.2,P.y+1.7))break;P.x=kb.x;P.z=kb.z;}
    }
    if(health.value<=0){
      if(P.vehicle)exitVehicle();health.downUntil=now+2.4;player.group.visible=false;
      message('Your friends carry you somewhere safe…',2400);
    } else message(why||'Careful! Give an untamed Gnardog some space.',1800);
    return true;
  }
  function updateHealth() {
    if(!health.downUntil||now<health.downUntil)return;
    health.downUntil=0;health.value=health.max;updateHealthHUD();
    var checkpoint=expeditions&&expeditions.checkpoint&&expeditions.checkpoint()||(expeditions&&expeditions.isZombie()?{x:207,z:280}:expeditions&&expeditions.isStorm()?{x:-302,z:270}:wild&&wild.isActive()?wild.checkpoint():rescue&&rescue.isActive()?{x:GNARDOG_CAMP.x+48,z:GNARDOG_CAMP.z}:{x:4,z:4});
    P.mode='foot';P.vehicle=null;P.x=checkpoint.x;P.z=checkpoint.z;P.y=checkpoint.y===undefined?terrainH(P.x,P.z):checkpoint.y;P.moving=0;
    player.group.position.set(P.x,P.y,P.z);player.group.visible=!view.fp;setHUD('foot');
    message('Back on your feet with five hearts.',2600);
  }
  updateHealthHUD();

  /* ────────────────────────────────────────────────────────────────
     Cast gallery
  ──────────────────────────────────────────────────────────────── */
  var castEl = document.getElementById('cast'), castName = document.getElementById('cast-name'), castNote = document.getElementById('cast-note');
  var cast = { on: false, idx: 0, prevMode: 'foot', angle: 0 };
  var CAST = [];
  function buildCastList() {
    var alpha = gnardogs.filter(function (d) { return d.isAlpha; })[0];
    var brute = gnardogs.filter(function (d) { return d.name === 'Gnardog Brute'; })[0];
    var howler = gnardogs.filter(function (d) { return d.name === 'Gnardog Howler'; })[0];
    CAST = [
      { name: 'Gnardog Brute', note: 'The line infantry of the invasion. Twice a house in height, spiked collar, glowing eyes. Proportions pushed: head and paws oversized so it reads as a dog at any distance.', obj: brute.group, r: 16, h: 6 },
      { name: 'Gnardog Alpha', note: 'The pack leader, roughly twice a Brute. Near-black coat with an ember glow from the eyes. Stands on the island summit and howls to the fleet.', obj: alpha.group, r: 30, h: 12 },
      { name: 'Gnardog Howler', note: 'Lighter and faster, rust-red, a scout that calls the pack when it spots humans.', obj: howler.group, r: 14, h: 5 },
      { name: 'Ranger', note: 'The human defender. Teal pressure suit, orange boots and belt, a lit visor. Head scaled up about fifteen percent, which is the stylized-realism tell.', obj: player.group, r: 4, h: 1.4 },
      { name: 'Buggy', note: 'Orange, chunky, a roll cage and fat tyres. Built for the beaches and grass slopes of the island.', obj: buggy.group, r: 8, h: 1.5 },
      { name: 'Boat', note: 'White hull, orange waterline, a lit cabin. Rides the swell and runs aground if you push it onto the sand.', obj: boat.group, r: 10, h: 1.8 },
      { name: 'Plane', note: 'Orange-and-white prop plane. Needs the runway to take off, and a gentle descent to land.', obj: plane.group, r: 12, h: 1.5 }
    ];
  }
  function enterCast() {
    if (!CAST.length) buildCastList();
    cast.on = true; cast.prevMode = P.mode; cast.angle = 0;
    castEl.classList.add('show'); setHUD('cast'); showCast();
  }
  function exitCast() { cast.on = false; castEl.classList.remove('show'); setHUD(P.mode); }
  function showCast() {
    var c = CAST[cast.idx]; castName.textContent = c.name; castNote.textContent = c.note;
  }

  /* ────────────────────────────────────────────────────────────────
     Vehicle entering / exiting
  ──────────────────────────────────────────────────────────────── */
  function nearestVehicle() {
    var best = null, bd = 1e9;
    for (var k in V) {
      var v = V[k], p = v.obj.group.position, dx = p.x - P.x, dz = p.z - P.z, d = Math.sqrt(dx * dx + dz * dz);
      if(v.obj.group.visible===false)continue;
      if (Math.abs(P.y-p.y)<5 && d < v.enterR && d < bd) { best = v; bd = d; }
    }
    return best;
  }
  function enterVehicle(v) {
    if (v.locked) { message(v.lockNote || 'That vehicle is locked for now.', 3200); return; }
    P.mode = v.kind; P.vehicle = v;
    player.group.visible = false; v.obj.pilot.visible = !view.fp;
    cam.userYaw = 0; cam.dist = v.obj.camDist ? v.obj.camDist : v.kind === 'helicopter' ? 20 : v.kind === 'rover' ? 19 : v.kind === 'plane' ? 24 : v.kind === 'boat' ? 16 : v.kind==='motorcycle'?10:12;
    if((v.kind==='plane'||v.kind==='rover')&&view.fp)cam.pitch=0;
    setHUD(v.kind); message(v.name + ' — ' + (v.kind === 'ship' || v.kind === 'jetski' ? 'W ahead, S astern, A/D steer' : v.kind === 'helicopter' ? 'Space rises; Shift descends; WASD flies' : v.kind === 'plane' ? 'Space adds power; S lifts the nose' : 'W to go'), 2400);
  }
  function exitVehicle() {
    var v = P.vehicle; if (!v) return;
    if ((v.kind === 'plane'||v.kind==='helicopter') && !v.grounded) { message('Land first', 1500); return; }
    if(v.kind==='motorcycle'&&v.airborne){message('Land before getting off',1500);return;}
    var side = fwd(v.theta + Math.PI / 2).multiplyScalar(v.kind === 'boat'||v.kind==='rover' ? 3.5 : 2.5);
    P.x = v.obj.group.position.x + side.x; P.z = v.obj.group.position.z + side.z;
    if(v.kind==='boat'){var landing=null,best=Infinity;for(var radius=3;radius<=11;radius+=1)for(var j=0;j<32;j++){var angle=j/32*Math.PI*2,lx=v.obj.group.position.x+Math.cos(angle)*radius,lz=v.obj.group.position.z+Math.sin(angle)*radius,lh=Math.max(terrainH(lx,lz),platformY(lx,lz,6)),pt={x:lx,z:lz};if(lh>.15&&lh<6&&!collide(pt,.4,lh+.1,lh+1.8)&&radius<best){landing=pt;best=radius;}}if(landing){P.x=landing.x;P.z=landing.z;P.y=Math.max(terrainH(P.x,P.z),platformY(P.x,P.z,6));}v.v=0;}
    if(v.kind==='rover'){var exitPoint=null;for(var d=3;d<=5&&!exitPoint;d+=.5)for(var sign of [-1,1]){var lateral=fwd(v.theta-Math.PI/2).multiplyScalar(d*sign),q={x:v.obj.group.position.x+lateral.x,z:v.obj.group.position.z+lateral.z},floor=drivingH(q.x,q.z);if(floor>-.5&&!collide(q,.4,floor+.1,floor+1.8)){exitPoint=q;P.y=floor;break;}}if(!exitPoint){message('Move to a clear spot before getting out',1800);return;}P.x=exitPoint.x;P.z=exitPoint.z;v.v=0;}
    if(v.obj.exitSpot){var helm=v.obj.exitSpot();P.x=helm.x;P.z=helm.z;P.y=helm.y;v.v=0;}
    P.mode = 'foot'; P.vehicle = null; v.obj.pilot.visible = false; player.group.visible = !view.fp;
    P.theta = v.theta; cam.userYaw = 0; cam.dist = 9;
    setHUD('foot');
  }
  function teleportTo(v) {
    if (P.vehicle) { P.vehicle.obj.pilot.visible = false; }
    P.mode = 'foot'; P.vehicle = null;
    enterVehicle(v);
  }
  function resetPlane() {
    var v = V.plane; v.theta = Math.PI / 2; v.v = 0; v.pitch = 0; v.roll = 0; v.grounded = true;
    v.throttle=0;v.heave=0;v.pitchRate=0;v.obj.group.position.set(0,PAD_Y+.04,20);
    v.obj.group.rotation.set(0,v.theta,0);v.obj.animate(v,.1,0,0,-.04);
  }

  /* ────────────────────────────────────────────────────────────────
     Simulation
  ──────────────────────────────────────────────────────────────── */
  var now = 0, lastNoGunMsg = -99;
  function axis() {
    var ix = 0, iy = 0;
    if (keys.KeyW || keys.ArrowUp) iy += 1;
    if (keys.KeyS || keys.ArrowDown) iy -= 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    return { x: ix, y: iy };
  }

  function updateHelicopter(v,dt){
    var a=axis(),p=v.obj.group.position,up=(keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0);
    // hold X for turbo: four times the forward speed (the plain helicopter then outruns the Blackbird) and double the climb
    var turbo=keys.KeyX?1:0;v.theta-=a.x*dt*1.15;v.v+=(a.y*(v.obj.maxSpeed||32)*(turbo?4:1)-v.v)*Math.min(1,dt*(turbo?1.2:2));v.vertical+=(up*(v.obj.vertSpeed||17)*(turbo?2:1)-v.vertical)*Math.min(1,dt*3);
    var dir=fwd(v.theta),nx=p.x+dir.x*v.v*dt,nz=p.z+dir.z*v.v*dt,ny=p.y+v.vertical*dt;
    var floor=Math.max(terrainH(nx,nz),platformY(nx,nz,p.y),.3)+.12;
    var q={x:nx,z:nz};var blocked=collide(q,2,ny+.15,ny+3.7);
    if(!blocked&&Math.hypot(nx,nz)<TRAVEL_LIMIT){p.x=nx;p.z=nz;}else v.v=0;
    // The tower has a solid roof: approaching from below cannot fly through it.
    if(p.x>118&&p.x<172&&p.z>8&&p.z<62&&p.y<expeditions.world.roof-1&&ny>expeditions.world.roof-1)ny=expeditions.world.roof-1;
    p.y=Math.max(floor,Math.min(480,ny));v.grounded=p.y<=floor+.03;v.obj.group.rotation.set(0,v.theta,0);
    if(v.obj.animate)v.obj.animate(dt,true);
    return Math.abs(v.v)*3.6;
  }

  function updateFoot(dt) {
    if(now<petUntil||health.downUntil)return 0;
    if(expeditions&&expeditions.world.updatePlayer(dt))return 0;
    if(home&&home.updatePlayer(dt))return 0;
    var a = axis();
    var camF = fwd(cam.yaw), camR = fwd(cam.yaw - Math.PI / 2);
    var mx = camF.x * a.y + camR.x * a.x, mz = camF.z * a.y + camR.z * a.x;
    var len = Math.sqrt(mx * mx + mz * mz);
    var th = Math.max(terrainH(P.x, P.z), platformY(P.x, P.z, P.y));
    P.swim = th < -1.1;
    var speed = P.swim ? 2.6 : (keys.ShiftLeft || keys.ShiftRight) ? (isDog() ? 12.5 : 10) : (isDog() ? 6.6 : 5.5);
    if (typeof expeditions !== 'undefined' && expeditions.powers && expeditions.powers.is('dash')) speed *= 2;
    if (typeof expeditions !== 'undefined' && expeditions.ooga && expeditions.ooga.speedScale) speed *= expeditions.ooga.speedScale();
    if (len > 0) {
      mx /= len; mz /= len;
      var nx = P.x + mx * speed * dt, nz = P.z + mz * speed * dt;
      // A swimmer's height is the water surface, not the sea floor, so ramps and ladders over deep water can be climbed.
      var nh = Math.max(terrainH(nx, nz), platformY(nx, nz, P.y)), slope = nh < -1.1 ? 0 : (nh - (P.swim ? P.y : th)) / (speed * dt + 1e-6);
      if (slope < 1.4 && Math.sqrt(nx * nx + nz * nz) < TRAVEL_LIMIT) { P.x = nx; P.z = nz; }
      P.theta = lerpAngle(P.theta, Math.atan2(-mz, mx), 12 * dt);
      P.moving = Math.min(1, P.moving + 6 * dt);
    } else P.moving = Math.max(0, P.moving - 6 * dt);
    var pt = { x: P.x, z: P.z };
    collide(pt, 0.35, P.y + 0.2, P.y + 1.7);
    P.x = pt.x; P.z = pt.z;
    th = terrainH(P.x, P.z);
    var plat = platformY(P.x, P.z, P.y);
    if (plat > th) { P.swim = false; th = plat; }
    P.y = P.swim ? waveH(P.x, P.z, now) - 0.95 : th;
    player.group.position.set(P.x, P.y, P.z);
    player.group.rotation.y = P.theta;
    var sw = Math.sin(now * (P.swim ? 6 : speed > 6 ? 13 : 9)) * P.moving * 0.7;
    player.limbs.legs[0].rotation.z = sw; player.limbs.legs[1].rotation.z = -sw;
    player.limbs.arms[0].rotation.z = -sw * 0.8; player.limbs.arms[1].rotation.z = sw * 0.8;
    player.group.position.y += Math.abs(Math.sin(now * 9)) * P.moving * 0.06;
    return speed * len;
  }

  function updateBuggy(v, dt) {
    var a = axis(), g = v.obj.group;
    if (a.y > 0) v.v = Math.min(v.obj.maxSpeed || 30, v.v + (v.obj.accel || 14) * dt);
    else if (a.y < 0) v.v = Math.max(-8, v.v - 12 * dt);
    else v.v *= Math.max(0, 1 - 0.9 * dt);
    if (keys.Space) v.v *= Math.max(0, 1 - 4 * dt);
    var f = fwd(v.theta);
    var th = drivingH(g.position.x, g.position.z, g.position.y);
    if (v.obj.hover) th = Math.max(th, waveH(g.position.x, g.position.z, now) + 0.3);   // a hover car skims the water
    else if (th < -0.5) { v.v *= Math.max(0, 1 - 3 * dt); if (Math.abs(v.v) < 0.5) message('The buggy can\'t swim — reverse out', 1400); }
    if (Math.abs(v.v) > 0.3) v.theta += a.x * -2.2 * clamp(v.v / 12, -1, 1) * dt;
    var nx = g.position.x + f.x * v.v * dt, nz = g.position.z + f.z * v.v * dt;
    var nh = drivingH(nx, nz, g.position.y);if(v.obj.hover)nh=Math.max(nh,waveH(nx,nz,now)+0.3);
    var steep = (nh - th) / (Math.abs(v.v) * dt + 1e-6);
    // climb anything short of a cliff: a steep grade only drags the speed down, a true wall (>2.4 rise per metre) stops you
    if (steep > 2.4 && v.v > 0) { v.v *= 0.5; } else { g.position.x = nx; g.position.z = nz; if (steep > 0.9 && v.v > 0) v.v *= Math.max(0.6, 1 - (steep - 0.9) * 0.9 * dt); }
    if (Math.sqrt(nx * nx + nz * nz) > TRAVEL_LIMIT) v.v = 0;
    var bp = { x: g.position.x, z: g.position.z };
    if (collide(bp, 1.4, g.position.y, g.position.y + 2.2)) bounceOff(v, g.position, bp);
    g.position.x = bp.x; g.position.z = bp.z;
    th = drivingH(g.position.x, g.position.z, g.position.y);
    var rideHeight = Math.max(th, SEA - 0.3);
    if (v.springY === undefined) { v.springY = rideHeight; v.springV = 0; }
    v.springV += ((rideHeight - v.springY) * 95 - v.springV * 13) * dt;
    v.springY += v.springV * dt;
    v.springY = clamp(v.springY, rideHeight - 0.18, rideHeight + 0.3);
    g.position.y = v.springY;
    // tilt with the ground
    var hf = drivingH(g.position.x + f.x * 1.5, g.position.z + f.z * 1.5, g.position.y), hb = drivingH(g.position.x - f.x * 1.5, g.position.z - f.z * 1.5, g.position.y);
    var r = fwd(v.theta - Math.PI / 2);
    var hr = drivingH(g.position.x + r.x * 1.0, g.position.z + r.z * 1.0, g.position.y), hl = drivingH(g.position.x - r.x * 1.0, g.position.z - r.z * 1.0, g.position.y);   // with the height, so a bridge overhead doesn't tip you over
    var pitch = Math.atan2(hf - hb, 3), roll = Math.atan2(hr - hl, 2);
    var lean = a.x * clamp(v.v / 30, -0.3, 1) * 0.075;
    g.rotation.set(lerp(g.rotation.x, -roll + lean, 8 * dt), v.theta, lerp(g.rotation.z, pitch, 8 * dt));
    g.position.y += Math.min(0.8, Math.max(0, Math.abs(pitch) - 0.3) * 1.5);   // on a steep dune the body sits a little higher so its uphill end isn't buried
    v.obj.wheels.forEach(function (w, i) {
      var wx = g.position.x + f.x * w.position.x + r.x * w.position.z;
      var wz = g.position.z + f.z * w.position.x + r.z * w.position.z;
      w.position.y = lerp(w.position.y, (w.userData.restHeight||.5) + clamp(drivingH(wx, wz) - th, -0.22, 0.22), 12 * dt);
      if(w.userData.spin) {
        w.userData.spin.rotation.z-=v.v*dt/.54;
        if(i<2)w.userData.steer.rotation.y=lerp(w.userData.steer.rotation.y,-a.x*.45,10*dt);
      } else {
        w.rotation.y -= v.v * dt / 0.5;
        if (i < 2) w.rotation.z = a.x * -0.45;
      }
    });
    if(v.obj.steering)v.obj.steering.rotation.x=lerp(v.obj.steering.rotation.x,a.x*.65,10*dt);
    return Math.abs(v.v);
  }

  function resetRover(){var v=V.rover;v.obj.group.position.set(-8,PAD_Y,-4);v.theta=Math.PI/2;v.v=0;v.heave=0;v.craneOpen=false;v.craneBlend=0;v.craneHeld=false;v.obj.group.rotation.set(0,v.theta,0,'YXZ');v.obj.wheels.forEach(function(w){w.carrier.position.copy(w.rest);w.steer.rotation.y=0;});v.obj.animate(v,.1,0,[0,0,0,0,0,0]);}
  function roverClearance(x,z,theta,y){
    var f=fwd(theta),r=fwd(theta-Math.PI/2),solids=COLLIDERS.map(function(c){
      if(c.frame||y+4.5<=c.y1||y+.25>=c.y2)return 0;
      var depth=0;
      for(var length of [-3.6,-1.2,1.2,3.4]){var px=x+f.x*length,pz=z+f.z*length;
        var ox=Math.min(px-(c.x1-1.5),c.x2+1.5-px),oz=Math.min(pz-(c.z1-1.5),c.z2+1.5-pz);
        depth+=Math.max(0,Math.min(ox,oz));
      }return depth;
    }),water=0;
    for(var w of rover.wheels){var wx=x+f.x*w.rest.x+r.x*w.rest.z,wz=z+f.z*w.rest.x+r.z*w.rest.z;water+=Math.max(0,-.4-drivingH(wx,wz));}
    return {solids:solids,water:water,edge:Math.max(0,Math.hypot(x,z)-TRAVEL_LIMIT)};
  }
  function roverBlocked(x,z,theta,y){var s=roverClearance(x,z,theta,y);return s.water>0||s.edge>0||s.solids.some(function(d){return d>0;});}
  function roverCanMove(before,after){
    // Already touching a wall or shore? Permit backing away, never deeper penetration.
    if(after.water>before.water+.00001||after.edge>before.edge+.00001)return false;
    for(var i=0;i<after.solids.length;i++)if(after.solids[i]>before.solids[i]+.00001)return false;
    // Equal depth is allowed: a wheel may need to roll across a flat patch of
    // shallow water, or the chassis along a wall, before the overlap shrinks.
    return true;
  }
  function updateRover(v,dt,parked){
    var a=parked?{x:0,y:0}:axis(),g=v.obj.group,brake=parked||keys.ShiftLeft||keys.ShiftRight;
    var craneKey=!parked&&!!keys.Space;if(craneKey&&!v.craneHeld){if(Math.abs(v.v)<.6){v.craneOpen=!v.craneOpen;message(v.craneOpen?'Crane deployed — press Space to stow':'Crane stowed',2200);}else message('Stop before deploying the crane',1800);}v.craneHeld=craneKey;
    if(a.y)v.craneOpen=false;
    var locked=(v.craneBlend||0)>.08;
    if(!parked&&!locked){if(a.y>0)v.v=Math.min(18,v.v+7*dt);else if(a.y<0)v.v=Math.max(-5,v.v-8*dt);else v.v*=Math.exp(-1.2*dt);}
    if(brake||locked)v.v*=Math.exp(-7*dt);if(Math.abs(v.v)<.02)v.v=0;
    var oldFloor=drivingH(g.position.x,g.position.z),clearance=roverClearance(g.position.x,g.position.z,v.theta,g.position.y);
    // Low-speed all-wheel steering lets the long chassis turn out of tight spots.
    var steeringRate=locked||parked?0:Math.max(.4,Math.min(1,Math.abs(v.v)/8))*(v.v<-.1?-1:1);
    var theta=v.theta-a.x*1.05*steeringRate*dt;
    var turned=roverClearance(g.position.x,g.position.z,theta,g.position.y);
    if(roverCanMove(clearance,turned)){v.theta=theta;clearance=turned;}
    var f=fwd(v.theta),r=fwd(v.theta-Math.PI/2),nx=g.position.x+f.x*v.v*dt,nz=g.position.z+f.z*v.v*dt;
    // Measure the grade over a wheel-sized distance, not a tiny frame-to-frame step.
    // Descending must remain possible after reaching a steep bank.
    var direction=v.v<0?-1:1,grade=(drivingH(g.position.x+f.x*direction*1.2,g.position.z+f.z*direction*1.2)-oldFloor)/1.2;
    function tryMove(x,z){var next=roverClearance(x,z,v.theta,g.position.y);if(!roverCanMove(clearance,next))return false;g.position.x=x;g.position.z=z;return true;}
    if(grade<=1.55){
      if(!tryMove(nx,nz)){
        // Follow an obstacle's edge when there is clear space alongside it.
        var slid=Math.abs(nx-g.position.x)>Math.abs(nz-g.position.z)?tryMove(nx,g.position.z)||tryMove(g.position.x,nz):tryMove(g.position.x,nz)||tryMove(nx,g.position.z);
        v.v*=slid?.7:.15;
      }
    }else v.v*=.3;
    var heights=v.obj.wheels.map(function(w){return drivingH(g.position.x+f.x*w.rest.x+r.x*w.rest.z,g.position.z+f.z*w.rest.x+r.z*w.rest.z);});
    var target=heights.reduce(function(sum,h){return sum+h;},0)/6,n=Math.ceil(dt/.0125),h=dt/n;
    for(var i=0;i<n;i++){v.heave=(v.heave||0)+((target-g.position.y)*65-(v.heave||0)*12)*h;g.position.y+=v.heave*h;}
    g.position.y=clamp(g.position.y,target-.22,target+.25);
    var pitch=clamp(Math.atan2((heights[0]+heights[1]-heights[4]-heights[5])/2,6.88),-.42,.42);
    var roll=clamp(Math.atan2((heights[1]+heights[3]+heights[5]-heights[0]-heights[2]-heights[4])/3,3.64),-.35,.35);
    g.rotation.set(lerp(g.rotation.x,-roll,1-Math.exp(-6*dt)),v.theta,lerp(g.rotation.z,pitch,1-Math.exp(-6*dt)),'YXZ');
    var travel=v.obj.wheels.map(function(w,i){return clamp(heights[i]-g.position.y-Math.sin(g.rotation.z)*w.rest.x+Math.sin(g.rotation.x)*w.rest.z,-.55,.55);});
    v.obj.animate(v,dt,a.x,travel);return Math.abs(v.v);
  }

  function updateMotorcycle(v,dt) {
    var a=axis(),g=v.obj.group,brake=keys.ShiftLeft||keys.ShiftRight;
    var jump=!!keys.Space&&!v.jumpHeld;v.jumpHeld=!!keys.Space;
    if(v.airborne===undefined||!isFinite(v.springV)||!isFinite(v.springOffset)||!isFinite(g.position.y)){if(v.airborne===undefined)v.landings=0;v.airborne=false;v.springV=0;v.springOffset=0;v.vy=0;if(!isFinite(g.position.y))g.position.y=drivingH(g.position.x,g.position.z)+.03;}
    if(a.y>0)v.v=Math.min(32,v.v+16*dt);else if(a.y<0)v.v=Math.max(-6,v.v-12*dt);else v.v*=Math.max(0,1-.8*dt);
    if(brake&&!v.airborne)v.v*=Math.max(0,1-5*dt);
    if(Math.abs(v.v)>.25)v.theta+=a.x*-2.25*clamp(v.v/12,-1,1)*dt*(v.airborne?.22:1);
    var f=fwd(v.theta),oldFloor=drivingH(g.position.x,g.position.z);
    if(!v.airborne&&oldFloor>0)v.safe={x:g.position.x,z:g.position.z};
    if(jump&&!v.airborne&&oldFloor>-.5){v.airborne=true;v.vy=7.5;g.position.y=Math.max(g.position.y,oldFloor+.08);v.springOffset=0;}
    var nx=g.position.x+f.x*v.v*dt,nz=g.position.z+f.z*v.v*dt,nh=drivingH(nx,nz);
    if(Math.hypot(nx,nz)>TRAVEL_LIMIT)v.v=0;
    else if(!v.airborne&&nh<-.7){v.v*=Math.max(0,1-5*dt);}
    else if(!v.airborne&&(nh-oldFloor)/(Math.abs(v.v)*dt+1e-6)>1.25&&v.v>0)v.v*=.45;
    else {g.position.x=nx;g.position.z=nz;}
    var bp={x:g.position.x,z:g.position.z};if(collide(bp,.7,g.position.y,g.position.y+1.8))bounceOff(v,g.position,bp);g.position.x=bp.x;g.position.z=bp.z;
    var floor=drivingH(g.position.x,g.position.z),groundVelocity=dt>0?(floor-oldFloor)/dt:0;
    if(!v.airborne&&g.position.y-floor>.48){v.airborne=true;v.vy=clamp(v.groundVelocity||0,-2,7);}
    if(v.airborne){
      v.vy-=18*dt;g.position.y+=v.vy*dt;
      if(g.position.y<=floor+.03&&v.vy<=0){v.airborne=false;v.landings++;v.springOffset=-clamp(-v.vy*.018,.04,.22);v.springV=0;v.vy=0;}
      if(floor<-.7&&g.position.y<.2){var safe=v.safe||{x:295,z:-250};g.position.set(safe.x,drivingH(safe.x,safe.z),safe.z);floor=drivingH(safe.x,safe.z);v.airborne=false;v.vy=0;v.v=0;v.springOffset=0;message('Back on dry land!',1600);}
    }
    if(!v.airborne){
      // Damped spring, substepped to remain stable at low frame rates.
      v.springV-=clamp(groundVelocity-(v.groundVelocity||0),-6,6)*.13;
      var steps=Math.ceil(dt/.0125),h=dt/steps;
      for(var i=0;i<steps;i++){v.springV+=(-110*v.springOffset-15*v.springV)*h;v.springOffset+=v.springV*h;}
      v.springOffset=clamp(v.springOffset,-.22,.18);g.position.y=floor+.03+v.springOffset;
    }
    v.groundVelocity=groundVelocity;
    var ahead=drivingH(g.position.x+f.x*1.25,g.position.z+f.z*1.25),behind=drivingH(g.position.x-f.x*1.15,g.position.z-f.z*1.15);
    var pitch=v.airborne?clamp(v.vy*.028,-.24,.22):Math.atan2(ahead-behind,2.4),lean=-a.x*clamp(Math.abs(v.v)/15,0,1)*.28;
    g.rotation.set(lerp(g.rotation.x,lean,Math.min(1,8*dt)),v.theta,lerp(g.rotation.z,pitch,Math.min(1,9*dt)));
    var frontTravel=clamp(ahead-g.position.y-Math.sin(g.rotation.z)*1.25,-.18,.22),rearTravel=clamp(behind-g.position.y+Math.sin(g.rotation.z)*1.15,-.18,.22);
    v.obj.animate(v.v,dt,a.x,frontTravel,rearTravel,v.airborne);
    v.obj.pilot.position.y=.63-clamp(-v.springOffset,0,.18)*.45;
    return Math.abs(v.v);
  }

  function boatDepth(x,z,theta){
    var fx=Math.cos(theta),fz=-Math.sin(theta),rx=-fz,rz=fx,worst=-Infinity;
    [[0,0],[2,0],[-2.1,0],[.4,.85],[.4,-.85],[-1.6,.75],[-1.6,-.75]].forEach(function(p){worst=Math.max(worst,terrainH(x+fx*p[0]+rx*p[1],z+fz*p[0]+rz*p[1]));});return worst;
  }
  function updateBoat(v,dt,parked){
    var a=parked?{x:0,y:0}:axis(),g=v.obj.group,docking=!parked&&(keys.ShiftLeft||keys.ShiftRight),speedLimit=docking?4:20;
    if(a.y>0)v.v=Math.min(speedLimit,v.v+6*dt);else if(a.y<0)v.v=Math.max(-4,v.v-7*dt);else v.v*=Math.exp(-(parked?2:.55)*dt);
    if(docking)v.v=lerp(v.v,clamp(v.v,-2.5,4),1-Math.exp(-5*dt));
    var blend=1-Math.exp(-6*dt);v.rudder=lerp(v.rudder||0,a.x,blend);
    var oldTheta=v.theta,candidate=v.theta-v.rudder*1.05*clamp(v.v/7,-1,1)*dt;
    var depth=boatDepth(g.position.x,g.position.z,v.theta);
    if(boatDepth(g.position.x,g.position.z,candidate)<-.55)v.theta=candidate;
    var f=fwd(v.theta),nx=g.position.x+f.x*v.v*dt,nz=g.position.z+f.z*v.v*dt,newDepth=boatDepth(nx,nz,v.theta);
    if(Math.hypot(nx,nz)<TRAVEL_LIMIT&&(newDepth<-.55||newDepth<depth-.001)){
      // A hull or pier pushes the boat back out rather than freezing it, so a boat can never be trapped inside one.
      var bp={x:nx,z:nz},bumped=collide(bp,1.1,g.position.y-.4,g.position.y+2.65);g.position.x=bp.x;g.position.z=bp.z;if(bumped)v.v*=.3;
    }else {v.v*=Math.exp(-6*dt);if(!parked&&Math.abs(v.v)>.2&&now>(v.shoreHint||0)){message('Shallow water — reverse or turn along the shore. Shift for docking.',2200);v.shoreHint=now+3;}}
    var x=g.position.x,z=g.position.z,r=fwd(v.theta-Math.PI/2),hf=waveH(x+f.x*2,z+f.z*2,now),hb=waveH(x-f.x*2,z-f.z*2,now),hr=waveH(x+r.x*.85,z+r.z*.85,now),hl=waveH(x-r.x*.85,z-r.z*.85,now);
    var targetY=SEA+(hf+hb+hr+hl)*.25+.12+Math.max(0,v.v)*.004;
    if(v.heave===undefined){v.heave=0;g.position.y=targetY;}
    var n=Math.ceil(dt/.0125),h=dt/n;for(var i=0;i<n;i++){v.heave+=((targetY-g.position.y)*26-v.heave*8)*h;g.position.y+=v.heave*h;}
    var pitch=Math.atan2(hf-hb,4)+Math.max(0,v.v)*.005,roll=-Math.atan2(hr-hl,1.7)+v.rudder*clamp(v.v/20,-.2,1)*.12;
    g.rotation.set(lerp(g.rotation.x,roll,1-Math.exp(-4*dt)),v.theta,lerp(g.rotation.z,pitch,1-Math.exp(-4*dt)));
    v.obj.animate(v,dt,v.rudder,a.y,now);return Math.abs(v.v);
  }

  function updatePlane(v, dt) {
    // a landing ship's deck counts as ground for taxiing, take-off and landing
    function landH(x,z){var d=expeditions&&expeditions.deckH?expeditions.deckH(x,z):null;var h=terrainH(x,z);return d!==null&&d!==undefined&&d>h?d:h;}
    var a=axis(),g=v.obj.group,p=g.position,power=keys.Space?1:0,brake=keys.ShiftLeft||keys.ShiftRight?1:0;
    if(v.autoBrake>0){v.autoBrake-=dt;brake=1;power=0;}
    if(pressed.KeyL&&!v.grounded){v.landing=!v.landing;if(v.landing){v.autopilot=false;message('🛬 Landing assist ON — throttle back, nose level; I flare near the ground. Steer with A/D. L cancels.',2600);}else message('Landing assist off.',1500);}
    if(v.grounded)v.landing=false;
    if(pressed.KeyN&&!v.grounded){v.landing=false;v.autopilot=!v.autopilot;if(v.autopilot){v.apAlt=p.y;v.apTheta=v.theta;v.apThrottle=Math.max(.45,v.throttle||0);}message(v.autopilot?'✈ Autopilot ON — holding course and height. Shoot away; N switches it off.':'Autopilot off.',2200);}
    if(v.grounded)v.autopilot=false;
    if(v.autopilot&&!power&&!brake){v.throttle=v.apThrottle;if(!a.x)v.theta+=(Math.atan2(Math.sin(v.apTheta-v.theta),Math.cos(v.apTheta-v.theta)))*Math.min(1,dt*1.5);}
    else v.throttle=clamp((v.throttle||0)+(power*.7-brake*.9)*dt,0,1);
    var compression=0;
    if(v.grounded){
      v.v=clamp(v.v+(v.throttle*(v.obj.thrust||10)-1.2-v.v*.055-brake*16)*dt,0,v.obj.maxGround||48);
      v.theta-=a.x*1.1*clamp(v.v/12,0,1)*dt;
      var f=fwd(v.theta),nx=p.x+f.x*v.v*dt,nz=p.z+f.z*v.v*dt,th=landH(nx,nz);
      if(th<-.5){message('Water ahead — back to the runway',2200);if(v.obj.reset)v.obj.reset(v);else resetPlane();return 0;}
      var pt={x:nx,z:nz};if(collide(pt,2.2,th+.2,th+2.8))v.v*=.15;
      p.x=pt.x;p.z=pt.z;th=landH(p.x,p.z);
      var target=th+.04,n=Math.ceil(dt/.0125),h=dt/n;
      for(var i=0;i<n;i++){v.heave=((v.heave||0)+((target-p.y)*80-(v.heave||0)*13)*h);p.y+=v.heave*h;}
      p.y=Math.max(th-.16,p.y);compression=clamp(th-p.y,-.16,.18);
      var front=landH(p.x+f.x*.8,p.z+f.z*.8),back=landH(p.x-f.x*.8,p.z-f.z*.8);
      var groundPitch=clamp(Math.atan2(front-back,1.6),-.16,.16);
      v.pitch=lerp(v.pitch,groundPitch,1-Math.exp(-7*dt));v.roll=lerp(v.roll,0,1-Math.exp(-7*dt));
      if(v.v>18&&a.y<0){v.grounded=false;v.pitch=.16;v.pitchRate=0;message('Airborne! Release S to climb gently; A/D turns.',2800);}
    }else{
      v.v=clamp(v.v+(v.throttle*(v.obj.thrust||10)-1.1-v.v*v.v*(v.obj.maxAir?.0007:.0018)-Math.sin(v.pitch)*5)*dt,0,v.obj.maxAir||72);
      var stall=v.v<15,pull=-a.y;
      v.pitchRate=lerp(v.pitchRate||0,stall?-.42:pull*.7,1-Math.exp(-5*dt));
      // landing assist: settle the throttle low, hold a gentle descent, and flare in the last metres so the wheels touch softly
      if(v.landing&&!stall){var agl=p.y-Math.max(landH(p.x,p.z),0),wantVert=agl>60?-10:agl>15?-5:-2;v.throttle=v.v<36?.35:0;if(v.v>46)v.v-=Math.min(v.v-46,8*dt);var dpL=clamp((wantVert-(v.lastVert||0))*.03-v.pitch*.6,-.25,.2);if(!pull){v.pitchRate=(dpL)*4;pull=1e-4;}}
      // autopilot: a damped pitch hold on the altitude it was switched on at (altitude error and vertical speed set a target pitch)
      if(v.autopilot&&!pull&&!stall){var dp=clamp((v.apAlt-p.y)*.008-(v.lastVert||0)*.03,-.3,.3);v.pitchRate=(dp-v.pitch)*3;pull=1e-4;}
      v.pitch=clamp(v.pitch+v.pitchRate*dt,-.95,.85);
      if(!pull&&!stall)v.pitch=lerp(v.pitch,0,1-Math.exp(-.22*dt));
      v.roll=lerp(v.roll,-a.x*.75,1-Math.exp(-2.8*dt));
      v.theta+=v.roll*.9*dt;
      var vertical=v.v*Math.sin(v.pitch)-Math.max(0,18-v.v)*.45,forward=v.v*Math.cos(v.pitch),f=fwd(v.theta);v.lastVert=vertical;
      p.x+=f.x*forward*dt;p.z+=f.z*forward*dt;p.y+=vertical*dt;p.y=Math.min(p.y,700);
      var lim=TRAVEL_LIMIT;if(Math.abs(p.x)>lim||Math.abs(p.z)>lim){v.theta+=Math.PI*.5*dt;}
      var land=landH(p.x,p.z),ground=Math.max(land,waveH(p.x,p.z,now))+.04;
      if(collide({x:p.x,z:p.z},2.0,p.y+.25,p.y+2.5)){message('A bumpy detour — back to the runway',2200);if(v.obj.reset)v.obj.reset(v);else resetPlane();return 0;}
      if(p.y<=ground){
        // a touchdown is a landing inside the usual window; with the landing assist on the window is wider (it has already slowed and flared you)
        var okLanding=v.landing?(vertical>-13&&v.pitch>-.6&&Math.abs(v.roll)<.7&&v.v<75):(vertical>-7&&v.pitch>-.4&&Math.abs(v.roll)<.5&&v.v<38);
        if(land>=-.5&&okLanding){
          v.grounded=true;v.pitch=0;v.roll=0;p.y=ground;v.heave=Math.max(-3,vertical*.45);v.pitchRate=0;v.throttle=Math.min(v.throttle,.2);if(v.landing){v.autoBrake=6;v.throttle=0;message('🛬 Down. Braking for you.',2200);}else message('Nice landing! Hold Shift to brake.',2200);
        }else{message('Rough landing — back to the runway',2200);if(v.obj.reset)v.obj.reset(v);else resetPlane();return 0;}
      }
    }
    g.rotation.set(-v.roll,v.theta,v.pitch,'YXZ');
    v.obj.animate(v,dt,a.x,-a.y,compression);return v.v;
  }

  // Large roaming dogs stay outside the home, including their body clearance.
  function inHomeReserve(x,z) { return x>HOME.x-22&&x<HOME.x+31&&z>HOME.z-20&&z<HOME.z+20; }
  function keepGnardogOutside(p) {
    if(!inHomeReserve(p.x,p.z))return;
    var edges=[{d:p.x-(HOME.x-22),x:HOME.x-22.1,z:p.z},{d:HOME.x+31-p.x,x:HOME.x+31.1,z:p.z},
      {d:p.z-(HOME.z-20),x:p.x,z:HOME.z-20.1},{d:HOME.z+20-p.z,x:p.x,z:HOME.z+20.1}];
    edges.sort(function(a,b){return a.d-b.d;});p.x=edges[0].x;p.z=edges[0].z;
  }
  // Bombs, shells and bullets knock Gnardogs out: hit ones drop where they stand for twenty seconds, then get up groggy and calm.
  window.gnardogTargets=function(){return gnardogs.filter(function(d){return !d.boarded&&!d.tamed&&!(d.ko>0)&&!(d.hp!==undefined&&d.hp<=0);});};
  window.hitGnardogs=function(p,r,amount){var n=0;gnardogs.forEach(function(d){if(d.boarded)return;var q=d.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)>r+2.5*(d.scale||2)/2.3||Math.abs(q.y-p.y)>14)return;d.hp=(d.hp===undefined?4:d.hp)-(amount||1);d.hurtFlash=.4;n++;if(d.hp<=0){d.hp=0;d.ko=22;d.rage=0;d.alert=0;d.speed=0;}});return n;};
  window.provokeGnardogs=function(p,r){var n=0;gnardogs.forEach(function(d){if(d.isAlpha||d.boarded||d.tamed||d.ko>0)return;var q=d.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<Math.max(r+3,12)){d.rage=25;n++;}});if(n)gnardogs.forEach(function(d){if(!d.isAlpha&&!d.boarded&&!d.tamed&&!(d.ko>0)&&Math.hypot(d.group.position.x-p.x,d.group.position.z-p.z)<60)d.rage=Math.max(d.rage||0,18);});return n;};
  function updateGnardogs(dt) {
    gnardogs.forEach(function (d) {
      var g = d.group, p = g.position;
      if(d.ko>0){d.ko-=dt;p.y=terrainH(p.x,p.z);g.rotation.z=lerp(g.rotation.z,-1.35,Math.min(1,4*dt));g.rotation.y=d.theta;d.eyeMat.emissiveIntensity=.3;d.jaw.position.y=-.66;d.legs.forEach(function(l){l.hip.rotation.z=lerp(l.hip.rotation.z,.4,2*dt);l.knee.rotation.z=0;});d.tail.rotation.x=Math.sin(now*1.5)*.1;if(d.ko<=0){d.hp=4;d.rage=0;d.alert=0;g.rotation.z=0;}return;}
      if(d.hurtFlash>0){d.hurtFlash-=dt;g.rotation.x=Math.sin(now*40)*.08;}else g.rotation.x=0;
      if(!(d.rage>0)&&rescue&&rescue.updateDog(d,dt))return;
      keepGnardogOutside(p);
      var dx = P.x - p.x, dz = P.z - p.z, dist = Math.sqrt(dx * dx + dz * dz);
      var focusX = P.x, focusZ = P.z;
      if (P.vehicle) { focusX = P.vehicle.obj.group.position.x; focusZ = P.vehicle.obj.group.position.z; dx = focusX - p.x; dz = focusZ - p.z; dist = Math.sqrt(dx * dx + dz * dz); }
      var want = 0;
      // provoked: a pack member that was shot or bombed hunts you down for a while — fast, biting, eyes blazing
      if (d.rage > 0 && !d.isAlpha) {
        d.rage -= dt; d.alert = 1; d.theta = lerpAngle(d.theta, Math.atan2(-dz, dx), 4 * dt); want = dist > 2.6 ? 7.5 : 0;
        d.bite = (d.bite || 0) - dt; if (dist < 2.8 && d.bite <= 0) { d.bite = 1.0; damagePlayer(1, p, 'A furious Gnardog bites!'); }
        if (dist < 7 && dist > 3 && d.bite <= 0.2 && Math.random() < 0.02) { p.x += dx / dist * 3; p.z += dz / dist * 3; }
        d.jaw.position.y = -0.66 - 0.3 - Math.max(0, Math.sin(now * 12)) * 0.1; d.eyeMat.emissiveIntensity = 6; d.head.rotation.z = -0.3;
        if (health.downUntil || (expeditions.powers && expeditions.powers.is && expeditions.powers.is('ghost'))) d.rage = 0;
      } else if (d.isAlpha) {
        // stands its ground, tracks the player, howls on a slow cycle
        d.theta = lerpAngle(d.theta, Math.atan2(-dz, dx), 0.6 * dt);
        var howl = Math.max(0, Math.sin(now * 0.35)) ; howl = smoothstep(0.55, 0.95, howl);
        d.head.rotation.z = howl * 0.9;
        d.jaw.position.y = -0.66 - howl * 0.3;
        d.eyeMat.emissiveIntensity = 2.2 + howl * 3;
      } else {
        if (dist < 22 * (d.scale / 2.3)) { d.alert = Math.min(1, d.alert + 3 * dt); } else d.alert = Math.max(0, d.alert - 1.5 * dt);
        if (d.alert > 0.5) {
          d.theta = lerpAngle(d.theta, Math.atan2(-dz, dx), 3 * dt);
          want = 0;
        } else {
          if (!d.target || Math.hypot(d.target.x - p.x, d.target.z - p.z) < 6) {
            for (var t = 0; t < 20; t++) {
              var a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 90;
              var tx = p.x + Math.cos(a) * r, tz = p.z + Math.sin(a) * r;
              if (!inHomeReserve(tx,tz) && terrainH(tx, tz) > 3 && 1 - terrainNormal(tx, tz).y < 0.3 && Math.hypot(tx, tz) > 70) { d.target = { x: tx, z: tz }; break; }
            }
          }
          if (d.target) {
            var ta = Math.atan2(-(d.target.z - p.z), d.target.x - p.x);
            d.theta = lerpAngle(d.theta, ta, 1.5 * dt);
            want = 4.2;
          }
        }
        d.jaw.position.y = -0.66 - d.alert * 0.22 - Math.max(0, Math.sin(now * 3 + d.walk)) * 0.04;
        d.eyeMat.emissiveIntensity = 2.2 + d.alert * 2.5;
        d.head.rotation.z = -d.alert * 0.15;
      }
      d.speed = lerp(d.speed, want, 2 * dt);
      var f = fwd(d.theta);
      var nx = p.x + f.x * d.speed * dt, nz = p.z + f.z * d.speed * dt;
      if (!inHomeReserve(nx,nz) && terrainH(nx, nz) > 1.5) { p.x = nx; p.z = nz; } else { d.target = null; d.theta += Math.PI*.5; }
      p.y = terrainH(p.x, p.z);
      g.rotation.y = d.theta;
      var n = terrainNormal(p.x, p.z);
      g.rotation.z = lerp(g.rotation.z, Math.atan2(-n.x * f.x - n.z * f.z, n.y) * 0.6, 3 * dt);
      d.walk += d.speed * dt * 0.9;
      var amp = clamp(d.speed / 4, 0, 1) * 0.55;
      d.legs.forEach(function (l) { l.hip.rotation.z = Math.sin(d.walk + l.phase) * amp; l.knee.rotation.z = Math.max(0, -Math.sin(d.walk + l.phase)) * amp * 1.2; });
      d.tail.rotation.x = Math.sin(now * 2.5 + d.walk) * 0.25;
      g.position.y += Math.abs(Math.sin(d.walk)) * amp * 0.25;
    });
  }

  function updateNPCs(dt) {
    npcs.forEach(function (n, i) {
      var g = n.r.group;
      if (n.patrol) {
        var t = now * 0.25 + i;
        g.position.x = -8 + Math.cos(t) * 9; g.position.z = 18 + Math.sin(t) * 6; g.position.y = terrainH(g.position.x, g.position.z);
        g.rotation.y = Math.atan2(-Math.cos(t) * 6, -Math.sin(t) * 9);
        var sw = Math.sin(now * 8) * 0.5;
        n.r.limbs.legs[0].rotation.z = sw; n.r.limbs.legs[1].rotation.z = -sw;
      } else {
        g.rotation.y = n.base + Math.sin(now * 0.6 + i) * 0.25;
      }
      n.r.head.rotation.y = Math.sin(now * 0.8 + i * 2) * 0.3;
    });
  }

  function updateCamera(dt, speedKmh) {
    if(!cast.on&&now<petUntil){
      var petTarget=new THREE.Vector3(P.x,P.y+.95,P.z).lerp(pebble.group.position.clone().add(new THREE.Vector3(0,1,0)),.5);
      var petEye=petTarget.clone().addScaledVector(fwd(cam.userYaw-Math.PI/2),3.5);petEye.y+=1.7;
      if(home)home.clipCamera(petTarget,petEye);camera.position.copy(petEye);camera.lookAt(petTarget);return;
    }
    if(home&&!cast.on&&home.updateCamera(camera,dt))return;
    var target = new THREE.Vector3(), heading, dist = cam.dist, lift;
    if (cast.on) {
      var c = CAST[cast.idx];
      cast.angle += dt * 0.35;
      target.copy(c.obj.position); target.y += c.h;
      var cx = target.x + Math.cos(cast.angle) * c.r, cz = target.z + Math.sin(cast.angle) * c.r;
      var cy = target.y + c.r * 0.35;
      cy = Math.max(cy, terrainH(cx, cz) + 1.2, SEA + 1.2);
      camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, 4 * dt));
      camera.lookAt(target);
      return;
    }
    if (view.fp) {
      // first person: eye position in local space, orientation = body/vehicle × look offset × (+x forward → camera −z)
      var lookPitch = -cam.pitch;
      var q = new THREE.Quaternion(), qy = new THREE.Quaternion(), qz = new THREE.Quaternion();
      qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), lookPitch);
      var base = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
      if (P.mode === 'foot') {
        cam.yaw = cam.userYaw;
        var eye = fwd(cam.yaw).multiplyScalar(0.18);
        camera.position.set(P.x + eye.x, P.y + eyeHeight(), P.z + eye.z);
        qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), cam.yaw);
        q.copy(qy).multiply(qz).multiply(base);
      } else {
        var vv = P.vehicle, vg = vv.obj.group;
        if (now - cam.lastDrag > 1.5) cam.userYaw = lerpAngle(cam.userYaw, 0, 2.5 * dt);
        var off = vv.kind === 'buggy' && vv.obj.cockpitEye ? vv.obj.cockpitEye.clone() : vv.kind === 'plane'||vv.kind==='rover'||vv.kind==='helicopter'||vv.kind==='ship'||vv.kind==='jetski' ? vv.obj.cockpitEye.clone() : vv.kind === 'boat' ? vv.obj.helmEye.clone() : vv.kind==='motorcycle'?new THREE.Vector3(-.36,2.1,0):vv.obj.blenderModel ? new THREE.Vector3(-.56,1.72,-.4) : new THREE.Vector3(-0.2, 2.05, 0);
        vg.updateMatrixWorld();
        camera.position.copy(vg.localToWorld(off));
        qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), cam.userYaw);
        q.copy(vg.quaternion).multiply(qy).multiply(qz).multiply(base);
      }
      camera.quaternion.copy(q);
      return;
    }
    if (P.mode === 'foot') {
      target.set(P.x, P.y + (isDog() ? 1.1 : 1.6), P.z);
      cam.yaw = cam.userYaw; heading = cam.yaw; lift = 0;
    } else {
      var v = P.vehicle, g = v.obj.group;
      target.copy(g.position); target.y += v.obj.camLift !== undefined ? v.obj.camLift : v.kind === 'rover' ? 2.1 : 1.5;
      if (now - cam.lastDrag > 1.5) cam.userYaw = lerpAngle(cam.userYaw, 0, 2.5 * dt);
      cam.yaw = v.theta + cam.userYaw; heading = cam.yaw;
    }
    var pitch = cam.pitch;
    if (P.mode === 'plane') { pitch = clamp(0.22 - P.vehicle.pitch * 0.8, -0.9, 0.9); }
    if (buildingAt(P.x, P.z)) dist = Math.min(dist, P.mode === 'foot' ? 3.2 : 6);   // indoors: tuck the camera in
    if(home&&home.inside(P.x,P.z))dist=Math.min(dist,2.5);
    var back = fwd(heading).multiplyScalar(-dist * Math.cos(pitch));
    var want = new THREE.Vector3(target.x + back.x, target.y + Math.sin(pitch) * dist, target.z + back.z);
    if (P.mode === 'plane') want.y += 2;
    var floor = Math.max(terrainH(want.x, want.z), SEA) + 1.0;
    if (want.y < floor) want.y = floor;
    // the hill between you and the camera: raise the camera until the whole line of sight clears the ground
    for (var ti = 0.15; ti < 1; ti += 0.12) { var lx = target.x + (want.x - target.x) * ti, lz = target.z + (want.z - target.z) * ti, ly = target.y + (want.y - target.y) * ti, lf = terrainH(lx, lz) + 0.8; if (ly < lf) want.y += (lf - ly) / ti; }
    if (gardenRocks && Math.hypot(P.x-GARDEN.x,P.z-GARDEN.z)<35) {
      var rayDirection=want.clone().sub(target), rayLength=rayDirection.length();
      var hits=new THREE.Raycaster(target,rayDirection.normalize(),0,rayLength).intersectObjects(gardenRocks);
      if(hits.length)want.copy(target).addScaledVector(rayDirection,Math.max(.7,hits[0].distance-.6));
    }
    if(home)home.clipCamera(target,want);
    // Walls block the camera everywhere, not only inside realms: cast from you to the wanted camera spot through the colliders near that
    // segment (via the collider grid) and stop short of the first wall taller than a railing. Inside a house the camera stays inside;
    // outside, it never pokes through a wall into a room.
    if(expeditions){var rayDir=want.clone().sub(target),length=rayDir.length(),ray=new THREE.Ray(target,rayDir.normalize()),hit=new THREE.Vector3();for(var wall of collidersAlong(target,want)){if(!wall.frame&&(wall.y2-wall.y1)<2.2)continue;var bounds=new THREE.Box3(new THREE.Vector3(wall.x1,wall.y1,wall.z1),new THREE.Vector3(wall.x2,wall.y2,wall.z2)),testRay=ray;if(wall.frame){var lo=frameLocal(wall.frame,target.x,target.z),ld=frameLocal(wall.frame,target.x+ray.direction.x,target.z+ray.direction.z);testRay=new THREE.Ray(new THREE.Vector3(lo.x,target.y-wall.frame.position.y,lo.z),new THREE.Vector3(ld.x-lo.x,ray.direction.y,ld.z-lo.z));}if(testRay.intersectBox(bounds,hit)){var hd=hit.distanceTo(testRay.origin);if(hd<length){length=Math.max(.25,hd-.25);want.copy(target).addScaledVector(rayDir,length);}}}}
    var k = P.mode === 'plane' ? 6 : 10;
    camera.position.lerp(want, Math.min(1, k * dt));
    if (P.mode === 'plane') camera.position.copy(want);
    camera.lookAt(target);
    if (P.mode === 'plane') camera.rotateZ(-P.vehicle.roll * 0.25);
  }

  /* Coastal discovery: authored scenery and a small, readable friendship. */
  function makeTrail(path, width, color) {
    var verts = [];
    for (var i = 1; i < path.length; i++) {
      var a = path[i - 1], b = path[i], dx = b[0] - a[0], dz = b[1] - a[1];
      var len = Math.hypot(dx, dz), steps = Math.ceil(len / 1.5), rx = -dz / len * width, rz = dx / len * width;
      for (var j = 0; j < steps; j++) {
        var x1 = lerp(a[0], b[0], j / steps), z1 = lerp(a[1], b[1], j / steps);
        var x2 = lerp(a[0], b[0], (j + 1) / steps), z2 = lerp(a[1], b[1], (j + 1) / steps);
        [[x1-rx,z1-rz],[x1+rx,z1+rz],[x2+rx,z2+rz],[x1-rx,z1-rz],[x2+rx,z2+rz],[x2-rx,z2-rz]].forEach(function (p) { verts.push(p[0], terrainH(p[0], p[1]) + 0.12, p[1]); });
      }
    }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); geo.computeVertexNormals();
    var trail = new THREE.Mesh(geo, std(color, { roughness: 1, side: THREE.DoubleSide })); trail.receiveShadow = true; scene.add(trail);
    return trail;
  }
  makeTrail(COAST_PATH, 2.7, 0xbda47a);
  makeTrail(SECRET_PATH, 1.1, 0xbfa888);
  // End the visible driveway at the garage door: it shares the floor height.
  var homeDriveway=makeTrail(HOME_PATH.slice(0,-1).concat([[HOME.x+16.5,HOME.z-10,HOME.y]]),3.3,0xbda47a);
  makeTrail(VILLAGE_PATH,3,0xd8bd88);
  homeDriveway.name='Home driveway';
  var packRoad=makeTrail(PACK_PATH,3.2,0xc29162);packRoad.name='Western sanctuary road';

  // Bright directional chevrons connect the buggy to the coast, including the
  // first turn around the barracks. A destination-only bearing cut that corner.
  var arrowVertices=[];
  for(var routeIndex=1;routeIndex<COAST_PATH.length;routeIndex++) {
    var start=COAST_PATH[routeIndex-1],end=COAST_PATH[routeIndex];
    var routeLength=Math.hypot(end[0]-start[0],end[1]-start[1]);
    var ux=(end[0]-start[0])/routeLength,uz=(end[1]-start[1])/routeLength;
    for(var along=6;along<routeLength-1;along+=8) {
      var ax=start[0]+ux*along,az=start[1]+uz*along;
      [[1.5,0],[-1.1,-1],[-.45,0],[1.5,0],[-.45,0],[-1.1,1]].forEach(function(v){
        var x=ax+ux*v[0]-uz*v[1],z=az+uz*v[0]+ux*v[1];
        arrowVertices.push(x,terrainH(x,z)+.2,z);
      });
    }
  }
  var arrowGeometry=new THREE.BufferGeometry();arrowGeometry.setAttribute('position',new THREE.Float32BufferAttribute(arrowVertices,3));
  var trailArrows=new THREE.Mesh(arrowGeometry,new THREE.MeshBasicMaterial({color:0x49eed5,side:THREE.DoubleSide}));scene.add(trailArrows);
  // Tall flags make the entrance recognizable from the runway and the buggy.
  [12.3,19.7].forEach(function(x){
    mesh(new THREE.CylinderGeometry(.09,.12,5,8),std(0x73573a),x,PAD_Y+2.5,22,scene);
    mesh(new THREE.BoxGeometry(1.25,1.5,.08),std(0x27b9a2,{emissive:0x154d43,emissiveIntensity:.5}),x+.5,PAD_Y+4.15,22,scene);
  });
  var guideCanvas=document.createElement('canvas');guideCanvas.width=512;guideCanvas.height=160;
  var guideContext=guideCanvas.getContext('2d');
  var guideTexture=new THREE.CanvasTexture(guideCanvas);guideTexture.encoding=THREE.sRGBEncoding;
  var trailMarker=new THREE.Sprite(new THREE.SpriteMaterial({map:guideTexture,depthTest:false,depthWrite:false,fog:false}));
  trailMarker.scale.set(9,2.8,1);trailMarker.renderOrder=20;scene.add(trailMarker);
  var lastGuideLabel='';
  function coastalGuide() {
    var first=COAST_PATH[0];
    if(P.mode==='foot'&&Math.hypot(P.x-first[0],P.z-first[1])<22&&Math.hypot(buggy.group.position.x-first[0],buggy.group.position.z-first[1])<8) {
      return {x:buggy.group.position.x,z:buggy.group.position.z,label:'START HERE · BUGGY'};
    }
    var best={d:Infinity};
    for(var i=1;i<COAST_PATH.length;i++) {
      var a=COAST_PATH[i-1],b=COAST_PATH[i],dx=b[0]-a[0],dz=b[1]-a[1];
      var t=clamp(((P.x-a[0])*dx+(P.z-a[1])*dz)/(dx*dx+dz*dz),0,1);
      var x=a[0]+dx*t,z=a[1]+dz*t,d=Math.hypot(P.x-x,P.z-z);
      if(d<best.d)best={d:d,x:x,z:z,next:i};
    }
    if(best.d>12)return {x:best.x,z:best.z,label:'REJOIN THE TRAIL'};
    var next=best.next;
    if(next<COAST_PATH.length-1&&Math.hypot(P.x-COAST_PATH[next][0],P.z-COAST_PATH[next][1])<6)next++;
    var point=COAST_PATH[next];
    return {x:point[0],z:point[1],label:next===COAST_PATH.length-1?'PEBBLE COVE':next===1?'TRAIL ENTRANCE':'FOLLOW THE ARROWS'};
  }

  function coastSign(label, x, z, angle) {
    var g = new THREE.Group(), y = terrainH(x, z);
    mesh(new THREE.CylinderGeometry(.11, .15, 2.4, 7), std(0x705038), 0, 1.2, 0, g);
    var c = document.createElement('canvas'); c.width = 512; c.height = 128;
    var ctx = c.getContext('2d'); ctx.fillStyle = '#1d6766'; ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#b0e6ce'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#fff0c5'; ctx.font = 'bold 38px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, 256, 80);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    mesh(new THREE.BoxGeometry(3.7, .95, .14), std(0x245d57), 0, 2.2, 0, g);
    mesh(new THREE.PlaneGeometry(3.65, .91), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), 0, 2.2, .08, g);
    g.position.set(x, y, z); g.rotation.y = angle || 0; scene.add(g);
  }
  coastSign('PEBBLE COVE  →', 20, 12, -.6);
  coastSign('THE COAST  →', 57, 35, -.6);
  coastSign('SLOW · PAW CROSSING', 120, 80, -.5);
  coastSign('PEBBLE COVE', 153, 101, -.5);
  coastSign('HOME IS FOR EVERYONE', -5, 9, .2);

  // Shared geometry keeps the densely planted trail inexpensive to draw.
  var grasses = new THREE.InstancedMesh(new THREE.ConeGeometry(.19, .85, 4), std(0x65966b), 650);
  var petals = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 5, 4), std(0xffd68c), 240);
  var gm = new THREE.Matrix4(), gq = new THREE.Quaternion(), gp = new THREE.Vector3(), gs = new THREE.Vector3();
  for (var gi = 0; gi < 650; gi++) {
    var segment = 1 + gi % (COAST_PATH.length - 1), aa = COAST_PATH[segment-1], bb = COAST_PATH[segment];
    var tt = hash(gi, 502), side = gi % 2 ? 1 : -1, width = 4 + hash(gi, 93) * 5;
    var heading = Math.atan2(bb[1]-aa[1], bb[0]-aa[0]);
    var xx = lerp(aa[0], bb[0], tt) - Math.sin(heading) * width * side;
    var zz = lerp(aa[1], bb[1], tt) + Math.cos(heading) * width * side;
    var scale = .5 + hash(gi, 912);
    gp.set(xx, terrainH(xx, zz) + .35 * scale, zz); gs.set(1, scale, 1); gm.compose(gp, gq, gs); grasses.setMatrixAt(gi, gm);
    if (gi < 240) { gp.y += .35 * scale; gs.setScalar(1); gm.compose(gp,gq,gs); petals.setMatrixAt(gi,gm); petals.setColorAt(gi, new THREE.Color(gi % 3 ? 0xffd68c : 0xd7b6f3)); }
  }
  scene.add(grasses); scene.add(petals);
  grasses.material.onBeforeCompile = function (shader) {
    shader.uniforms.coastTime = { value: 0 }; grasses.userData.shader = shader;
    shader.vertexShader = 'uniform float coastTime;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(coastTime * 1.8 + instanceMatrix[3].x * .4) * .12 * max(position.y + .42, 0.0);');
  };
  var gardenRocks=[];
  var stoneGeo = new THREE.DodecahedronGeometry(1, 1), stoneMat = std(0x727386, { roughness: .94 });
  for (var ri = 0; ri < 24; ri++) {
    var ra = ri / 24 * Math.PI * 2;
    var rx = GARDEN.x + Math.cos(ra) * 14, rz = GARDEN.z + Math.sin(ra) * 12;
    // Leave a real opening facing the creature's path.
    if (rx < GARDEN.x - 9 && rz < GARDEN.z + 4) continue;
    var rock = mesh(stoneGeo, stoneMat, rx, terrainH(rx, rz) + 1, rz, scene);
    rock.scale.set(2 + hash(ri, 74) * 2, 2 + hash(ri, 92) * 3, 2); rock.rotation.y = ra;
    gardenRocks.push(rock);
  }
  for (var pi = 0; pi < 35; pi++) {
    var px = 182 + hash(pi, 13) * 20, pz = 87 + hash(pi, 14) * 37;
    var ph = terrainH(px, pz); if (ph < .4) continue;
    var peb = mesh(stoneGeo, stoneMat, px, ph + .15, pz, scene); peb.scale.set(.3 + hash(pi, 15) * .6, .2, .4);
  }
  var log = mesh(new THREE.CylinderGeometry(.45,.6,7,9), std(0x94765c), 171, terrainH(171,93)+.5,93,scene); log.rotation.z = 1.45; log.rotation.y = .4;
  var pool = mesh(new THREE.CircleGeometry(5.8,48), std(0x43aaa7,{metalness:.3,roughness:.17,transparent:true,opacity:.85}),GARDEN.x,3.36,GARDEN.z,scene); pool.rotation.x = -Math.PI/2;
  var gardenFlowers = new THREE.Group(); scene.add(gardenFlowers);
  for (var fi=0; fi<24; fi++) {
    var fa=fi/24*Math.PI*2, fr=7+hash(fi,81)*3, fx=GARDEN.x+Math.cos(fa)*fr, fz=GARDEN.z+Math.sin(fa)*fr;
    var stem = mesh(new THREE.CylinderGeometry(.035,.05,.8,5),std(0x438873),fx,terrainH(fx,fz)+.4,fz,gardenFlowers);
    var blossom = mesh(new THREE.SphereGeometry(.3,7,5),std(fi%2?0x93e3dc:0xffd2a0,{emissive:fi%2?0x226d68:0x8c4c22,emissiveIntensity:.35}),fx,stem.position.y+.5,fz,gardenFlowers);
    blossom.scale.y=.6;
  }
  var shell = mesh(new THREE.SphereGeometry(.55,12,8),std(0xffdfba,{metalness:.2,roughness:.3}),180,3.65,145,scene); shell.scale.set(1,.5,.75);
  for(var ridge=0;ridge<5;ridge++) {
    var rib=mesh(new THREE.TorusGeometry(.22+ridge*.065,.025,5,18,Math.PI),std(0xffedce),-.18+ridge*.07,.12,0,shell);
    rib.rotation.x=Math.PI/2;
  }
  var poolFish=[];
  for(var fishIndex=0;fishIndex<5;fishIndex++) {
    var fish=mesh(new THREE.SphereGeometry(.22,8,6),std(fishIndex%2?0xffb86a:0xb0ebe1),0,3.4,0,scene);
    fish.scale.set(1.6,.3,.65);poolFish.push(fish);
  }

  // A dog built from parts: Pebble by default, or whatever the avatar designer asks for.
  function buildDogModel(o) {
    o = o || {}; var g = new THREE.Group(), cream = std(o.coat || 0xe7c79d), brown = std(o.points || 0x94745c), black = std(0x192c30,{roughness:.3}), muzzleMat = std(o.muzzle || 0xffe4bc);
    var body = mesh(new THREE.SphereGeometry(1,16,12),cream,0, .85,0,g); body.scale.set(.86,.56,.47);
    if (o.spots) {
      // Round, flat spots lying on the body's surface: discs placed along the scaled sphere and turned to face its surface normal.
      var bodyR = new THREE.Vector3(.86,.56,.47), bodyC = new THREE.Vector3(0,.85,0);
      [[.35,.9,.3,.17],[-.45,.85,-.4,.2],[.6,.55,-.65,.15],[-.7,.5,.55,.18],[.1,.6,.85,.14],[-.15,.75,-.75,.13],[.8,.35,.3,.12]].forEach(function (sd) {
        var d = new THREE.Vector3(sd[0],sd[1],sd[2]).normalize(), pos = new THREE.Vector3(d.x*bodyR.x, d.y*bodyR.y, d.z*bodyR.z).add(bodyC), nrm = new THREE.Vector3(d.x/(bodyR.x*bodyR.x), d.y/(bodyR.y*bodyR.y), d.z/(bodyR.z*bodyR.z)).normalize();
        var spot = new THREE.Mesh(new THREE.CircleGeometry(sd[3], 18), std(o.points || 0x94745c, { roughness: .9, side: THREE.DoubleSide })); spot.position.copy(pos).addScaledVector(nrm, .012); spot.lookAt(pos.clone().add(nrm)); g.add(spot);
      });
    }
    var head = new THREE.Group(); head.position.set(.69,1.26,0); g.add(head);
    mesh(new THREE.SphereGeometry(.51,16,12),cream,0,0,0,head);
    mesh(new THREE.SphereGeometry(.29,12,8),muzzleMat,.38,-.16,0,head).scale.set(1,.8,1);
    mesh(new THREE.SphereGeometry(.12,10,8),black,.62,-.10,0,head);
    var ears=[];
    [-1,1].forEach(function(side){
      mesh(new THREE.SphereGeometry(.1,12,8),black,.32,.13,.34*side,head);
      mesh(new THREE.SphereGeometry(.028,6,4),std(0xffffff),.38,.17,.39*side,head);
      var ear = o.ears === 'up' ? mesh(new THREE.ConeGeometry(.18,.5,8),brown,-.12,.5,.3*side,head) : mesh(new THREE.SphereGeometry(.3,12,8),brown,-.18,.13,.44*side,head);
      if (o.ears === 'up') ear.rotation.z = -.15; else { ear.scale.set(.8,1.45,.72); ear.rotation.x = .38*side; ear.position.y = .1; }   // floppy ears: full and rounded, drooping outward
      ears.push(ear);
    });
    if (o.face === 'outlaw') { var dband = std(o.faceColor || 0xb03030, { roughness: .8 }); var dcover = mesh(new THREE.SphereGeometry(.34,14,10), dband, .34, -.2, 0, head); dcover.scale.set(1,.5,1); var dtri = mesh(new THREE.ConeGeometry(.26,.36,4), dband, .3, -.48, 0, head); dtri.rotation.x = Math.PI; dtri.scale.set(1,1,.55); }
    if (o.scarf !== 'none') { var scarf=mesh(new THREE.TorusGeometry(.36,.095,8,20),std(o.scarf || 0x48aaa3),.46,1,0,g); scarf.rotation.y=Math.PI/2; }
    var legs=[];
    [[.48,.3],[.48,-.3],[-.52,.3],[-.52,-.3]].forEach(function(p){
      var leg=new THREE.Group(); leg.position.set(p[0],.7,p[1]); g.add(leg);
      mesh(new THREE.SphereGeometry(.19,10,8),brown,0,-.3,0,leg).scale.set(1,2,1);
      legs.push(leg);
    });
    var tail=new THREE.Group(); tail.position.set(-.74,1.02,0); g.add(tail);
    var tip=mesh(new THREE.SphereGeometry(.2,10,8),brown,-.28,.18,0,tail); tip.scale.set(2.3,.7,.7); tip.rotation.z=-.5;
    if (o.size) g.scale.setScalar(o.size);
    return { group:g, head:head, ears:ears, tail:tail, legs:legs };
  }
  function buildPebble() {
    var d = buildDogModel();
    d.group.position.set(COAST.x,terrainH(COAST.x,COAST.z),COAST.z); scene.add(d.group);
    return { group:d.group, head:d.head, ears:d.ears, tail:d.tail, legs:d.legs, theta:Math.PI, walk:0 };
  }
  var pebble = buildPebble();
  // ── The avatar: who you play as (a ranger you design, or Pebble in dog mode, with the ranger as companion). ──
  // Gun-free mode: the ranger/dog never fires or shows a personal weapon on foot. Vehicles and planes are unaffected.
  // The info boxes (title, mode bar, key list, journey panel, cast card) stay hidden on the main display unless you press I.
  var INFO_KEY='dogdash2.infoboxes.v1',infoChip=document.getElementById('info-chip');
  function setInfoBoxes(show){document.body.classList.toggle('info-hidden',!show);if(infoChip)infoChip.hidden=show;try{localStorage.setItem(INFO_KEY,show?'1':'0');}catch(e){}}
  setInfoBoxes((function(){try{return localStorage.getItem(INFO_KEY)==='1';}catch(e){return false;}})());
  if(infoChip)infoChip.addEventListener('click',function(){setInfoBoxes(true);});
  window.DOGDASH_DEBUG_STATE=function(){var vk=P.vehicle?vehicleKey(P.vehicle):null;return {pos:Math.round(P.x)+','+Math.round(P.y)+','+Math.round(P.z),mode:P.mode,vehicle:vk,hearts:health.value+'/5'};};window.DOGDASH_MESSAGE=function(t,ms){message(t,ms);};
  var GUNFREE_KEY='dogdash2.gunfree.v1',gunFreeMode=localStorage.getItem(GUNFREE_KEY)==='1',gunFreeBox=document.getElementById('gun-free');
  if(gunFreeBox){gunFreeBox.checked=gunFreeMode;gunFreeBox.addEventListener('change',function(){gunFreeMode=gunFreeBox.checked;try{localStorage.setItem(GUNFREE_KEY,gunFreeMode?'1':'0');}catch(e){}});}
  var AVATAR_KEY='dogdash2.avatar.v1', AVATAR_DEFAULT={mode:'ranger',name:'Ranger',suit:0x3ea8c8,accent:0xffa64a,skin:0xd9a279,hair:'none',hairColor:0x3a2a1a,hat:'helmet',backpack:true,face:'none',faceColor:0xb03030,dogFace:'none',coat:0xe7c79d,points:0x94745c,ears:'floppy',scarf:0x48aaa3,spots:false,size:1};
  var AVATAR=Object.assign({},AVATAR_DEFAULT);try{var savedAv=JSON.parse(localStorage.getItem(AVATAR_KEY)||'null');if(savedAv&&typeof savedAv==='object')Object.keys(AVATAR_DEFAULT).forEach(function(k){if(savedAv[k]!==undefined)AVATAR[k]=savedAv[k];});}catch(e){}
  function isDog(){return AVATAR.mode==='dog';}
  function eyeHeight(){return isDog()?0.95*(AVATAR.size||1):1.62;}
  function swapModel(into,built){while(into.group.children.length)into.group.remove(into.group.children[0]);built.group.children.slice().forEach(function(ch){into.group.add(ch);});into.group.scale.copy(built.group.scale);into.head=built.head;}
  function applyAvatar(){
    var dogOpts={coat:AVATAR.coat,points:AVATAR.points,ears:AVATAR.ears,scarf:AVATAR.scarf,spots:AVATAR.spots,size:AVATAR.size,face:AVATAR.dogFace,faceColor:AVATAR.faceColor};
    var rangerOpts={suit:AVATAR.suit,accent:AVATAR.accent,skin:AVATAR.skin,hair:AVATAR.hair,hairColor:AVATAR.hairColor,hat:AVATAR.hat,backpack:AVATAR.backpack,face:AVATAR.face,faceColor:AVATAR.faceColor,rifle:false};
    if(isDog()){var d=buildDogModel(dogOpts);swapModel(player,d);player.limbs={arms:[d.legs[2],d.legs[3]],legs:[d.legs[0],d.legs[1]]};player.isDog=true;
      var r=buildRanger(rangerOpts);swapModel(pebble,r);pebble.legs=r.limbs.legs;pebble.ears=[];pebble.tail=new THREE.Group();pebble.group.scale.setScalar(1);pebble.isRanger=true;}
    else{var r2=buildRanger(rangerOpts);swapModel(player,r2);player.limbs=r2.limbs;player.isDog=false;player.group.scale.setScalar(1);
      var d2=buildDogModel();swapModel(pebble,d2);pebble.legs=d2.legs;pebble.ears=d2.ears;pebble.tail=d2.tail;pebble.group.scale.setScalar(1);pebble.isRanger=false;}
    try{localStorage.setItem(AVATAR_KEY,JSON.stringify(AVATAR));}catch(e){}
  }
  applyAvatar();
  // Avatar designer dialog: live preview via the cast camera orbiting the player.
  (function(){var dlg=document.getElementById('avatar-dialog');if(!dlg)return;var $=function(id){return document.getElementById(id);};
    function hex(n){return '#'+('000000'+(n>>>0).toString(16)).slice(-6);}function num(h){return parseInt(h.slice(1),16);}
    function fill(){$('av-name').value=AVATAR.name;$('av-suit').value=hex(AVATAR.suit);$('av-accent').value=hex(AVATAR.accent);$('av-skin').value=hex(AVATAR.skin);$('av-hair').value=AVATAR.hair;$('av-haircolor').value=hex(AVATAR.hairColor);$('av-hat').value=AVATAR.hat;$('av-backpack').checked=AVATAR.backpack!==false;$('av-face').value=AVATAR.face||'none';$('av-facecolor').value=hex(AVATAR.faceColor);$('av-dogface').value=AVATAR.dogFace||'none';$('av-dogfacecolor').value=hex(AVATAR.faceColor);$('av-coat').value=hex(AVATAR.coat);$('av-points').value=hex(AVATAR.points);$('av-ears').value=AVATAR.ears;$('av-scarf').value=hex(AVATAR.scarf);$('av-spots').checked=!!AVATAR.spots;$('av-size').value=AVATAR.size||1;dlg.querySelectorAll('[name=avatar-mode]').forEach(function(r){r.checked=r.value===AVATAR.mode;});$('avatar-ranger').style.display=AVATAR.mode==='dog'?'none':'grid';$('avatar-dog').style.display=AVATAR.mode==='dog'?'grid':'none';}
    function read(){AVATAR.name=$('av-name').value.trim()||'Ranger';AVATAR.suit=num($('av-suit').value);AVATAR.accent=num($('av-accent').value);AVATAR.skin=num($('av-skin').value);AVATAR.hair=$('av-hair').value;AVATAR.hairColor=num($('av-haircolor').value);AVATAR.hat=$('av-hat').value;AVATAR.backpack=$('av-backpack').checked;AVATAR.face=$('av-face').value;AVATAR.dogFace=$('av-dogface').value;AVATAR.faceColor=num(AVATAR.mode==='dog'?$('av-dogfacecolor').value:$('av-facecolor').value);AVATAR.coat=num($('av-coat').value);AVATAR.points=num($('av-points').value);AVATAR.ears=$('av-ears').value;AVATAR.scarf=num($('av-scarf').value);AVATAR.spots=$('av-spots').checked;AVATAR.size=Number($('av-size').value)||1;var m=dlg.querySelector('[name=avatar-mode]:checked');AVATAR.mode=m?m.value:'ranger';$('avatar-ranger').style.display=AVATAR.mode==='dog'?'none':'grid';$('avatar-dog').style.display=AVATAR.mode==='dog'?'grid':'none';applyAvatar();}
    dlg.addEventListener('input',read);dlg.addEventListener('change',read);
    function openAvatar(){if(dlg.open)return;var map=document.getElementById('harbor-map');if(map&&map.open)map.close();fill();if(!CAST.length)buildCastList();var idx=CAST.findIndex(function(e){return e.obj===player.group;});if(idx>=0&&!cast.on){enterCast();cast.idx=idx;showCast();}dlg.show();}
    function closeAvatar(){if(dlg.open)dlg.close();if(cast.on)exitCast();message((isDog()?'Dog mode: you are Pebble. Your ranger follows you.':'You are '+AVATAR.name+'.')+' Press B to change your look.',3200);}
    $('avatar-done').addEventListener('click',closeAvatar);$('avatar-reset').addEventListener('click',function(){Object.assign(AVATAR,AVATAR_DEFAULT);fill();applyAvatar();});
    var opener=document.getElementById('avatar-open');if(opener)opener.addEventListener('click',openAvatar);
    window.addEventListener('keydown',function(e){if(e.code==='KeyB'&&!e.repeat&&!P.vehicle&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='SELECT'){if(dlg.open)closeAvatar();else openAvatar();}});
    window.openAvatarDesigner=openAvatar;})();
  var adventure = { stage:'coast', trust:0, lead:1, played:false, playTime:0, glow:0, lastX:P.x, lastZ:P.z };
  var toy = mesh(new THREE.SphereGeometry(.22,12,8),std(0xed9a62),0,0,0,scene); toy.visible=false;
  var treat = mesh(new THREE.DodecahedronGeometry(.12),std(0xecc38a),0,0,0,scene); treat.visible=false;
  var journeyEl=document.getElementById('journey'), promptEl=document.getElementById('interaction');
  var startTripButton=document.getElementById('start-trip');
  startTripButton.addEventListener('click',function(){
    if(home)home.leave();
    if(cast.on)exitCast();
    // Start beyond the camp buildings, already facing the open coastal path.
    var v=V.buggy,point=COAST_PATH[2],next=COAST_PATH[3];
    v.obj.group.position.set(point[0],terrainH(point[0],point[1]),point[1]);
    v.theta=Math.atan2(-(next[1]-point[1]),next[0]-point[0]);v.v=0;v.springY=undefined;v.springV=0;
    v.obj.group.rotation.set(0,v.theta,0);
    teleportTo(v);P.x=point[0];P.z=point[1];P.y=terrainH(P.x,P.z);
    setView(false,true);cam.userYaw=0;cam.yaw=v.theta;cam.pitch=.3;
    updateCamera(1);
    message(isTouch?'You’re on the trail! Hold W and follow the turquoise arrows.':'You’re on the trail! Hold W to drive; A and D steer.',5500);
    canvas.focus();
  });
  var titleEl=document.getElementById('journey-title'), copyEl=document.getElementById('journey-copy');
  var moodEl=document.getElementById('friend-mood'), trustEl=document.getElementById('trust');
  var bearingLabel=document.getElementById('bearing-label'), bearingArrow=document.getElementById('bearing-arrow');
  var notes = {
    coast:['Start at the orange buggy','Press 1 to hop in, then hold W. Drive between the tall turquoise flags and follow the bright arrows around the buildings.',0],
    hello:['A curious little face','Leave your vehicle and walk up gently. Pebble is wondering whether you might be a friend.',1],
    trust:['A little patience','Stay nearby and still while Pebble sniffs your treat. Friendship takes a moment.',1],
    play:['An invitation to play','Pebble trusts you! Toss the little orange ball and see what happens.',2],
    lead:['Follow those little paws','Pebble has something to show you. Follow on foot; your friend will wait for you.',3],
    garden:['The hidden tide garden','A tiny world tucked between the rocks. Find the pearly shell beside the pool.',3],
    home:['Room for one more','Bring Pebble back to camp. Walk together or take the buggy — there is room for a friend.',4],
    done:['Every friend belongs','Pebble has a home, and the island has one more friend. Keep exploring together.',5]
  };
  function nextCoast(stage, text) { adventure.stage=stage; if(text) message(text,4200); coastChime(); }
  var petUntil=0,petCount=0,petWasActive=false;
  var petArm=mesh(new THREE.CylinderGeometry(.095,.11,1,10),std(0x3ea8c8),0,0,0,scene);
  var petHand=mesh(new THREE.SphereGeometry(.15,12,8),std(0xe7b18e),0,0,0,scene);
  petArm.visible=petHand.visible=false;petHand.scale.set(1.15,.55,1);
  function canPetPebble(){return P.mode==='foot'&&pebbleDistance()<2.7&&Math.abs(P.y-pebble.group.position.y)<.65;}
  function petPebble(){
    if(!canPetPebble())return false;
    if(now<petUntil)return true;
    petUntil=now+2.4;petCount++;P.moving=0;
    // step in so the arm reaches naturally instead of stretching across the gap
    var pq=pebble.group.position,pdx=pq.x-P.x,pdz=pq.z-P.z,pd=Math.hypot(pdx,pdz);if(pd>1.25){var pt={x:P.x+pdx/pd*(pd-1.15),z:P.z+pdz/pd*(pd-1.15)};collide(pt,.4,P.y+.2,P.y+1.7);P.x=pt.x;P.z=pt.z;player.group.position.set(P.x,P.y,P.z);}
    cam.userYaw=Math.atan2(-(pebble.group.position.z-P.z),pebble.group.position.x-P.x);
    P.theta=cam.userYaw;player.group.rotation.y=P.theta;
    cam.pitch=.16;
    message(isDog()?'Pebble leans in for a scratch. Good ranger.':'Good dog, Pebble. A little scratch behind the ears.',2800);coastChime();return true;
  }
  function updatePetting(){
    var on=now<petUntil;petArm.visible=petHand.visible=on;
    if(!player.isDog)player.limbs.arms[0].visible=!on;
    if(!on){if(petWasActive)player.group.visible=!view.fp&&P.mode==='foot';petWasActive=false;return false;}
    petWasActive=true;player.group.visible=true;
    pebble.head.rotation.z=.12+Math.sin(now*6)*.08;
    pebble.tail.rotation.x=Math.sin(now*14)*.7;
    pebble.legs.forEach(function(l){l.rotation.z=0;});
    pebble.group.updateMatrixWorld(true);
    var hand=pebble.head.localToWorld(new THREE.Vector3(-.1+Math.sin(now*8)*.2,.43,0));
    var shoulder=new THREE.Vector3(P.x,P.y+1.35,P.z);
    var side=fwd(cam.userYaw-Math.PI/2);shoulder.addScaledVector(side,.28);
    var delta=hand.clone().sub(shoulder);if(delta.length()>.95){delta.setLength(.95);hand.copy(shoulder).add(delta);}   // a real arm's reach
    petHand.position.copy(hand);petArm.position.copy(shoulder).addScaledVector(delta,.5);
    petArm.scale.y=delta.length();petArm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    return true;
  }
  function pebbleDistance() { return Math.hypot(P.x-pebble.group.position.x,P.z-pebble.group.position.z); }
  function coastPrompt() {
    if (P.mode !== 'foot') return '';
    var near=pebbleDistance()<5, s=adventure.stage;
    if(s==='hello'&&near) return 'E · Offer a little trail treat';
    if(s==='trust'&&near) return 'Stand still · Let Pebble come to you';
    if(s==='play'&&near&&!adventure.played) return 'E · Toss Pebble’s ball';
    if(s==='play'&&near&&adventure.played&&adventure.playTime>4) return 'E · Give your new friend a scratch';
    if(s==='garden'&&Math.hypot(P.x-shell.position.x,P.z-shell.position.z)<4) return 'E · Listen to the pearly shell';
    if((s==='home'||s==='done')&&canPetPebble()) return isDog()?'E · Nuzzle your ranger':'E · Pet Pebble';
    return '';
  }
  function interactCoast() {
    if (!coastPrompt()) return false;
    var s=adventure.stage;
    if(s==='hello') {
      var p=pebble.group.position; treat.position.set(p.x-1,terrainH(p.x-1,p.z)+.15,p.z); treat.visible=true;
      nextCoast('trust','Pebble takes a cautious sniff. Stay still for a moment.');
    } else if(s==='play'&&!adventure.played) {
      adventure.played=true; adventure.playTime=0; toy.visible=true;
      toy.position.set(COAST.x-5,terrainH(COAST.x-5,COAST.z+7)+.3,COAST.z+7);
      message('A happy little hop — the game is on!',2500); coastChime();
    } else if(s==='play'&&adventure.playTime>4) { toy.visible=false; nextCoast('lead','A wag, a glance back… Pebble wants you to follow.'); }
    else if(s==='garden') { adventure.glow=1; nextCoast('home','You hear the sea. Pebble leans against you. Let’s bring our new friend home.'); }
    else if(s==='home'||s==='done') { petPebble(); }
    return true;
  }
  function movePebble(x,z,speed,dt,stop) {
    var p=pebble.group.position, dx=x-p.x, dz=z-p.z, dist=Math.hypot(dx,dz);
    pebble.theta=lerpAngle(pebble.theta,Math.atan2(-dz,dx),Math.min(1,5*dt));
    var step=Math.min(speed*dt,Math.max(0,dist-(stop||0)));
    if(dist>.01) {p.x+=dx/dist*step;p.z+=dz/dist*step;}
    var pt={x:p.x,z:p.z}; collide(pt,.55,p.y+.1,p.y+1.5); p.x=pt.x;p.z=pt.z;
    p.y=Math.max(terrainH(p.x,p.z),platformY(p.x,p.z,P.y+1.2),.1); pebble.walk+=step*6;
    pebble.legs.forEach(function(l,i){l.rotation.z=Math.sin(pebble.walk+(i===0||i===3?0:Math.PI))*(step>.001?.48:.04);});
    pebble.group.rotation.y=pebble.theta;
    p.y+=Math.abs(Math.sin(pebble.walk))*(step>.001?.06:0);
  }
  function updateCoast(dt) {
    if(updatePetting())return;
    if(isDog()&&adventure.stage!=='done'&&adventure.stage!=='home'){adventure.stage='done';adventure.trust=3;var pg0=pebble.group.position;if(Math.hypot(pg0.x-P.x,pg0.z-P.z)>30)pg0.set(P.x+2,P.y,P.z+2);}
    var s=adventure.stage, p=pebble.group.position, dist=pebbleDistance();
    var moving=Math.hypot(P.x-adventure.lastX,P.z-adventure.lastZ)/Math.max(dt,.001);
    adventure.lastX=P.x;adventure.lastZ=P.z;
    if(grasses.userData.shader) grasses.userData.shader.uniforms.coastTime.value=now;
    adventure.glow=Math.max(0,adventure.glow-dt*.2);
    gardenFlowers.children.forEach(function(f,i){ if(i%2) f.material.emissiveIntensity=.5+adventure.glow+Math.sin(now*1.5+i)*.2; });
    poolFish.forEach(function(f,i){var a=now*(.18+i*.025)+i*1.3,r=2+i*.5;f.position.set(GARDEN.x+Math.cos(a)*r,3.4,GARDEN.z+Math.sin(a)*r*.7);f.rotation.y=-a-Math.PI/2;});
    if(home&&home.updateDog(dt))return;
    if(expeditions&&!expeditions.coastal()&&adventure.stage!=='done')return;
    if(s==='coast'&&Math.hypot(P.x-COAST.x,P.z-COAST.z)<23) nextCoast('hello','A floppy ear peeks out. Hello, little explorer.');
    if(s==='coast'||s==='hello') {
      var shy=P.mode!=='foot'||moving>7;
      movePebble(COAST.x+(shy&&dist<13?4:Math.sin(now*.45)*1.8),COAST.z,1.3,dt,.1);
      if(dist<18) {pebble.theta=lerpAngle(pebble.theta,Math.atan2(-(P.z-p.z),P.x-p.x),3*dt);pebble.group.rotation.y=pebble.theta;}
    }
    if(s==='trust') {
      var calm=P.mode==='foot'&&dist<7&&moving<.5;
      adventure.trust=clamp(adventure.trust+dt*(calm?1:-.7),0,3);
      movePebble(treat.position.x,treat.position.z,calm?.5:0,dt,.5);
      if(adventure.trust>=3) {treat.visible=false;nextCoast('play','A tail wag! Pebble has decided you’re good company.');}
    }
    if(s==='play') {
      if(adventure.played) {
        adventure.playTime+=dt;
        if(adventure.playTime<2.5) {
          toy.position.y=terrainH(toy.position.x,toy.position.z)+.25+Math.max(0,Math.sin(Math.min(1,adventure.playTime/.7)*Math.PI))*1.8;
          movePebble(toy.position.x,toy.position.z,5,dt,.3);
        } else {
          movePebble(P.x,P.z,4,dt,2.6);
          var mouth=fwd(pebble.theta);toy.position.set(p.x+mouth.x*1.2,p.y+1.1,p.z+mouth.z*1.2);
        }
      } else movePebble(P.x,P.z,2,dt,3);
    }
    if(s==='lead') {
      var dest=SECRET_PATH[adventure.lead];
      if(P.mode==='foot'&&dist<17) movePebble(dest[0],dest[1],3.3,dt,.1);
      else movePebble(p.x,p.z,0,dt);
      if(Math.hypot(p.x-dest[0],p.z-dest[1])<1) {
        if(adventure.lead<SECRET_PATH.length-1) adventure.lead++;
        else if(dist<10) nextCoast('garden','The tide garden. Some places are better when shared.');
      }
    }
    if(s==='garden') movePebble(179,145,2.5,dt,1);
    if(s==='home'||s==='done') {
      if(P.mode==='buggy') {
        // A visible passenger; the same companion steps out when the player does.
        var ride=P.vehicle.obj,rideGroup=ride.group;rideGroup.updateMatrixWorld();
        p.copy(rideGroup.localToWorld(ride.companionSeat?ride.companionSeat.clone():ride.blenderModel?new THREE.Vector3(-.48,1.12,.4):new THREE.Vector3(-.7,1.5,0)));
        pebble.group.rotation.copy(rideGroup.rotation); pebble.group.scale.setScalar(ride.companionSeat||ride.blenderModel?.45:.65);
      } else if((P.mode==='ship'||P.mode==='jetski')&&P.vehicle.obj.companionSeat){
        var vessel=P.vehicle.obj.group;vessel.updateMatrixWorld();p.copy(vessel.localToWorld(P.vehicle.obj.companionSeat.clone()));pebble.group.scale.setScalar(P.vehicle.obj.companionScale||.8);pebble.group.rotation.copy(vessel.rotation);
      } else if(P.mode==='rover'){
        rover.group.updateMatrixWorld();p.copy(rover.group.localToWorld(rover.companionSeat.clone()));pebble.group.scale.setScalar(.48);pebble.group.rotation.copy(rover.group.rotation);
      } else if(P.mode==='helicopter'){
        var hg=P.vehicle.obj.group;hg.updateMatrixWorld();p.copy(hg.localToWorld(P.vehicle.obj.companionSeat?P.vehicle.obj.companionSeat.clone():new THREE.Vector3(.2,1.42,.43)));pebble.group.scale.setScalar(.3);pebble.group.rotation.copy(hg.rotation);
      } else if(P.mode==='plane'){
        var craft=P.vehicle.obj;craft.group.updateMatrixWorld();p.copy(craft.group.localToWorld(craft.companionSeat.clone()));pebble.group.scale.setScalar(.35);pebble.group.rotation.copy(craft.group.rotation);
      } else if(P.mode==='boat'){
        var bobj=P.vehicle&&P.vehicle.obj&&P.vehicle.obj.group?P.vehicle.obj:boat,bseat=bobj.companionSeat||boat.companionSeat;bobj.group.updateMatrixWorld();p.copy(bobj.group.localToWorld(bseat.clone()));pebble.group.scale.setScalar(.48);pebble.group.rotation.copy(bobj.group.rotation);   /* Pebble rides whichever boat you are in (the fire boat, the dungeon boat), not only the Cove Runner */
      } else {
        pebble.group.scale.setScalar(1);pebble.group.rotation.x=0;pebble.group.rotation.z=0;
        if(P.mode==='foot') movePebble(P.x,P.z,dist>12?10:5.8,dt,3.8);
      }
      if(s==='home'&&Math.hypot(P.x-4,P.z-4)<15&&pebbleDistance()<12&&(P.mode==='foot'||P.mode==='buggy')) nextCoast('done','Welcome home, Pebble. Every adventure leaves room for a new friend.');
    }
    // Dog mode: the dog (you) takes the companion seat; the ranger is already shown driving as the pilot figure.
    if(isDog()&&P.mode!=='foot'&&(s==='home'||s==='done')){player.group.position.copy(pebble.group.position);player.group.rotation.copy(pebble.group.rotation);player.group.scale.copy(pebble.group.scale);player.group.visible=!view.fp&&!cast.on;pebble.group.visible=false;}
    else if(isDog()){pebble.group.visible=true;if(P.mode==='foot')player.group.scale.setScalar(AVATAR.size||1);}
    pebble.head.rotation.z=s==='trust'?-.25:Math.sin(now*1.7)*.075;
    pebble.head.rotation.x=dist<8?Math.sin(now*.9)*.13:0;
    pebble.tail.rotation.x=Math.sin(now*(s==='hello'?3:10))*(s==='hello'?.13:.65);
    pebble.ears.forEach(function(e,i){e.rotation.x=Math.sin(now*3+i)*.1;});
    if(coastAudio) {
      var shore=1-smoothstep(15,110,Math.hypot(P.x-200,P.z-106));
      coastAudio.surf.gain.setTargetAtTime(soundOn?.012+shore*.045:0,coastAudio.ctx.currentTime,.3);
    }
  }
  function updateCoastHUD() {
    journeyEl.hidden=cast.on; promptEl.hidden=cast.on;
    trailMarker.visible=!cast.on&&adventure.stage==='coast';
    if(cast.on)return;
    if(expeditions&&expeditions.updateHUD()){trailMarker.visible=false;return;}
    if(wild&&wild.updateHUD()) {trailMarker.visible=false;return;}
    if(rescue&&rescue.updateHUD()) {trailMarker.visible=false;return;}
    if(home&&home.updateHUD()) {trailMarker.visible=false;return;}
    document.querySelector('#journey .eyebrow').textContent='Island field notes · 01';
    var s=adventure.stage, n=notes[s];
    startTripButton.hidden=s!=='coast';
    titleEl.textContent=n[0];copyEl.textContent=s==='play'&&adventure.played?(adventure.playTime>4?'A ball returned, a friendship made. Give Pebble a scratch.':'Look at those paws go! Wait for Pebble to bring the ball back.'):n[1];
    document.querySelectorAll('#journey-track span').forEach(function(el,i){el.classList.toggle('done',i<n[2]);});
    var guide=s==='coast'?coastalGuide():null;
    if(guide) {
      if(guide.label!=='START HERE · BUGGY'){titleEl.textContent='Follow the turquoise arrows';copyEl.textContent='Follow the bright arrows around the buildings, then down to Pebble Cove. The floating marker shows your next turn.';}
      else if(isTouch)copyEl.textContent='Walk to the orange buggy and tap E to hop in. Drive between the tall turquoise flags and follow the bright arrows.';
      trailMarker.position.set(guide.x,terrainH(guide.x,guide.z)+5.5,guide.z);
      if(lastGuideLabel!==guide.label) {
        lastGuideLabel=guide.label;guideContext.clearRect(0,0,512,160);
        guideContext.fillStyle='#123d3b';guideContext.fillRect(4,4,504,116);
        guideContext.strokeStyle='#6bffe2';guideContext.lineWidth=6;guideContext.strokeRect(4,4,504,116);
        guideContext.fillStyle='#eefff0';guideContext.font='bold 29px sans-serif';guideContext.textAlign='center';guideContext.fillText(guide.label,256,73);
        guideContext.fillStyle='#6bffe2';guideContext.beginPath();guideContext.moveTo(236,120);guideContext.lineTo(276,120);guideContext.lineTo(256,154);guideContext.fill();guideTexture.needsUpdate=true;
      }
    }
    var target=s==='home'||s==='done'?{x:4,z:4}:s==='garden'?shell.position:guide||pebble.group.position;
    var distance=Math.hypot(target.x-P.x,target.z-P.z);
    var yaw=view.fp&&P.vehicle?P.vehicle.theta+cam.userYaw:cam.yaw;
    var relative=Math.atan2(target.z-P.z,target.x-P.x)+yaw;
    bearingArrow.style.transform='rotate('+relative+'rad)';
    bearingLabel.textContent=(s==='home'||s==='done'?'Camp':s==='garden'?'Pearly shell':guide?guide.label.toLowerCase():'Pebble')+' · '+Math.round(distance)+' m';
    var near=pebbleDistance()<18;
    moodEl.textContent=s==='done'?'A new friend · Pebble':s==='lead'?(P.mode!=='foot'?'Pebble is waiting. Follow on foot.':near?'Pebble · “This way!”':'Pebble is waiting for you'):near?(s==='hello'?'Pebble · Curious, a little shy':s==='trust'?'Pebble · Getting to know you':'Pebble · Happy to see you'):'';
    trustEl.hidden=s!=='trust';trustEl.value=adventure.trust;
    var prompt=coastPrompt();
    if(!prompt&&P.vehicle)prompt='E · Get out and explore';
    if(!prompt&&nearestVehicle())prompt='E · Hop into the '+nearestVehicle().name.toLowerCase();
    promptEl.textContent=prompt;promptEl.hidden=!prompt;
  }
  // Locally synthesized surf and soft discovery notes; sound is opt-in.
  var coastAudio=null,soundOn=false,soundButton=document.getElementById('sound');
  function coastChime() {
    if(!coastAudio||!soundOn)return;
    [523.25,659.25,783.99].forEach(function(freq,i){
      var ctx=coastAudio.ctx,o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.12;
      o.type='sine';o.frequency.value=freq;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.055,t+.02);gain.gain.exponentialRampToValueAtTime(.001,t+.65);
      o.connect(gain);gain.connect(ctx.destination);o.start(t);o.stop(t+.7);
    });
  }
  // A few universal, asset-free combat cues built the same way as the chime above; silent unless sound is on.
  var noiseBuffer=null;
  function noiseBuf(ctx){if(!noiseBuffer){var len=Math.floor(ctx.sampleRate*.2),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=Math.random()*2-1;noiseBuffer=b;}return noiseBuffer;}
  function sfxShot() {
    // a gunshot: a short crack of band-passed noise over a soft low thump (the old square-wave chirp was "that weird noise")
    if(!coastAudio||!soundOn)return;
    var ctx=coastAudio.ctx,t=ctx.currentTime,src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=noiseBuf(ctx);f.type='bandpass';f.frequency.value=1600;f.Q.value=.8;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);
    src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(t);src.stop(t+.1);
    var o=ctx.createOscillator(),g2=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(55,t+.09);
    g2.gain.setValueAtTime(.07,t);g2.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g2);g2.connect(ctx.destination);o.start(t);o.stop(t+.12);
  }
  function sfxBoom() {
    if(!coastAudio||!soundOn)return;
    var ctx=coastAudio.ctx,o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
    o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(35,t+.35);
    gain.gain.setValueAtTime(.16,t);gain.gain.exponentialRampToValueAtTime(.001,t+.4);
    o.connect(gain);gain.connect(ctx.destination);o.start(t);o.stop(t+.42);
  }
  function sfxHit() {
    if(!coastAudio||!soundOn)return;
    var ctx=coastAudio.ctx,o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
    o.type='sawtooth';o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(90,t+.18);
    gain.gain.setValueAtTime(.09,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);
    o.connect(gain);gain.connect(ctx.destination);o.start(t);o.stop(t+.22);
  }
  soundButton.addEventListener('click',function(){
    try {
      if(!coastAudio) {
        var ctx=new (window.AudioContext||window.webkitAudioContext)(),buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);
        for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        var src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=650;gain.gain.value=0;
        src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();coastAudio={ctx:ctx,surf:gain};
      }
      coastAudio.ctx.resume();soundOn=!soundOn;
      if(!soundOn)coastAudio.surf.gain.setTargetAtTime(0,coastAudio.ctx.currentTime,.1);
      soundButton.textContent=soundOn?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(soundOn));coastChime();
    } catch(e) {soundButton.textContent='Sound unavailable';}
  });
  // Read-only state for browser checks and future playtest tooling.
  window.render_game_to_text=function(){return JSON.stringify({coordinates:'x east, z south; metres',player:{x:P.x,y:P.y,z:P.z,mode:P.mode},quest:adventure.stage,trust:adventure.trust,friend:{x:pebble.group.position.x,z:pebble.group.position.z},prompt:coastPrompt(),destination:adventure.stage==='home'?{x:4,z:4}:COAST});};

  var home=window.createDogDashHome?window.createDogDashHome({THREE:THREE,scene:scene,env:env,origin:HOME,P:P,pebble:pebble,player:player,buggy:buggy,V:V,cam:cam,view:view,adventure:adventure,
    terrainH:terrainH,collide:collide,platforms:PLATFORMS,colliders:COLLIDERS,message:message,setView:setView,exitVehicle:exitVehicle,teleportTo:teleportTo,
    healPlayer:healPlayer,petPebble:petPebble,canPetPebble:canPetPebble,input:function(){return keys;},clock:function(){return now;},exitCast:function(){if(cast.on)exitCast();},chime:coastChime}):null;
  var rescue=window.createGnardogRescue?window.createGnardogRescue({THREE:THREE,scene:scene,env:env,gnardogs:gnardogs,player:player,P:P,V:V,cam:cam,view:view,
    camp:GNARDOG_CAMP,dock:GNARDOG_DOCK,home:home,terrainH:terrainH,waveH:waveH,lerpAngle:lerpAngle,marker:trailMarker,message:message,chime:coastChime,
    damagePlayer:damagePlayer,healPlayer:healPlayer,exitVehicle:exitVehicle,teleportTo:teleportTo,exitCast:function(){if(cast.on)exitCast();},clock:function(){return now;}}):null;
  var wild=window.createWildIsland?window.createWildIsland({THREE:THREE,scene:scene,env:env,buildGnardog:buildGnardog,buildRanger:buildRanger,player:player,P:P,V:V,cam:cam,view:view,
    bridge:RETURN_BRIDGE,bridgeHeight:bridgeHeight,platforms:PLATFORMS,
    island:WILD_ISLAND,dock:WILD_DOCK,rescue:rescue,home:home,terrainH:terrainH,waveH:waveH,lerpAngle:lerpAngle,colliders:COLLIDERS,message:message,chime:coastChime,
    damagePlayer:damagePlayer,healPlayer:healPlayer,exitVehicle:exitVehicle,teleportTo:teleportTo,exitCast:function(){if(cast.on)exitCast();},clock:function(){return now;}}):null;
  // Scenery that looks solid is solid: any large named building, rock or pillar that no module gave a collider gets one from its bounding box.
  function solidifyScenery(){var OK=/house|hut|cottage|cabin|shed|hangar|barn|wall|roof|rock|boulder|statue|tower|chimney|pillar|column|totem|stall|market|tent|kiosk|booth|crate|barrel|vat|tank|silo|fence|garage|hotel|cinema|temple|pyramid|castle|fort|lighthouse|bunker/i,box=new THREE.Box3(),n=0;
    scene.children.forEach(function(o){if(!(o.isMesh||o.isGroup)||o.isInstancedMesh||!o.visible||o.userData.noSolid||!OK.test(o.name||''))return;for(var k in V)if(V[k]&&V[k].obj&&V[k].obj.group===o)return;box.setFromObject(o);if(box.isEmpty())return;var sx=box.max.x-box.min.x,sz=box.max.z-box.min.z,sy=box.max.y-box.min.y;if(sx<2||sz<2||sy<1||sx>60||sz>60)return;
      var has=COLLIDERS.some(function(c){if(c.frame)return false;var ccx=(c.x1+c.x2)/2,ccz=(c.z1+c.z2)/2;return ccx>box.min.x-.5&&ccx<box.max.x+.5&&ccz>box.min.z-.5&&ccz<box.max.z+.5&&c.y2>box.min.y&&c.y1<box.max.y;});
      if(has)return;COLLIDERS.push({x1:box.min.x,x2:box.max.x,y1:box.min.y,y2:box.max.y,z1:box.min.z,z2:box.max.z});if(sy<3.5&&sx<10&&sz<10){var top=box.max.y;PLATFORMS.push({x1:box.min.x,x2:box.max.x,z1:box.min.z,z2:box.max.z,yAt:function(){return top;}});}n++;});return n;}

  var expeditions=window.createExpeditions({THREE:THREE,scene:scene,P:P,exitVehicle:exitVehicle,terrainH:terrainH,fbm:fbm,home:home,rescue:rescue,wild:wild,adventure:adventure,pebble:pebble,
    env:env,player:player,platforms:PLATFORMS,buildRanger:buildRanger,buildGnardog:buildGnardog,V:V,teleportTo:teleportTo,
    message:message,chime:coastChime,colliders:COLLIDERS,collide:collide,bounceOff:bounceOff,HOME:HOME,platformY:platformY,buildDogModel:buildDogModel,dogMode:isDog,avatar:AVATAR,demolish:demolish,damage:damagePlayer,heal:healPlayer,isDown:function(){return !!health.downUntil;},aim:function(){return aimDir();},pitch:function(){return view.fp?-cam.pitch:0;},clock:function(){return now;},
    clearInput:function(){keys={};pressed={};},input:function(){return keys;},fwd:fwd,waveH:waveH,
    travel:function(x,z,face){if(cast.on)exitCast();home.leave();if(P.vehicle)P.vehicle.obj.pilot.visible=false;P.vehicle=null;P.mode='foot';P.x=x;P.z=z;P.y=terrainH(x,z);player.group.position.set(x,P.y,z);health.downUntil=0;healPlayer(5);setView(false,true);setHUD('foot');cam.userYaw=face?Math.atan2(-(face.z-z),face.x-x):0;if(face){P.theta=cam.userYaw;player.group.rotation.y=P.theta;}cam.pitch=.28;},
    firstPerson:function(){return view.fp;},facing:function(){return view.fp&&P.vehicle?P.vehicle.theta+cam.userYaw:cam.yaw;},setView:setView,camera:camera,sfxShot:function(){sfxShot();},sfxBoom:function(){sfxBoom();},gunFree:function(){return gunFreeMode;},resetSave:function(){saveAvailable=false;try{localStorage.removeItem(saveKey);}catch(e){}location.reload();},
    startCoast:function(){if(adventure.stage==='coast')startTripButton.click();},
    freePrompt:function(){return P.vehicle?'E · Get out and explore':canPetPebble()?(isDog()?'E · Nuzzle your ranger':'E · Pet Pebble'):nearestVehicle()?(nearestVehicle().locked?'🔒 '+nearestVehicle().name+' is locked':'E · Ride '+nearestVehicle().name):'';}
  });
  solidifyScenery();
  var baseStateText=window.render_game_to_text;
  window.render_game_to_text=function(){var state=JSON.parse(baseStateText());if(home)state.house=home.state();if(rescue)state.gnardogRescue=rescue.state();if(wild)state.wildIsland=wild.state();state.expeditions=expeditions.save();state.motorcycle={airborne:!!V.motorcycle.airborne,landings:V.motorcycle.landings||0,suspension:V.motorcycle.springOffset||0};state.health={hearts:health.value,max:health.max,down:!!health.downUntil};state.petting={active:now<petUntil,count:petCount};return JSON.stringify(state);};

  // Save milestones immediately, and resume unfinished missions at a safe checkpoint.
  var saveKey='dogdash2.progress.v1',lastSave='',saveAvailable=true,nextSaveAt=0;
  var saveStatus=document.createElement('div');saveStatus.style.cssText='font:12px sans-serif;color:#c5e8da;margin-top:10px';journeyEl.appendChild(saveStatus);
  // Where you are: your spot, heading, view, hearts, the vehicle you are in and where every vehicle is parked, so the game resumes where you left it.
  function vehicleKey(v){var keys=Object.keys(V);for(var i=0;i<keys.length;i++)if(V[keys[i]]===v)return keys[i];return null;}
  function spotData(){var veh={};Object.keys(V).forEach(function(k){var v=V[k];if(!v||!v.obj||!v.obj.group||v.kind==='ship')return;var g=v.obj.group.position;veh[k]=[+g.x.toFixed(1),+g.y.toFixed(1),+g.z.toFixed(1),+(v.theta||0).toFixed(3)];});
    return {x:+P.x.toFixed(1),y:+P.y.toFixed(1),z:+P.z.toFixed(1),theta:+(P.theta||0).toFixed(3),yaw:+cam.yaw.toFixed(3),userYaw:+cam.userYaw.toFixed(3),pitch:+cam.pitch.toFixed(3),vehicle:P.vehicle?vehicleKey(P.vehicle):null,fp:!!view.fp,hearts:health.value,inside:!!(expeditions.inside()||expeditions.locked()),veh:veh};}
  function applySpot(sp){
    if(!sp||typeof sp.x!=='number'||typeof sp.z!=='number')return false;
    if(sp.inside||expeditions.inside()||expeditions.locked())return false; // a dungeon, realm or station already resumed you at its own checkpoint
    Object.keys(sp.veh||{}).forEach(function(k){var v=V[k],q=sp.veh[k];if(!v||!v.obj||!v.obj.group||v.kind==='ship'||!Array.isArray(q))return;var g=v.obj.group,x=Number(q[0]),z=Number(q[2]),th=Number(q[3])||0;if(!isFinite(x)||!isFinite(z)||Math.hypot(x,z)>TRAVEL_LIMIT)return;var ground=drivingH(x,z);
      if(v.kind==='plane'||v.kind==='helicopter'){if(ground<.5){if(v.obj.reset)v.obj.reset(v);else if(v===V.plane)resetPlane();return;}v.grounded=true;v.v=0;v.throttle=0;v.pitch=0;v.roll=0;v.heave=0;v.pitchRate=0;v.vertical=0;g.position.set(x,Math.max(ground,platformY(x,z,ground+2))+(v.kind==='helicopter'?.12:.04),z);g.rotation.set(0,th,0);v.theta=th;if(v.kind==='plane'&&v.obj.animate)v.obj.animate(v,.1,0,0,-.04);}
      else{if(ground<-.5)return;g.position.set(x,ground,z);g.rotation.set(0,th,0);v.theta=th;v.v=0;if(v.kind==='motorcycle')v.airborne=undefined;if(v.kind==='buggy'){v.springY=ground;v.springV=0;}}});
    var veh=sp.vehicle&&V[sp.vehicle];
    if(veh&&!veh.locked&&veh.obj&&veh.obj.pilot){P.mode='foot';P.vehicle=null;P.x=veh.obj.group.position.x;P.z=veh.obj.group.position.z;P.y=veh.obj.group.position.y;teleportTo(veh);if(P.vehicle!==veh)veh=null;}
    if(!veh){P.mode='foot';P.vehicle=null;P.x=sp.x;P.z=sp.z;var gy=Math.max(terrainH(P.x,P.z),platformY(P.x,P.z,(Number(sp.y)||0)+1));P.y=isFinite(gy)?Math.max(gy,Math.min(Number(sp.y)||gy,gy+.5)):terrainH(P.x,P.z);player.group.position.set(P.x,P.y,P.z);P.theta=Number(sp.theta)||P.theta;}
    if(isFinite(Number(sp.yaw)))cam.yaw=Number(sp.yaw);if(isFinite(Number(sp.userYaw)))cam.userYaw=Number(sp.userYaw);if(isFinite(Number(sp.pitch)))cam.pitch=Number(sp.pitch);cam.lastDrag=now;if(typeof sp.hearts==='number'&&sp.hearts>0)health.value=Math.min(health.max,sp.hearts);if(sp.fp)setView(true,true);
    pebble.group.position.set(P.x+3,terrainH(P.x+3,P.z),P.z);return true;}
  function progressData(){return {version:1,coast:{stage:adventure.stage,trust:adventure.trust,lead:adventure.lead,played:adventure.played,playTime:adventure.playTime},rescue:rescue.save(),wild:wild.save(),expeditions:expeditions.save(),spot:spotData()};}
  function saveProgress(){
    if(!saveAvailable)return;
    var data=JSON.stringify(progressData());if(data===lastSave)return;
    try{localStorage.setItem(saveKey,data);lastSave=data;saveStatus.textContent='Progress saved automatically';}
    catch(e){saveAvailable=false;saveStatus.textContent='Saving unavailable — keep this tab open';}
  }
  function loadProgress(){
    try{
      var raw=localStorage.getItem(saveKey);if(!raw)return false;
      var s=JSON.parse(raw);if(!s||s.version!==1||!s.coast||!s.rescue||!s.wild)throw new Error('Invalid save');
      var a=s.coast;if(!notes[a.stage])throw new Error('Invalid mission');
      rescue.restore(s.rescue);wild.restore(s.wild);
      adventure.stage=a.stage==='trust'?'hello':a.stage;adventure.trust=clamp(Number(a.trust)||0,0,3);
      adventure.lead=clamp(Math.floor(Number(a.lead)||1),1,SECRET_PATH.length-1);
      adventure.played=false;adventure.playTime=0;
      var point=wild.isActive()?wild.checkpoint():rescue.isActive()?{x:-237,z:0}:a.stage==='done'||a.stage==='coast'?{x:4,z:4}:a.stage==='lead'||a.stage==='garden'?{x:164,z:144}:{x:174,z:108};
      P.x=point.x;P.z=point.z;P.y=terrainH(P.x,P.z);player.group.position.set(P.x,P.y,P.z);
      adventure.lastX=P.x;adventure.lastZ=P.z;
      pebble.group.position.set(P.x+4,terrainH(P.x+4,P.z),P.z);
      if(wild.isActive()&&s.wild.stage==='sail')wild.start();
      expeditions.restore(s.expeditions||{selected:wild.isActive()?'wild':rescue.isActive()?'rescue':a.stage!=='coast'&&a.stage!=='done'?'coast':'free'});
      var resumed=applySpot(s.spot);saveStatus.textContent=resumed?'Resumed where you left off':'Saved adventure restored';return resumed?'spot':true;
    }catch(e){saveAvailable=false;saveStatus.textContent='Saved progress could not be loaded';return false;}
  }
  window.addEventListener('pagehide',saveProgress);
  document.addEventListener('visibilitychange',function(){if(document.hidden)saveProgress();});

  /* ────────────────────────────────────────────────────────────────
     Main loop
  ──────────────────────────────────────────────────────────────── */
  var clock = new THREE.Clock();
  var castBuilt = false;
  function frame() {
    var dt = Math.min(0.05, clock.getDelta());
    now = clock.elapsedTime;
    if(pressed.KeyM){expeditions.openMap();pressed={};}
    if(pressed.KeyI){setInfoBoxes(document.body.classList.contains('info-hidden'));pressed={};}
    if(expeditions.mapOpen()){requestAnimationFrame(frame);return;}
    updateHealth();
    applyLook(dt);

    // one-shot keys
    if (pressed.KeyC) { if (cast.on) exitCast(); else enterCast(); }
    if (pressed.KeyV && !cast.on) setView(!view.fp);
    if (cast.on) {
      if (pressed.ArrowRight || pressed.KeyD) { cast.idx = (cast.idx + 1) % CAST.length; showCast(); }
      if (pressed.ArrowLeft || pressed.KeyA) { cast.idx = (cast.idx + CAST.length - 1) % CAST.length; showCast(); }
    } else {
      if (pressed.KeyE) {
        if (P.vehicle) exitVehicle();
        else if (!expeditions.interact()&&!(home&&home.interact())&&!(wild&&wild.interact())&&!(rescue&&rescue.interact())&&!(expeditions.coastal()?interactCoast():canPetPebble()&&petPebble())) { var nv = nearestVehicle(); if (nv) enterVehicle(nv); else message('Walk closer to an activity, or choose an adventure on the harbor map.', 1600); }
      }
      if(pressed.KeyF){if(expeditions.shoot())sfxShot();else if(now-lastNoGunMsg>4){lastNoGunMsg=now;message('Nothing to fire with right now.',1400);}}
      if(pressed.KeyB&&P.vehicle){if(expeditions.bombKey&&expeditions.bombKey())sfxShot();else if(now-lastNoGunMsg>4){lastNoGunMsg=now;message('No bombs on this one — the jet and the Gunship carry them.',1600);}}
      if(pressed.KeyQ)expeditions.swap();
      if(!expeditions.locked()){
      if (pressed.Digit1) teleportTo(V.buggy);
      if (pressed.Digit2) teleportTo(V.boat);
      if (pressed.Digit3) teleportTo(V.plane);
      if (pressed.Digit4) teleportTo(V.motorcycle);
      if (pressed.Digit5) teleportTo(V.rover);
      if (pressed.Digit6) teleportTo(V.helicopter);
      if (pressed.Digit7 && V.jet) teleportTo(V.jet);
      if (pressed.Digit8 && V.gunship) teleportTo(V.gunship);
      if (pressed.KeyR&&P.mode==='helicopter'){var h=P.vehicle,rp=h.obj.resetTo?h.obj.resetTo():{x:155,y:expeditions.world.roof+.12,z:44};h.obj.group.position.set(rp.x,rp.y,rp.z);h.v=h.vertical=0;h.grounded=true;}
      }
      if (pressed.KeyR&&P.mode==='rover'){resetRover();message('Rover back beside the runway',1800);}
      if (pressed.KeyR&&(P.mode==='ship'||P.mode==='jetski')){P.vehicle.obj.moor();message(P.vehicle.name+' is back at its berth',2000);}
      if (pressed.KeyR && P.mode === 'plane') { if (P.vehicle.obj.reset) P.vehicle.obj.reset(P.vehicle); else resetPlane(); message('Back on the runway', 1200); }
      if (pressed.KeyR && P.mode === 'boat' && V.boat.home) { boat.group.position.x = V.boat.home.x; boat.group.position.z = V.boat.home.z; V.boat.theta = V.boat.home.theta; V.boat.v = 0; message('Cove Runner is back at the home dock', 1800); }
    }
    pressed = {};

    var speed = 0;
    if (!cast.on&&!health.downUntil&&!window.DOGDASH_CAMERA_HOOK) {
      if (P.mode === 'foot') speed = updateFoot(dt);
      else if (P.mode === 'buggy') speed = updateBuggy(P.vehicle, dt);
      else if (P.mode === 'rover') speed=updateRover(P.vehicle,dt);
      else if (P.mode === 'motorcycle') speed = updateMotorcycle(P.vehicle,dt);
      else if (P.mode === 'boat') speed = updateBoat(P.vehicle, dt);
      else if (P.mode === 'plane') speed = updatePlane(P.vehicle, dt);
      else if(P.mode==='helicopter')speed=updateHelicopter(P.vehicle,dt);
      else if(P.vehicle&&P.vehicle.obj.drive)speed=P.vehicle.obj.drive(P.vehicle,dt);
      // keep the player's position pinned to the vehicle so gnardogs and the exit logic know where we are
      if (P.vehicle) { P.x = P.vehicle.obj.group.position.x; P.z = P.vehicle.obj.group.position.z; P.y = P.vehicle.obj.group.position.y; }
      var bld = buildingAt(P.x, P.z);
      if (bld !== P.building) { P.building = bld; if (bld) message(bld.name, 1500); }
    }
    // vehicles not being driven still ride the water / sit on the ground
    if (P.vehicle !== V.boat) {
      updateBoat(V.boat,dt,true);
    }
    if(P.vehicle!==V.plane&&V.plane.grounded){V.plane.throttle=0;V.plane.v=0;plane.animate(V.plane,dt,0,0,-.04);}
    if(P.vehicle!==V.rover)updateRover(V.rover,dt,true);
    if (P.vehicle !== V.buggy) { var bgy = buggy.group; bgy.rotation.y = V.buggy.theta; }
    if(V.motorcycle&&P.vehicle!==V.motorcycle){
      if(V.motorcycle.airborne){var parkedKeys=keys;keys={};updateMotorcycle(V.motorcycle,dt);keys=parkedKeys;}
      else V.motorcycle.obj.group.rotation.y=V.motorcycle.theta;
    }

    if(rescue)rescue.update(dt);
    if(wild)wild.update(dt);
    if (!cast.on) updateCoast(dt);
    updateDebris(dt);
    expeditions.update(dt);
    updateGnardogs(dt);
    updateNPCs(dt);
    updateCamera(dt);
    // Dog Dash TV films its shows with the game camera: while one plays it takes the camera over
    if(window.DOGDASH_CAMERA_HOOK){try{window.DOGDASH_CAMERA_HOOK(camera,dt);}catch(e){console.error(e);window.DOGDASH_CAMERA_HOOK=null;}}
    updateCoastHUD();

    // sun, sky and the water sheet follow the camera
    if(now>=nextSaveAt){saveProgress();nextSaveAt=now+1;}
    var fx = camera.position.x, fz = camera.position.z;
    sun.target.position.set(fx, 0, fz);
    sun.position.set(fx + sunDir.x * 260, sunDir.y * 260 + 60, fz + sunDir.z * 260);
    sky.position.copy(camera.position);
    water.position.x = Math.round(fx / 20) * 20; water.position.z = Math.round(fz / 20) * 20;
    updateWater(now);

    speedEl.textContent = Math.round(speed * 3.6);
    flightEl.hidden=P.mode!=='plane'&&P.mode!=='helicopter';if(P.mode==='helicopter')flightEl.textContent=(V.helicopter.grounded?'Landed · E exits':'Flying · Space rises / Shift descends')+' · Height '+Math.round(V.helicopter.obj.group.position.y)+' m';if(P.mode==='plane'){var ac=P.vehicle,ag=ac.obj.group.position;flightEl.textContent='Power '+Math.round(ac.throttle*100)+'% · '+(ac.grounded?'On ground':ac.v<15?'Low speed — add power':'Flying')+' · Alt '+Math.max(0,Math.round(ag.y-terrainH(ag.x,ag.z)))+' m'+(ac.bombs!==undefined?' · Bombs '+ac.bombs+' (F)':'');}
    cullFar();
    renderer.render(scene, camera);
    if(window.DOGDASH_AFTER_RENDER){var afterRender=window.DOGDASH_AFTER_RENDER;window.DOGDASH_AFTER_RENDER=null;try{afterRender();}catch(e){}}
    requestAnimationFrame(frame);
  }
  setView(false, true);
  cam.userYaw = -0.65;
  cam.pitch = 0.28;
  if (isTouch) showHint('Drag to look · Use the buttons to explore');
  message('Explore at your own pace. Press M to choose an optional adventure.', 6000);
  try{renderer.compile(scene,camera);}catch(e){}   /* every shader compiles now, not on first sight mid-flight */
  var loaded=loadProgress();if(loaded)message(loaded==='spot'?'Welcome back! Picking up right where you left off.':'Welcome back! Your missions and rewards have been restored.',5000);
  frame();
})();
