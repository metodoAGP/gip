// =====================================================================
// GIP · Coach GIP: piezas comunes del Centro del taller y de la página Coach GIP
//  · GipCoach.modal(html)        ventana sobre la página
//  · GipCoach.firma(el)          recuadro para firmar con el dedo o el ratón
//  · GipCoach.firmarDocumento()  documento + nombre + firma + «acepto»
//  · GipCoach.verAcuerdo(id)     acuerdo firmado, con sus firmas e impresión
// =====================================================================
(function(){
  var db=window.gipDB;
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var fh=function(t){return t?new Date(t).toLocaleString('es-ES',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—'};
  var css=document.createElement('style');
  css.textContent='.gc-capa{position:fixed;inset:0;z-index:200;background:rgba(10,20,40,.45);display:grid;place-items:center;padding:16px}'+
    '.gc-mod{background:#fff;border-radius:16px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:22px 24px;box-shadow:0 20px 60px rgba(0,0,0,.25);font:14px/1.5 Inter,system-ui,sans-serif;color:#404041}'+
    '.gc-mod h2{margin:0 0 4px;font:800 24px/1.1 "Barlow Condensed",Arial,sans-serif;text-transform:uppercase;color:#00369C}'+
    '.gc-doc{white-space:pre-wrap;background:#F7F8FB;border:1px solid #DCE2EB;border-radius:10px;padding:14px 16px;max-height:38vh;overflow:auto;font-size:13px;margin:12px 0}'+
    '.gc-pad{position:relative;border:2px dashed #B8C9EC;border-radius:12px;background:#fff;height:150px;touch-action:none}'+
    '.gc-pad canvas{width:100%;height:100%;display:block;cursor:crosshair}'+
    '.gc-pad span{position:absolute;left:12px;bottom:8px;font-size:12px;color:#8A8C8E;pointer-events:none}'+
    '.gc-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:14px}'+
    '.gc-btn{border:0;border-radius:10px;padding:10px 16px;font:600 14px Inter,sans-serif;cursor:pointer;background:#00369C;color:#fff}'+
    '.gc-btn.sec{background:#fff;color:#404041;border:1px solid #DCE2EB}.gc-btn.rojo{background:#F5333F}.gc-btn:disabled{opacity:.5;cursor:default}'+
    '.gc-in{width:100%;border:1px solid #DCE2EB;border-radius:10px;padding:10px 12px;font:14px Inter,sans-serif;color:#404041;box-sizing:border-box}'+
    '.gc-lab{display:block;font-weight:600;font-size:13px;margin:12px 0 4px}'+
    '.gc-ok{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:13px}'+
    '.gc-fir{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}.gc-fir div{border:1px solid #DCE2EB;border-radius:10px;padding:10px}'+
    '.gc-fir img{max-width:100%;height:90px;object-fit:contain;display:block}.gc-fir small{display:block;color:#686A6C}'+
    '.gc-hue{font:11px ui-monospace,Menlo,monospace;color:#686A6C;word-break:break-all;margin-top:10px}';
  document.head.appendChild(css);

  function modal(html){var c=document.createElement('div');c.className='gc-capa';c.innerHTML='<div class="gc-mod" role="dialog" aria-modal="true">'+html+'</div>';
    document.body.appendChild(c);c.addEventListener('click',function(e){if(e.target===c)c.remove()});
    document.addEventListener('keydown',function k(e){if(e.key==='Escape'){c.remove();document.removeEventListener('keydown',k)}});return c}

  // Recuadro de firma: guarda trazos y devuelve la imagen PNG
  function firma(el){
    el.innerHTML='<canvas></canvas><span>Firma aquí con el dedo o con el ratón</span>';
    var cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),traz=0,dib=false,ult=null;
    function tam(){var r=cv.getBoundingClientRect(),k=window.devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;ctx.scale(k,k);ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#0B1F4D'}
    tam();
    function p(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    cv.addEventListener('pointerdown',function(e){dib=true;ult=p(e);cv.setPointerCapture(e.pointerId);el.querySelector('span').style.display='none'});
    cv.addEventListener('pointermove',function(e){if(!dib)return;var q=p(e);ctx.beginPath();ctx.moveTo(ult[0],ult[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ult=q;traz++});
    ['pointerup','pointercancel','pointerleave'].forEach(function(n){cv.addEventListener(n,function(){dib=false})});
    return {vacia:function(){return traz<8},png:function(){return cv.toDataURL('image/png')},
            borrar:function(){ctx.clearRect(0,0,cv.width,cv.height);traz=0;el.querySelector('span').style.display=''}};
  }

  // Documento + nombre + firma + «He leído y acepto»; resuelve {nombre, firma} o null
  function firmarDocumento(o){
    return new Promise(function(ok){
      var c=modal('<h2>'+esc(o.titulo)+'</h2><p style="margin:0;color:#686A6C">'+esc(o.sub||'')+'</p><div class="gc-doc">'+esc(o.documento)+'</div>'+
        '<label class="gc-lab">Nombre y apellidos de quien firma</label><input class="gc-in" id="gcNom" value="'+esc(o.nombre||'')+'" autocomplete="name">'+
        '<label class="gc-lab">Firma</label><div class="gc-pad" id="gcPad"></div>'+
        '<label class="gc-ok"><input type="checkbox" id="gcAcepto"> <span>'+esc(o.acepto)+'</span></label>'+
        '<div class="gc-row"><button class="gc-btn sec" id="gcBorrar" type="button">Borrar firma</button><button class="gc-btn sec" id="gcNo" type="button">Cancelar</button><button class="gc-btn" id="gcSi" type="button">'+esc(o.boton||'Firmar')+'</button></div>');
      var pad=firma(c.querySelector('#gcPad'));
      c.querySelector('#gcBorrar').onclick=function(){pad.borrar()};
      c.querySelector('#gcNo').onclick=function(){c.remove();ok(null)};
      c.querySelector('#gcSi').onclick=function(){
        var n=c.querySelector('#gcNom').value.trim();
        if(!n){alert('Escribe tu nombre y apellidos');return}
        if(pad.vacia()){alert('Firma en el recuadro');return}
        if(!c.querySelector('#gcAcepto').checked){alert('Marca la casilla de aceptación');return}
        var r={nombre:n,firma:pad.png()};c.remove();ok(r)};
    });
  }

  // Acuerdo firmado: texto, firmas, huella e impresión
  async function verAcuerdo(id){
    var r=await db.rpc('coach_acuerdo',{p_id:id});
    if(r.error||!r.data){alert('No se ha podido abrir el acuerdo'+(r.error?': '+r.error.message:''));return}
    var a=r.data,est={solicitado:'Pendiente de la firma del coach',vigente:'En vigor',rechazado:'Rechazado por el coach',revocado:'Terminado',caducado:'Caducado'}[a.estado]||a.estado;
    var f=function(nom,img,cuando,quien){return '<div><small>'+quien+'</small>'+(img?'<img src="'+img+'" alt="Firma de '+esc(nom)+'">':'<p style="height:90px;display:grid;place-items:center;color:#8A8C8E;margin:0">Pendiente</p>')+'<b>'+esc(nom||'—')+'</b><small>'+(cuando?'Firmado el '+fh(cuando):'')+'</small></div>'};
    var cuerpo='<div class="gc-doc" style="max-height:none">'+esc(a.documento)+'</div><div class="gc-fir">'+f(a.taller_nombre,a.taller_firma,a.taller_firmado,'Por el taller · '+esc(a.taller))+f(a.coach_nombre,a.coach_firma,a.coach_firmado,'Coach GIP · '+esc(a.coach))+'</div>'+
      '<p style="margin:12px 0 0"><b>Estado:</b> '+esc(est)+(a.desde?' · en vigor del '+fh(a.desde)+' al '+fh(a.hasta):'')+(a.fin?' · terminado el '+fh(a.fin)+(a.fin_motivo?' ('+esc(a.fin_motivo)+')':''):'')+'</p>'+
      '<div class="gc-hue">Huella SHA-256 del texto: '+esc(a.huella)+(a.huella_ok?' · ✓ el texto no se ha modificado desde la firma':' · ⚠ el texto no coincide con la huella')+'</div>';
    var c=modal('<h2>Acuerdo Coach GIP</h2><p style="margin:0;color:#686A6C">'+esc(a.taller)+' · '+esc(a.coach)+'</p>'+cuerpo+
      '<div class="gc-row"><button class="gc-btn sec" id="gcCerrar" type="button">Cerrar</button><button class="gc-btn" id="gcImp" type="button">Imprimir o guardar PDF</button></div>');
    c.querySelector('#gcCerrar').onclick=function(){c.remove()};
    c.querySelector('#gcImp').onclick=function(){var w=window.open('','_blank');if(!w){alert('Permite las ventanas emergentes para imprimir');return}
      w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Acuerdo Coach GIP · '+esc(a.taller)+'</title><style>body{font:13px/1.5 Arial,sans-serif;color:#222;margin:24px}h1{font-size:20px;color:#00369C;margin:0}.gc-doc{white-space:pre-wrap;margin:14px 0}.gc-fir{display:grid;grid-template-columns:1fr 1fr;gap:18px}.gc-fir div{border:1px solid #ccc;border-radius:8px;padding:10px}.gc-fir img{height:90px;max-width:100%;object-fit:contain;display:block}small{display:block;color:#666}.gc-hue{font:10px monospace;color:#666;word-break:break-all;margin-top:12px}</style></head><body><h1>Acuerdo Coach GIP</h1>'+cuerpo+'<script>window.onload=function(){window.print()}<\/script></body></html>');w.document.close()};
  }

  window.GipCoach={modal:modal,firma:firma,firmarDocumento:firmarDocumento,verAcuerdo:verAcuerdo,esc:esc,fh:fh};
})();
