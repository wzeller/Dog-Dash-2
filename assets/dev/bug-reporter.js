/* Dev-mode bug reporter. Only appears when the game is served from localhost (never on the public site or the offline file):
   a 🐞 button (or F8) opens a box where you describe the bug; it grabs a screenshot of the game, the player's position, mode,
   vehicle, area, hearts and the last console errors, and POSTs the lot to dev_server.py, which files it under bugs/inbox/ for
   the agent to pick up ("fix the bugs in bugs/inbox"). */
(function(){
  var host=location.hostname;if(!(host==='127.0.0.1'||host==='localhost'||host==='[::1]'))return;
  var errors=[];window.addEventListener('error',function(e){errors.push(new Date().toISOString().slice(11,19)+' '+(e.message||'')+' @'+(e.filename||'').split('/').pop()+':'+e.lineno);if(errors.length>12)errors.shift();});
  window.addEventListener('unhandledrejection',function(e){errors.push(new Date().toISOString().slice(11,19)+' promise: '+String(e.reason).slice(0,200));if(errors.length>12)errors.shift();});
  var style=document.createElement('style');style.textContent="#bug-button{position:fixed;right:18px;bottom:66px;z-index:60;padding:8px 12px;border-radius:999px;border:1px solid #d9a24a;background:#1f2a1ef2;color:#f3f1e6;font:700 13px 'Instrument Sans',sans-serif;cursor:pointer;opacity:.75}#bug-button:hover{opacity:1}"+
    "#bug-dialog{width:min(640px,94vw);padding:18px 20px;border:1px solid #d9a24a;border-radius:16px;background:#1f2a1ef2;color:#f3f1e6;font:14px 'Instrument Sans',sans-serif}#bug-dialog::backdrop{background:#0008}#bug-dialog h2{margin:0 0 4px;font:800 22px Kanit,sans-serif;text-transform:uppercase}#bug-dialog p{margin:0 0 10px;color:#d9c48a}"+
    "#bug-dialog textarea{width:100%;min-height:110px;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #887;background:#111a;color:#f3f1e6;font:14px 'Instrument Sans',sans-serif;resize:vertical}#bug-dialog img{width:100%;border-radius:10px;border:1px solid #554;margin:10px 0 4px}#bug-dialog small{color:#aab;display:block;white-space:pre-wrap;max-height:90px;overflow:auto}"+
    "#bug-dialog .row{display:flex;gap:10px;justify-content:flex-end;margin-top:12px;align-items:center}#bug-dialog .row span{margin-right:auto;color:#9fd}#bug-dialog button{padding:8px 14px;border-radius:10px;border:1px solid #887;background:#333;color:#eee;cursor:pointer}#bug-dialog button.send{border:0;background:#d9a24a;color:#1a1a10;font-weight:700}";
  document.head.appendChild(style);
  var btn=document.createElement('button');btn.id='bug-button';btn.type='button';btn.textContent='🐞 Report a bug (F8)';document.body.appendChild(btn);
  var d=document.createElement('dialog');d.id='bug-dialog';d.innerHTML='<h2>Report a bug</h2><p>Say what went wrong and what you expected. The screenshot and where you are get attached automatically.</p><textarea placeholder="e.g. Fell through the carrier deck after landing the jet on it"></textarea><img alt="screenshot"><small></small><div class="row"><span></span><button type="button" data-act="mic" title="Dictate (Chrome speech recognition)">🎤 Dictate</button><button type="button" data-act="cancel">Cancel</button><button type="button" class="send" data-act="send">Send to the agent</button></div>';
  document.body.appendChild(d);['keydown','keyup'].forEach(function(ev){d.addEventListener(ev,function(e){if(e.code==='Escape'){e.preventDefault();close();}if(ev==='keydown'&&e.code==='Enter'&&(e.metaKey||e.ctrlKey))send();e.stopPropagation();});});
  var ta=d.querySelector('textarea'),img=d.querySelector('img'),info=d.querySelector('small'),status=d.querySelector('.row span'),shot=null,snap=null;
  function canvas(){return document.querySelector('canvas');}
  function state(){var s=window.DOGDASH_DEBUG_STATE?window.DOGDASH_DEBUG_STATE():{};var t=document.getElementById('journey-title'),h=document.getElementById('interaction');s.area=t?t.textContent:'';s.prompt=h&&!h.hidden?h.textContent:'';s.url=location.pathname;s.size=innerWidth+'x'+innerHeight;s.errors=errors.slice();return s;}
  function open(){if(d.open)return;if(document.pointerLockElement)document.exitPointerLock();
    // capture right after the game's next render (the WebGL buffer is cleared once the frame is composited, so any later read is black)
    var done=false;function go(){if(done)return;done=true;try{var cv=canvas();var off=document.createElement('canvas'),w=Math.min(1280,cv.width),h=Math.round(cv.height*w/cv.width);off.width=w;off.height=h;off.getContext('2d').drawImage(cv,0,0,w,h);shot=off.toDataURL('image/jpeg',.82);}catch(e){shot=null;}
      try{snap=state();}catch(e){snap={errors:['state: '+e.message]};}img.src=shot||'';img.hidden=!shot;info.textContent=describe(snap);status.textContent='';try{d.showModal();}catch(e){window.DOGDASH_BUG_ERR=String(e);}ta.focus();}
    window.DOGDASH_AFTER_RENDER=go;setTimeout(go,600);}
  function close(){if(rec)rec.stop();d.close();}
  function describe(s){var parts=[];if(s.area)parts.push(s.area);if(s.pos)parts.push('at '+s.pos);if(s.mode)parts.push(s.mode+(s.vehicle?' in '+s.vehicle:''));if(s.hearts!==undefined)parts.push(s.hearts+' hearts');if(s.errors&&s.errors.length)parts.push('\nrecent errors:\n'+s.errors.join('\n'));return parts.join(' · ');}
  function send(){var text=ta.value.trim();if(!text){status.textContent='Describe the bug first.';ta.focus();return;}status.textContent='Sending…';
    fetch('/api/bug',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:text,screenshot:shot,state:snap,when:new Date().toISOString(),agent:navigator.userAgent})}).then(function(r){return r.ok?r.json():Promise.reject(new Error('HTTP '+r.status));}).then(function(j){status.textContent='';ta.value='';close();if(window.DOGDASH_MESSAGE)window.DOGDASH_MESSAGE('🐞 Filed as '+j.path+' — tell the agent to work bugs/inbox.',5000);}).catch(function(e){status.textContent='Could not deliver ('+e.message+'). Run python3 dev_server.py instead of http.server.';});}
  // Dictation: Chrome's built-in speech recognition appends what you say to the description. Click again to stop.
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null,micBtn=d.querySelector('[data-act="mic"]');if(!SR)micBtn.hidden=true;
  function micHelp(){return 'Microphone is blocked for this site. Click the icon left of the address (🔒/⚙), set Microphone to Allow, then reload.';}
  function dictate(){if(rec){rec.stop();return;}
    // Ask for the microphone through the normal getUserMedia prompt first; speech recognition alone can fail with "not-allowed" without ever prompting.
    var ask=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia?navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){st.getTracks().forEach(function(t){t.stop();});}):Promise.resolve();
    ask.then(startRec,function(e){status.textContent=e&&e.name==='NotAllowedError'?micHelp():'Microphone unavailable: '+(e&&e.message||e);});}
  function startRec(){rec=new SR();rec.continuous=true;rec.interimResults=true;rec.lang=navigator.language||'en-US';var base=ta.value,finalText='';
    rec.onresult=function(e){var interim='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+' ';else interim+=t;}ta.value=(base+(base&&!/\s$/.test(base)?' ':'')+finalText+interim).replace(/^\s+/,'');};
    rec.onerror=function(e){status.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?micHelp():e.error==='network'?'Dictation needs Chrome\'s online speech service — check the connection.':'Dictation error: '+e.error;};
    rec.onend=function(){rec=null;micBtn.textContent='🎤 Dictate';micBtn.style.background='';ta.focus();};
    micBtn.textContent='⏹ Stop';micBtn.style.background='#a33';status.textContent='Listening…';rec.start();}
  btn.addEventListener('click',open);d.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-act');if(a==='cancel')close();if(a==='send')send();if(a==='mic')dictate();});
  window.addEventListener('keydown',function(e){if(e.code==='F8'&&!e.repeat){e.preventDefault();if(d.open)close();else open();}},true);
})();
