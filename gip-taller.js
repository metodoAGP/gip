// =====================================================================
// GIP Taller · barra común del núcleo de gestión del taller
// Une el Centro del taller, el Generador OT, el Planificador, el Reloj de
// fichajes y Mi taller: mismo logo, mismo taller, mismo menú y atajos
// (Alt+1…5). Solo añade la barra; no cambia nada de cada herramienta.
// Expone window.gipTaller (promesa) con { T, talleres, info } para el Centro.
// =====================================================================
(function(){
  var qs=new URLSearchParams(location.search);
  // El Generador OT en modo jornada del técnico no es del taller: sin barra
  if(qs.get('accion')||qs.get('demo'))return;
  var tool=document.body&&document.body.dataset.tool;if(!tool||tool==='op')return;

  var I={
    inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    ot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/></svg>',
    fich:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
    equipo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-4 3.2-6 6.5-6s5.9 2 6.5 6M16 5a3.5 3.5 0 010 7M18 14c2.2.5 3.5 2.4 3.9 5"/></svg>'
  };
  // Orden = el viaje del coche: entra (OT) → se planifica → se trabaja (fichajes)
  var MENU=[['inicio','Inicio','taller.html',null],['ot','Recepción OT','generador-ot.html','generador_ot'],
            ['plan','Planificador','planificador.html','planificador'],['fich','Fichajes','fichaje.html','planificador'],['equipo','Mi taller','mitaller.html','equipo']];

  var T=qs.get('t');try{T=T||localStorage.getItem('gipPL_taller')}catch(e){}
  var bar=document.createElement('div');bar.className='gt-bar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','GIP Taller');
  bar.innerHTML='<div class="gt-in"><a class="gt-logo" href="taller.html" title="Centro del taller"><img src="favicon.svg" alt=""><b>GIP <i>Taller</i></b></a>'+
    '<span class="gt-tall" id="gtTall"></span><nav class="gt-nav">'+
    MENU.map(function(m,i){return '<a data-k="'+m[0]+'" href="'+m[2]+'"'+(m[0]===tool?' aria-current="page"':'')+' title="'+m[1]+' (Alt+'+(i+1)+')">'+I[m[0]]+'<span>'+m[1]+'</span><kbd>Alt '+(i+1)+'</kbd></a>'}).join('')+
    '</nav><div class="gt-der"><span class="gt-reloj" id="gtReloj"></span><a class="gt-panel" href="panel.html">Mi panel GIP</a></div></div>';
  document.body.insertBefore(bar,document.body.firstChild);

  function enlaces(){bar.querySelectorAll('.gt-nav a,.gt-logo').forEach(function(a){var u=a.getAttribute('href').split('?')[0];a.href=T?u+'?t='+encodeURIComponent(T):u})}
  function hora(){var d=new Date();document.getElementById('gtReloj').textContent=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}
  hora();setInterval(hora,15000);enlaces();
  // Atajos: Alt+1 … Alt+5
  document.addEventListener('keydown',function(e){if(!e.altKey||e.ctrlKey||e.metaKey)return;var n=+e.key;if(n>=1&&n<=MENU.length){e.preventDefault();location.href=bar.querySelectorAll('.gt-nav a')[n-1].href}});

  var listo;window.gipTaller=new Promise(function(r){listo=r});
  var LISTA=[];
  function nombre(){var el=document.getElementById('gtTall'),x=LISTA.find(function(t){return t.id===T});
    if(LISTA.length>1){   // varios talleres: se elige aquí y la página se abre con ese taller
      el.innerHTML='<select aria-label="Taller">'+LISTA.map(function(t){return '<option value="'+t.id+'"'+(t.id===T?' selected':'')+'>'+String(t.nombre).replace(/[<>&"]/g,'')+'</option>'}).join('')+'</select>';
      el.querySelector('select').onchange=function(){var u=new URL(location.href);u.searchParams.set('t',this.value);try{localStorage.setItem('gipPL_taller',this.value)}catch(e){}location.href=u.toString()};
    }else el.textContent=x?x.nombre:''}
  function cambiar(nuevo){if(!nuevo||nuevo===T)return;T=nuevo;try{localStorage.setItem('gipPL_taller',T)}catch(e){}enlaces();nombre();permisos()}
  function permisos(){
    if(!T||!window.gipDB)return Promise.resolve(null);
    return window.gipDB.rpc('taller_info',{p_taller:T}).then(function(r){
      var info=r.data||null,mod=(info&&info.modulos)||{},mn=(info&&info.modulos_nivel)||{};
      MENU.forEach(function(m){if(!m[3])return;var a=bar.querySelector('[data-k="'+m[0]+'"]'),ok=(mod[m[3]]||0)>0;
        a.classList.toggle('gt-off',!ok);a.title=m[1]+(ok?'':' · se activa con el nivel '+((mn[m[3]]||{}).nivel||'superior'))+' (Alt+'+(MENU.indexOf(m)+1)+')'});
      return info});
  }
  // Si la herramienta cambia de taller con su propio selector, la barra lo sigue
  document.addEventListener('change',function(e){var id=e.target&&e.target.id;if(id==='taller'||id==='tsel')cambiar(e.target.value)});

  function arrancar(){
    if(!window.gipDB){listo({T:T,talleres:[],info:null});return}
    window.gipDB.auth.getSession().then(function(s){
      if(!s.data||!s.data.session){listo({T:T,talleres:[],info:null});return}
      return window.gipDB.rpc('mis_talleres_nivel').then(function(r){
        LISTA=(r.data||[]);
        if(!T||!LISTA.some(function(t){return t.id===T}))T=LISTA[0]?LISTA[0].id:T;
        try{if(T)localStorage.setItem('gipPL_taller',T)}catch(e){}
        enlaces();nombre();
        return permisos().then(function(info){listo({T:T,talleres:LISTA,info:info})});
      });
    }).catch(function(){listo({T:T,talleres:LISTA,info:null})});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrancar);else arrancar();
})();
