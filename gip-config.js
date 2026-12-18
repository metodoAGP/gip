// GIP · conexión con la base de datos (claves públicas, se pueden publicar)
window.GIP_SUPABASE_URL = 'https://tzykndverxmajhjaebbc.supabase.co';
window.GIP_SUPABASE_KEY = 'sb_publishable_313Deu_uBxEv0kiMZCNeGg_7ooDPtd7';
window.gipDB = window.supabase.createClient(window.GIP_SUPABASE_URL, window.GIP_SUPABASE_KEY);
window.GIP_ROLES = {
  admin_general: 'Administrador general', admin_pais: 'Administrador de país',
  gestor_zona: 'Gestor de zona SW', tecnico: 'Técnico SW',
  grupo_distribucion: 'Grupo de distribución', distribuidor: 'Distribuidor',
  comercial: 'Comercial distribución', tecnico_distribucion: 'Técnico distribución', grupo_talleres: 'Grupo de talleres',
  taller: 'Taller', pintor: 'Pintor', operario: 'Operario de taller (chapa o pintura)', gestor_red: 'Gestor de red'
};

// Compromiso de confidencialidad: hay que aceptarlo para usar GIP
(function(){
  var pag=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(['index.html','nueva-clave.html','404.html'].indexOf(pag)>=0)return;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function mostrar(c){
    var ov=document.createElement('div');
    ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','gipc-t');
    ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(16,24,40,.72);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.55 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    var parr=String(c.texto||'').split(/\n\s*\n/).map(function(p){return '<p style="margin:0 0 12px">'+esc(p.trim()).replace(/\n/g,'<br>')+'</p>'}).join('');
    ov.innerHTML='<div style="background:#fff;color:#1f2124;max-width:720px;width:100%;max-height:92vh;display:flex;flex-direction:column;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.35);overflow:hidden">'+
      '<div style="padding:20px 24px 12px;border-bottom:1px solid #e4e7ec"><div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#667085;font-weight:600">GIP · Gestión Integral Pintura</div>'+
      '<h2 id="gipc-t" style="margin:4px 0 0;font-size:20px;line-height:1.3">'+esc(c.titulo)+'</h2>'+
      (c.anterior?'<p style="margin:8px 0 0;color:#b54708;font-size:14px">El escrito ha cambiado desde la última vez que lo aceptaste. Léelo de nuevo, por favor.</p>':'<p style="margin:8px 0 0;color:#475467;font-size:14px">Hola'+(c.nombre?' '+esc(c.nombre):'')+'. Antes de entrar en GIP tienes que leer y aceptar este compromiso.</p>')+'</div>'+
      '<div id="gipc-x" tabindex="0" style="padding:16px 24px;overflow:auto;flex:1;font-size:14.5px">'+parr+'</div>'+
      '<div style="padding:14px 24px 18px;border-top:1px solid #e4e7ec;background:#f9fafb">'+
      '<label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;font-weight:600"><input type="checkbox" id="gipc-ok" style="width:18px;height:18px;margin-top:3px;flex:none"> He leído el compromiso de confidencialidad y uso colaborativo y lo acepto.</label>'+
      '<div id="gipc-e" style="color:#b42318;font-size:13.5px;margin-top:6px" hidden></div>'+
      '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px">'+
      '<button type="button" id="gipc-no" style="height:40px;padding:0 16px;border-radius:8px;border:1px solid #d0d5dd;background:#fff;color:#344054;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer">No acepto (salir)</button>'+
      '<button type="button" id="gipc-si" disabled style="height:40px;padding:0 18px;border-radius:8px;border:0;background:#0b1f3a;color:#fff;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;opacity:.45">Aceptar y entrar</button></div>'+
      '<p style="margin:10px 0 0;font-size:12.5px;color:#667085">Quedará registrado que lo has aceptado, con la fecha y la hora.</p></div></div>';
    document.body.appendChild(ov);document.documentElement.style.overflow='hidden';
    var ok=ov.querySelector('#gipc-ok'),si=ov.querySelector('#gipc-si'),no=ov.querySelector('#gipc-no'),er=ov.querySelector('#gipc-e');
    ok.onchange=function(){si.disabled=!ok.checked;si.style.opacity=ok.checked?'1':'.45'};
    si.onclick=function(){si.disabled=true;si.textContent='Guardando…';
      window.gipDB.rpc('aceptar_condiciones',{p_version:c.version,p_navegador:navigator.userAgent}).then(function(r){
        if(r.error){er.hidden=false;er.textContent=r.error.message;si.disabled=false;si.textContent='Aceptar y entrar';return}
        location.reload()})};
    no.onclick=function(){window.gipDB.auth.signOut().then(function(){location.replace('index.html')})};
    ov.querySelector('#gipc-x').focus();
  }
  function comprobar(){
    window.gipDB.auth.getSession().then(function(s){
      if(!s.data||!s.data.session)return;
      return window.gipDB.rpc('condiciones_pendientes').then(function(r){
        if(r.error||!r.data)return;   // sin el SQL instalado o nada pendiente: se sigue normal
        mostrar(r.data)});
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',comprobar);else comprobar();
})();

// Logo del grupo de distribución: todos los usuarios de un grupo ven su logo en lugar del de GIP
(function(){
  var pag=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(['index.html','nueva-clave.html','404.html'].indexOf(pag)>=0)return;
  var G=null,obs=null;
  var css='.gip-glogo{background:transparent!important;border-radius:0!important;object-fit:contain;padding:0!important;box-shadow:none!important}'+
    '.gip-gcab{display:block;max-height:54px;max-width:170px;object-fit:contain;margin-left:auto}'+
    'header .gip-gmini{height:40px;max-width:160px;object-fit:contain;margin-right:10px;flex:none}';
  function aplicar(){
    if(!G||!G.logo)return;
    // Todas las imágenes del logo de GIP (cabeceras, Pantalla KPIs, portadas de informes)
    document.querySelectorAll('img[src="favicon.svg"]:not([data-gip-g])').forEach(function(im){
      if(im.closest('.i-pie'))return;   // el pie de los informes sigue diciendo GIP
      im.setAttribute('data-gip-g','1');im.src=G.logo;im.alt=G.nombre||'';im.classList.add('gip-glogo');
      var h=+im.getAttribute('height')||im.clientHeight||40;   // mismo alto, ancho según el logo (apaisado)
      im.removeAttribute('width');im.style.width='auto';im.style.height=Math.round(h*1.2)+'px';im.style.maxWidth=(h*4)+'px';});
    // Cabecera normal: solo el logo del grupo y «con GIP»
    document.querySelectorAll('a.brand:not([data-gip-g])').forEach(function(a){
      a.setAttribute('data-gip-g','1');var b=a.querySelector('b'),s=a.querySelector('span');
      if(b)b.style.display='none';   // solo el logo, sin el nombre del grupo
      if(s)s.textContent='con GIP · Gestión Integral Pintura';});
    // Páginas con cabecera propia sin logo: se añade a la izquierda
    var h=document.querySelector('body > header, header.top');
    if(h&&!h.querySelector('[data-gip-g]')){var im=document.createElement('img');im.src=G.logo;im.alt=G.nombre||'';im.className='gip-gmini';im.setAttribute('data-gip-g','1');
      var w=h.querySelector('.wrap')||h;w.insertBefore(im,w.firstChild);if(getComputedStyle(w).display!=='flex'){w.style.display='flex';w.style.alignItems='center'}}
    // Informe de acción técnica
    document.querySelectorAll('.i-cab:not([data-gip-g])').forEach(function(c){c.setAttribute('data-gip-g','1');
      var im=document.createElement('img');im.src=G.logo;im.alt=G.nombre||'';im.className='gip-gcab';c.appendChild(im)});
  }
  function arrancar(g){
    G=g;if(!G||!G.logo)return;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    aplicar();
    if(!obs){obs=new MutationObserver(function(){aplicar()});obs.observe(document.body,{childList:true,subtree:true})}
  }
  function ir(){
    window.gipDB.auth.getSession().then(function(s){
      if(!s.data||!s.data.session)return;
      var k='gipGrupo:'+s.data.session.user.id,c=null;
      try{c=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
      if(c)arrancar(c);                                   // al instante, con lo guardado
      return window.gipDB.rpc('mi_grupo_marca').then(function(r){
        if(r.error)return;                                 // sin el SQL instalado: GIP normal
        var n=r.data||null;
        try{n?localStorage.setItem(k,JSON.stringify(n)):localStorage.removeItem(k)}catch(e){}
        if(JSON.stringify(n)!==JSON.stringify(c)){if(c)location.reload();else arrancar(n)}   // si cambió el logo, se recarga una vez
      });
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ir);else ir();
})();
