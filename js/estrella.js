/* Simulador de topología de estrella (switch central) */
(function(){
var svg=document.getElementById('estSvg');if(!svg)return;
var NS='http://www.w3.org/2000/svg';
var C={x:350,y:200},SP=.45;
var DEV=[{n:'PC 1',x:580,y:150,i:'💻'},{n:'PC 2',x:350,y:55,i:'💻'},{n:'PC 3',x:120,y:150,i:'💻'},{n:'Servidor',x:500,y:335,i:'🖥️'},{n:'Impresora',x:200,y:335,i:'🖨️'}];
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var st,busy=false,lines=[],devEl=[];
var F=document.getElementById('estFrom'),T=document.getElementById('estTo'),RES=document.getElementById('estRes'),LOG=document.getElementById('estLog'),TBL=document.getElementById('estTbl'),NET=document.getElementById('estNet'),SW=document.getElementById('estSw');
function reset(){st={cut:DEV.map(function(){return 0}),off:{},sw:1}}
reset();

function el(t,a,x){var e=document.createElementNS(NS,t);for(var k in a){if((k==='fill'||k==='stroke')&&/^var/.test(a[k]))e.style[k]=a[k];else e.setAttribute(k,a[k])}if(x!=null)e.textContent=x;return e}
function act(e,label,fn){e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label',label);e.style.cursor='pointer';e.addEventListener('click',fn);e.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();fn()}})}
function say(m,c){lines.push(c?'<span class="'+c+'">'+m+'</span>':m);if(lines.length>7)lines.shift();LOG.innerHTML=lines.join('\n')}
function pt(i,t){var d=DEV[i];return{x:C.x+(d.x-C.x)*t,y:C.y+(d.y-C.y)*t}}
function isolated(){return DEV.filter(function(d,i){return st.off[i]||st.cut[i]}).length}

/* modelo */
function ping(a,b){
  if(!st.sw)return{s:'fail',m:'El switch está apagado: nadie puede comunicarse.'};
  if(st.off[a])return{s:'fail',m:DEV[a].n+' está apagado.'};
  if(st.cut[a])return{s:'fail',m:'El cable de '+DEV[a].n+' está cortado: el mensaje no llega al switch.'};
  if(st.off[b])return{s:'fail',m:DEV[b].n+' está apagado y no responde.'};
  if(st.cut[b])return{s:'fail',m:'El cable de '+DEV[b].n+' está cortado: el switch no puede entregarle el mensaje.'};
  return{s:'ok',m:'Entregado: el switch lo envió solo a '+DEV[b].n+'.'};
}

/* dibujo */
function draw(){
  svg.textContent='';devEl=[];var swoff=!st.sw;
  DEV.forEach(function(d,i){
    var cut=st.cut[i],off=st.off[i],dead=swoff||off;
    svg.appendChild(el('line',{x1:C.x,y1:C.y,x2:d.x,y2:d.y,stroke:dead?'var(--mut)':cut?'var(--bad)':'var(--rain)','stroke-width':5,'stroke-linecap':'round','stroke-dasharray':(cut||dead)?'10 7':'none'}));
  });
  var sg=el('g',{opacity:swoff?.5:1});
  sg.appendChild(el('rect',{x:C.x-52,y:C.y-32,width:104,height:64,rx:12,fill:'var(--surf)',stroke:swoff?'var(--bad)':'var(--leaf)','stroke-width':4,'stroke-dasharray':swoff?'8 5':'none'}));
  sg.appendChild(el('text',{x:C.x,y:C.y+6,'text-anchor':'middle','font-size':17,'font-weight':700,fill:'var(--ink)'},swoff?'Switch 😴':'Switch'));
  act(sg,'Switch: '+(swoff?'encender':'apagar'),togSw);
  svg.appendChild(sg);
  DEV.forEach(function(d,i){
    var len=Math.hypot(d.x-C.x,d.y-C.y),u={x:(d.x-C.x)/len,y:(d.y-C.y)/len},live=st.sw&&!st.off[i]&&!st.cut[i];
    svg.appendChild(el('circle',{cx:C.x+u.x*64,cy:C.y+u.y*64,r:7,fill:live?'var(--leaf)':'var(--surf)',stroke:live?'var(--leaf)':'var(--mut)','stroke-width':2}));
  });
  DEV.forEach(function(d,i){
    var p=pt(i,.55),g=el('g',{}),c=st.cut[i];
    g.appendChild(el('circle',{cx:p.x,cy:p.y,r:15,fill:'var(--surf)',stroke:c?'var(--bad)':'var(--line)','stroke-width':2}));
    g.appendChild(el('text',{x:p.x,y:p.y+6,'text-anchor':'middle','font-size':16},c?'🩹':'✂'));
    act(g,(c?'Reparar':'Cortar')+' el cable de '+d.n,function(){togCut(i)});
    svg.appendChild(g);
  });
  DEV.forEach(function(d,i){
    var off=st.off[i],g=el('g',{opacity:off?.45:1});
    var sc=off?'var(--mut)':swoff||st.cut[i]?'var(--bad)':'var(--leaf)';
    var r=el('rect',{x:d.x-46,y:d.y-34,width:92,height:68,rx:14,fill:'var(--surf)',stroke:sc,'stroke-width':3,'stroke-dasharray':off?'6 4':'none'});
    g.appendChild(r);devEl[i]=r;
    g.appendChild(el('text',{x:d.x,y:d.y+4,'text-anchor':'middle','font-size':26},off?'😴':d.i));
    g.appendChild(el('text',{x:d.x,y:d.y+26,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'var(--ink)'},d.n));
    act(g,d.n+(off?': encender':': apagar'),function(){togOff(i)});
    svg.appendChild(g);
  });
  svg.appendChild(el('g',{id:'pk'}));
  var iso=isolated();
  if(swoff){NET.className='ko';NET.textContent='Estado de la red: caída total (el switch está apagado)'}
  else if(iso){NET.className='mid';NET.textContent='Estado de la red: parcial · '+iso+(iso===1?' equipo sin conexión':' equipos sin conexión')+', los demás siguen funcionando'}
  else{NET.className='ok';NET.textContent='Estado de la red: en línea'}
  SW.textContent=swoff?'Encender el switch':'Apagar el switch';SW.setAttribute('aria-pressed',swoff?'true':'false');
}

/* acciones */
function togCut(i){if(busy)return;st.cut[i]=st.cut[i]?0:1;draw();
  say(st.cut[i]?'✂ Cable de '+DEV[i].n+' cortado. Solo ese equipo pierde la conexión; su LED se apaga.':'Cable de '+DEV[i].n+' reparado.',st.cut[i]?'e':'')}
function togOff(i){if(busy)return;st.off[i]=!st.off[i];draw();
  say(st.off[i]?DEV[i].n+' apagado. Los demás siguen funcionando.':DEV[i].n+' encendido.',st.off[i]?'w2':'')}
function togSw(){if(busy)return;st.sw=st.sw?0:1;draw();
  say(st.sw?'Switch encendido: la red se recupera.':'Switch apagado: todos los LEDs se apagan y toda la red cae.',st.sw?'':'e')}

/* animación */
function pk(){return svg.querySelector('#pk')}
function dot(x,y,c){var e=el('circle',{cx:x,cy:y,r:9,stroke:'#fff','stroke-width':2});e.style.fill=c;pk().appendChild(e);return e}
function mv(e,x0,y0,x1,y1){var ms=rm?0:Math.hypot(x1-x0,y1-y0)/SP;return new Promise(function(r){var t0=performance.now();(function f(t){var p=ms>0?Math.min(1,(t-t0)/ms):1;e.setAttribute('cx',x0+(x1-x0)*p);e.setAttribute('cy',y0+(y1-y0)*p);if(p<1)requestAnimationFrame(f);else r()})(t0)})}
function wait(ms){return new Promise(function(z){setTimeout(z,rm?0:ms)})}
function flash(i){if(devEl[i]){devEl[i].style.stroke='#2f9e6e';devEl[i].setAttribute('stroke-width',8)}}

function send(a,b,color){
  var r=ping(a,b);if(st.off[a])return Promise.resolve(r);
  var A=DEV[a],B=DEV[b],d=dot(A.x,A.y,r.s==='ok'?color:'#ff6b6b');
  var s1=st.cut[a]?pt(a,.55):C;
  return mv(d,A.x,A.y,s1.x,s1.y).then(function(){
    if(st.cut[a]||!st.sw)return;
    var s2=st.cut[b]?pt(b,.55):B;
    return mv(d,C.x,C.y,s2.x,s2.y).then(function(){if(r.s==='ok')flash(b)});
  }).then(function(){return wait(350)}).then(function(){return r});
}

DEV.forEach(function(d,i){F.add(new Option(d.n,i));T.add(new Option(d.n,i))});F.value=0;T.value=3;

document.getElementById('estSend').addEventListener('click',function(){
  if(busy)return;var a=+F.value,b=+T.value;
  if(a===b){RES.textContent='Elige dos equipos distintos.';return}
  busy=true;
  send(a,b,'#4cc2ee').then(function(r){
    RES.textContent=(r.s==='ok'?'✔ Entregado en ≈1 ms':'✖ No se pudo entregar')+' · '+DEV[a].n+' → '+DEV[b].n;
    say(DEV[a].n+' → '+DEV[b].n+': '+r.m,r.s==='ok'?'':'e');
    busy=false;draw();
  });
});

document.getElementById('estDual').addEventListener('click',function(){
  if(busy)return;busy=true;
  say('PC 1 → Servidor y PC 3 → Impresora, al mismo tiempo…');
  Promise.all([send(0,3,'#4cc2ee'),send(2,4,'#ffb25b')]).then(function(rs){
    var ok=rs.filter(function(r){return r.s==='ok'}).length;
    RES.textContent=ok===2?'✔ Llegaron los 2 mensajes, sin colisión':ok+' de 2 mensajes llegaron';
    say(ok===2?'Sin colisión: cada equipo usa su propio cable. En un bus estos dos mensajes habrían chocado.':'Falló: '+rs.map(function(r){return r.s==='ok'?'':r.m}).filter(Boolean).join(' '),ok===2?'':'e');
    busy=false;draw();
  });
});

SW.addEventListener('click',togSw);
document.getElementById('estRand').addEventListener('click',function(){
  if(busy)return;var free=[];st.cut.forEach(function(c,i){if(!c)free.push(i)});
  if(free.length)togCut(free[Math.floor(Math.random()*free.length)]);else say('Todos los cables ya están cortados.','w2');
});

document.getElementById('estAll').addEventListener('click',function(){
  if(busy)return;var ok=0,tot=0;
  var h='<table><thead><tr><th>De ↓ / A →</th>'+DEV.map(function(d){return'<th>'+d.n+'</th>'}).join('')+'</tr></thead><tbody>';
  DEV.forEach(function(a,i){h+='<tr><th>'+a.n+'</th>';
    DEV.forEach(function(b,j){
      if(i===j){h+='<td>—</td>';return}
      var r=ping(i,j);tot++;if(r.s==='ok')ok++;
      h+='<td class="'+(r.s==='ok'?'ok':'ko')+'">'+(r.s==='ok'?'✔':'✖')+'</td>';
    });h+='</tr>'});
  TBL.innerHTML=h+'</tbody></table>';
  RES.textContent=ok+' de '+tot+' conexiones funcionan';
  say('Prueba total: '+ok+' de '+tot+' conexiones funcionan.',ok===tot?'':'e');
});

document.getElementById('estReset').addEventListener('click',function(){
  if(busy)return;reset();lines=[];draw();TBL.innerHTML='';RES.textContent='Listo para probar';say('Red reparada: todos los LEDs encendidos.');
});

draw();say('Red lista. Toca un equipo, una ✂ o el switch para provocar fallas.');
})();
