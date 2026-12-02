/* Carga las fotos de la carpeta images/ sin importar la extensión.
   Los nombres ya coinciden con tus archivos: maqueta, pc1Bus, pc2bus, pc3Bus, servidor, impresorabus
   (.jpeg .jpg .png .webp .avif) */
document.querySelectorAll('img[data-name]').forEach(function(img){
  var base=img.dataset.name,names=[base,base.toLowerCase(),base.charAt(0).toUpperCase()+base.slice(1)].filter(function(v,i,a){return a.indexOf(v)===i}),
      exts=['jpeg','jpg','png','webp','avif'],tries=[];
  names.forEach(function(n){exts.forEach(function(e){tries.push('images/'+n+'.'+e)})});
  var i=0;
  function next(){
    if(i>=tries.length){img.removeAttribute('src');img.closest('figure').classList.add('missing');return}
    img.src=tries[i++];
  }
  img.addEventListener('load',function(){img.closest('figure').classList.remove('missing')});
  img.addEventListener('error',next);
  next();
});
