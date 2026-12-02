// lluvia del hero
(function(){var d=document.getElementById('drops');for(var i=0;i<40;i++){var e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.animationDuration=(1.2+Math.random()*1.6)+'s';e.style.animationDelay=(-Math.random()*3)+'s';d.appendChild(e)}})();

var fmt=function(n){return Math.round(n).toLocaleString('es-MX')};

// ---- simulador ----
var CAPS=[600,1100,2500,5000,10000,20000];
function sim(){
  var a=+area.value,m=+mm.value,c=CAPS[+cap.value];
  areaV.textContent=a;mmV.textContent=m;capV.textContent=fmt(c);
  var t=a*m,u=t*.85;
  litros.textContent=fmt(t)+' L';util.textContent=fmt(u)+' L';
  nivel.style.width=Math.min(100,u/c*100)+'%';
  simMsg.textContent=u>c?'La cisterna se llena y sobran '+fmt(u-c)+' L: conviene un rebosadero o un depósito mayor.':'Cabe todo: la cisterna queda al '+Math.round(u/c*100)+' %.';
}
['area','mm','cap'].forEach(function(i){document.getElementById(i).addEventListener('input',sim)});sim();

// ---- modelo de fallas ----
var FALLAS={
  canaleta:{nodo:'canaleta',nivel:'bad',msg:'Canaleta tapada: el agua se desborda y se pierde ~40 %.',perd:.40},
  fuga:{nodo:'tuberia',nivel:'bad',msg:'Fuga en tubería: se escapa ~25 % del agua conducida.',perd:.25},
  filtro:{nodo:'filtro',nivel:'warn',msg:'Filtro saturado: pasa menos agua (~30 % menos) y baja la limpieza.',perd:.30},
  tapa:{nodo:'cisterna',nivel:'warn',msg:'Cisterna destapada: entra suciedad y mosquitos; calidad en riesgo.',perd:.05,calidad:true},
  rebose:{nodo:'rebosadero',nivel:'warn',msg:'Sin rebosadero: si se llena, el agua inunda alrededor.',perd:0,riesgo:true}
};
function probar(fallas,area,mmL,cap){
  var agua=area*mmL,log=[],nodos={},calidad=100,riesgo=false;
  log.push('Lluvia: '+mmL+' mm sobre '+area+' m² = '+fmt(agua)+' L brutos');
  agua*=.85;log.push('Pérdidas normales (≈15 %): quedan '+fmt(agua)+' L');
  fallas.forEach(function(k){
    var f=FALLAS[k],antes=agua;
    agua*=(1-f.perd);nodos[f.nodo]=f.nivel;
    if(f.calidad)calidad-=45;if(k==='filtro')calidad-=25;if(f.riesgo)riesgo=true;
    log.push({t:f.nivel==='bad'?'e':'w2',s:'⚠ '+f.msg+(f.perd?' ('+fmt(antes)+' → '+fmt(agua)+' L)':'')});
  });
  var guard=Math.min(agua,cap),sobra=agua-guard;
  if(sobra>0){log.push('La cisterna ('+fmt(cap)+' L) se llena; sobran '+fmt(sobra)+' L.');
    if(riesgo){nodos.cisterna='bad';calidad-=10;log.push({t:'e',s:'✖ Sin rebosadero, el exceso inunda la zona.'})}}
  var estado=(!fallas.length)?'ok':(guard<.5*area*mmL*.85||calidad<50)?'ko':'mid';
  return{guardado:guard,calidad:Math.max(0,calidad),nodos:nodos,log:log,estado:estado,fallas:fallas};
}
var sel={};
chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.f;sel[k]=!sel[k];b.setAttribute('aria-pressed',!!sel[k])});
function mostrar(r){
  document.querySelectorAll('#flow .node').forEach(function(n){n.className='node'+(r.nodos[n.dataset.n]?' '+r.nodos[n.dataset.n]:'')});
  log.innerHTML=r.log.map(function(l){return typeof l==='string'?l:'<span class="'+l.t+'">'+l.s+'</span>'}).join('\n');
  var txt={ok:'Sistema sano',mid:'Funciona con fallas',ko:'Falla grave'}[r.estado];
  res.textContent=txt+' · '+fmt(r.guardado)+' L guardados · calidad '+r.calidad+' %';
}
run.addEventListener('click',function(){
  var f=Object.keys(sel).filter(function(k){return sel[k]});
  mostrar(probar(f,50,20,1100));
});
all.addEventListener('click',function(){
  var esc=[[]].concat(Object.keys(FALLAS).map(function(k){return[k]}),[Object.keys(FALLAS)]);
  var rows=esc.map(function(f){var r=probar(f,50,20,1100);
    var cls={ok:'ok',mid:'mid',ko:'ko'}[r.estado],lbl={ok:'Aprobado',mid:'Con riesgo',ko:'Falla'}[r.estado];
    return '<tr><td>'+(f.length?f.length>1?'Todas a la vez':FALLAS[f[0]].msg.split(':')[0]:'Sin fallas')+'</td><td>'+fmt(r.guardado)+' L</td><td>'+r.calidad+' %</td><td class="'+cls+'">'+lbl+'</td></tr>'}).join('');
  tbl.innerHTML='<table><thead><tr><th>Escenario</th><th>Agua guardada</th><th>Calidad</th><th>Resultado</th></tr></thead><tbody>'+rows+'</tbody></table>';
  mostrar(probar(esc[esc.length-1],50,20,1100));
});