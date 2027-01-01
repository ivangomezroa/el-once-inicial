/* acta-futgal.js — El Once Inicial
   Lee la ficha de partido de futgal.es que el entrenador tiene abierta y
   la manda a la app. Lo carga el marcador del navegador, asi que el
   marcador nunca hay que volver a instalarlo: se cambia este archivo.  */
(function(){
  'use strict';
  var APP = 'https://app.elonceinicial.com';

  function aviso(txt, malo){
    var v=document.getElementById('oi-acta-aviso');
    if(!v){ v=document.createElement('div'); v.id='oi-acta-aviso';
      v.style.cssText='position:fixed;z-index:2147483647;top:14px;right:14px;max-width:320px;'
        +'padding:12px 16px;border-radius:8px;font:600 14px/1.4 system-ui,sans-serif;'
        +'box-shadow:0 6px 24px rgba(0,0,0,.35);';
      document.body.appendChild(v); }
    v.style.background = malo ? '#7a1a1a' : '#1B2A6B';
    v.style.color = '#fff';
    v.style.border = '2px solid ' + (malo ? '#e05252' : '#C8A84B');
    v.textContent = txt;
    if(!malo) setTimeout(function(){ if(v.parentNode) v.parentNode.removeChild(v); }, 4000);
  }

  var lim = function(s){ return String(s==null?'':s).replace(/\s+/g,' ').trim(); };
  var T   = function(e){ return lim(e && e.textContent); };
  var clase = function(e){ return (e && typeof e.className==='string') ? e.className : ((e&&e.getAttribute&&e.getAttribute('class'))||''); };
  var sinT = function(s){ return lim(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); };

  // (12') y tambien (90'+3)
  function minutoDe(s){
    var m = String(s||'').match(/\((\d+)'(?:\s*\+\s*(\d+))?\)/);
    if(!m) return null;
    return { min:+m[1], anadido: m[2]?+m[2]:0, texto:m[0].replace(/[()]/g,'') };
  }
  function quitaMinuto(s){ return lim(String(s||'').replace(/\(\d+'(?:\s*\+\s*\d+)?\)/,'')); }

  // El color del balon dice de que fue el gol (leyenda de la propia acta)
  function tipoGol(fila){
    var i = fila.querySelector('i[style]');
    var c = i ? ((i.getAttribute('style')||'').match(/color:\s*([^;]+)/)||['',''])[1] : '';
    c = c.replace(/\s/g,'').toLowerCase();
    if(/rgb\(21,114,228\)|#1572e4/.test(c)) return 'penalti';
    if(/^red$|#f00|#ff0000|rgb\(255,0,0\)/.test(c)) return 'propia';
    return 'gol';
  }

  function equipoVacio(nombre){
    return { nombre:nombre||'', goles:null, titulares:[], suplentes:[],
             cambios:[], tarjetas:[], ct:{}, jugadores:[] };
  }

  // ── El lector ────────────────────────────────────────────────
  function leeActaFutgal(doc){
    var cuerpo = doc.body;
    var aux = cuerpo.cloneNode(true);
    Array.prototype.forEach.call(aux.querySelectorAll('script,style,noscript'), function(e){ e.remove(); });
    var txt = lim(aux.textContent);

    var P = { fuente:'futgal', competicion:'', grupo:'', jornada:'', fecha:'', hora:'',
              temporada:'', estadio:'', ciudad:'', arbitros:[], nuestro:'',
              local:equipoVacio(''), visitante:equipoVacio(''), goles:[] };

    var mCab = txt.match(/Temporada\s+(\d{4}-\d{4})\s+Jornada\s+(\d+)\s+(\d{2}-\d{2}-\d{4})\s*(\d{1,2}:\d{2})?/i);
    if(mCab){ P.temporada=mCab[1]; P.jornada=mCab[2]; P.fecha=mCab[3]; P.hora=mCab[4]||''; }

    var mCmp = txt.match(/([A-ZÁÉÍÓÚÜÑ0-9ª\.\-\/\s]{5,60}?)\s*\(\s*GRUPO\s*([^\)]{1,20})\)/i);
    if(mCmp){
      // delante viene la hora pegada ("12:00 h TERCERA FEDERACION"): se quita
      P.competicion = lim(mCmp[1]).replace(/^[\d\s:]*h?\s*/i,'').replace(/^[\d\s:]+/,'');
      P.grupo = lim(mCmp[2]);
    } else {
      var mC2 = txt.match(/\d{1,2}:\d{2}\s*h?\s+([A-ZÁÉÍÓÚÜÑ][A-ZÁÉÍÓÚÜÑ0-9ª\.\-\/\s]{4,50})/);
      if(mC2) P.competicion = lim(mC2[1]);
    }

    // Estadio y ciudad: mejor de su propia casilla que del texto seguido,
    // porque detras viene ya el nombre del equipo local.
    function casilla(etiqueta){
      var re = new RegExp('^' + etiqueta + '\\s*:', 'i');
      var celdas = Array.prototype.filter.call(doc.querySelectorAll('*'), function(x){
        return x.children.length===0 && re.test(lim(x.textContent));
      });
      if(!celdas.length) return '';
      var t = lim(celdas[0].textContent), i = t.indexOf(':');
      if(lim(t.slice(i+1))) return lim(t.slice(i+1));
      var sig = celdas[0].nextElementSibling ||
                (celdas[0].parentElement && celdas[0].parentElement.nextElementSibling);
      return sig ? lim(sig.textContent) : '';
    }
    P.estadio = casilla('Estadio');
    P.ciudad  = casilla('Ciudad');

    var reArb = /(Árbitro Asistente|Cuarto Árbitro|Asistente|Árbitro|Arbitro)\s+([A-ZÁÉÍÓÚÜÑ][^\n]*?)\s*(?=Árbitro|Arbitro|Asistente|Cuarto|Goles|Estadio|$)/g, mA;
    var zonaArb = (txt.match(/Árbitros?(.*?)(?:Goles|Estadio)/i)||[])[1]||'';
    while((mA = reArb.exec(zonaArb))) P.arbitros.push({ cargo:lim(mA[1]), nombre:lim(mA[2]) });

    // Los dos equipos: primera tabla, fila de los nombres
    var tablas = Array.prototype.slice.call(doc.querySelectorAll('table'));
    for(var t=0; t<tablas.length && !P.local.nombre; t++){
      var fil = tablas[t].querySelectorAll('tr')[0];
      if(!fil) continue;
      var cel = Array.prototype.map.call(fil.children, T).filter(function(s){ return s.length>2; });
      if(cel.length===2 && !/\d{2}-\d{2}-\d{4}/.test(cel.join(' '))){
        P.local.nombre = cel[0]; P.visitante.nombre = cel[1];
      }
    }

    // Goles: la tabla que va debajo del titulo "Goles"
    var tGol = null;
    Array.prototype.forEach.call(doc.querySelectorAll('h1,h2,h3,h4,h5,h6,strong,b,span,div,td'), function(e){
      if(tGol || e.children.length) return;
      if(!/^Goles$/i.test(T(e))) return;
      var n = e.parentElement;
      for(var k=0;k<4 && n && !tGol;k++){ tGol = n.querySelector('table'); n = n.parentElement; }
    });
    if(tGol){
      Array.prototype.forEach.call(tGol.querySelectorAll('tr'), function(f){
        var txtF = T(f), mm = minutoDe(txtF);
        if(!mm) return;
        var nom = quitaMinuto(T(f.children[f.children.length-1]));
        if(!nom) return;
        P.goles.push({ jugador:nom, minuto:mm.min, anadido:mm.anadido,
                       minutoTexto:mm.texto, tipo:tipoGol(f), marcador:'' });
      });
    }

    // ── Cada equipo, en su bloque ──
    var titulos = Array.prototype.filter.call(doc.querySelectorAll('h1,h2,h3,h4,h5,h6'), function(e){
      return /^Titulares$/i.test(T(e));
    });
    var bloques = titulos.map(function(h){ return h.parentElement; });

    function leeBloque(caja, eq){
      var sec = '';
      Array.prototype.forEach.call(caja.children, function(n){
        var et = n.tagName, tx = T(n);
        if(/^H[1-6]$/.test(et)){
          if(/^(Titulares|Suplentes|Cuerpo T.cnico|Sustituciones|Tarjetas)$/i.test(tx)){
            sec = sinT(tx).replace('CUERPO TECNICO','CT').replace('SUSTITUCIONES','CAMBIOS');
            return;
          }
          if(sec==='CT' && tx.indexOf(':')>0){
            var i = tx.indexOf(':');
            eq.ct[lim(tx.slice(0,i))] = lim(tx.slice(i+1));
          }
          return;
        }
        if(et!=='TABLE') return;
        var filas = Array.prototype.slice.call(n.querySelectorAll('tr'));
        if(sec==='TITULARES' || sec==='SUPLENTES'){
          filas.forEach(function(f){
            var c = Array.prototype.map.call(f.children, T);
            var d = (c[0]||'').match(/^\d{1,2}$/) ? c[0] : '';
            var nm = lim(c.slice(1).join(' ')) || (d?'':c.join(' '));
            if(!nm) return;
            (sec==='TITULARES'?eq.titulares:eq.suplentes).push({ dorsal:d, nombre:nm });
          });
        } else if(sec==='CAMBIOS'){
          // cada tabla es un cambio: arriba el que entra, abajo el que sale con su minuto
          var f0 = filas[0], f1 = filas[1];
          if(!f0 || !f1) return;
          var c0 = Array.prototype.map.call(f0.children, T);
          var c1 = Array.prototype.map.call(f1.children, T);
          var mm = minutoDe(c1.join(' '));
          eq.cambios.push({
            entra:{ dorsal:(c0[0]||'').replace(/\D/g,''), nombre:quitaMinuto(c0[1]||'') },
            sale :{ dorsal:(c1[0]||'').replace(/\D/g,''), nombre:quitaMinuto(c1[1]||'') },
            minuto: mm?mm.min:null, anadido: mm?mm.anadido:0
          });
        } else if(sec==='TARJETAS'){
          filas.forEach(function(f){
            var mm = minutoDe(T(f)); if(!mm) return;
            var img = f.querySelector('img');
            var arch = img ? (img.getAttribute('src')||'').split('/').pop().split('?')[0].toLowerCase() : '';
            var tipo = /roja|rojo|expul/.test(arch) ? 'roja' : 'amarilla';
            eq.tarjetas.push({ dorsal:'', nombre:quitaMinuto(T(f.children[f.children.length-1])),
                               minuto:mm.min, anadido:mm.anadido, tipo:tipo });
          });
        }
      });
    }

    if(bloques[0]) leeBloque(bloques[0], P.local);
    if(bloques[1]) leeBloque(bloques[1], P.visitante);

    cierra(P);
    return P;
  }

  // ── Dos amarillas son una roja, y de ahi salen los minutos ───
  function cierra(P){
    var FIN = 90;
    var lados = ['local','visitante'];

    // de que equipo es cada gol, por el nombre del que lo mete
    P.goles.forEach(function(g){
      var de = '';
      lados.forEach(function(l){
        var eq = P[l];
        var esta = eq.titulares.concat(eq.suplentes).some(function(j){ return sinT(j.nombre)===sinT(g.jugador); });
        if(esta) de = l;
      });
      g.equipo = de;
      // la propia puerta suma para el contrario
      g.para = (g.tipo==='propia') ? (de==='local'?'visitante':(de==='visitante'?'local':'')) : de;
    });
    var gl = P.goles.filter(function(g){ return g.para==='local'; }).length;
    var gv = P.goles.filter(function(g){ return g.para==='visitante'; }).length;
    if(P.goles.length && P.goles.every(function(g){ return g.para; })){
      P.local.goles = gl; P.visitante.goles = gv;
    }

    lados.forEach(function(lado){
      var eq = P[lado], fichas = {}, orden = [];
      function mete(j, titular){
        var k = j.dorsal || ('x'+j.nombre);
        if(fichas[k]) return;
        fichas[k] = { dorsal:j.dorsal, nombre:j.nombre, titular:titular,
                      entra: titular?0:null, sale:null, goles:0, amarillas:0, rojas:0, jid:'' };
        orden.push(k);
      }
      eq.titulares.forEach(function(j){ mete(j,true); });
      eq.suplentes.forEach(function(j){ mete(j,false); });
      function busca(dorsal, nombre){
        if(dorsal && fichas[dorsal]) return fichas[dorsal];
        for(var k in fichas){ if(sinT(fichas[k].nombre)===sinT(nombre)) return fichas[k]; }
        return null;
      }
      eq.cambios.forEach(function(c){
        var e = busca(c.entra.dorsal, c.entra.nombre), s = busca(c.sale.dorsal, c.sale.nombre);
        if(e && e.entra==null) e.entra = c.minuto;
        if(s && s.sale==null)  s.sale  = c.minuto;
      });
      // segunda amarilla = expulsion
      var vistas = {};
      eq.tarjetas.forEach(function(t){
        var f = busca(t.dorsal, t.nombre);
        var k = sinT(t.nombre);
        if(t.tipo==='amarilla'){
          vistas[k] = (vistas[k]||0) + 1;
          if(vistas[k]===2){ t.dobleAmarilla = true; }
        }
        if(!f) return;                      // puede ser del cuerpo tecnico
        if(t.dorsal==='' && f.dorsal) t.dorsal = f.dorsal;
        if(t.tipo==='roja' || t.dobleAmarilla){
          f.rojas++;
          if(f.sale==null) f.sale = Math.min(t.minuto, FIN);
        }
        if(t.tipo==='amarilla') f.amarillas++;
      });
      P.goles.forEach(function(g){
        if(g.equipo && g.equipo!==lado) return;
        var f = busca('', g.jugador);
        if(f) f.goles++;
      });
      eq.jugadores = orden.map(function(k){ return fichas[k]; }).map(function(f){
        var jugo = f.entra!=null, sale = (f.sale==null?FIN:Math.min(f.sale,FIN));
        f.minutos = jugo ? Math.max(0, sale - f.entra) : 0;
        f.jugo = jugo;
        return f;
      }).sort(function(a,b){ return (+a.dorsal||99)-(+b.dorsal||99); });
    });
    return P;
  }

  // ── De la pagina a la app ────────────────────────────────────
  function arranca(){
    if(!/futgal\.es/i.test(location.hostname)){
      aviso('Esto se usa estando en la ficha de un partido de futgal.es', true); return;
    }
    aviso('Leyendo el acta…');
    var dir = location.href.split('#')[0];
    fetch(dir, { credentials:'include' })
      .then(function(r){ return r.arrayBuffer(); })
      .then(function(buf){
        var txt = new TextDecoder('utf-8').decode(buf);
        var m = txt.match(/charset["']?\s*[:=]\s*["']?([\w-]+)/i);
        var cs = (m?m[1]:'utf-8').toLowerCase();
        if(cs !== 'utf-8'){ try{ txt = new TextDecoder(cs).decode(buf); }catch(e){} }
        var doc = new DOMParser().parseFromString(txt, 'text/html');
        var P = leeActaFutgal(doc);
        if(!P.local.nombre || !P.local.titulares.length){
          aviso('Esta página no parece una ficha de partido con alineaciones', true); return;
        }
        P.origen = dir;
        var destino = APP + '/datos.html#acta=' + encodeURIComponent(JSON.stringify(P));
        var v = null;
        try{ v = window.open(destino, '_blank'); }catch(e){}
        if(v) aviso('Acta de la jornada ' + (P.jornada||'?') + ' enviada a El Once Inicial');
        else  enlaceAMano(destino, P);   // el navegador ha frenado la ventana nueva
      })
      .catch(function(e){ aviso('No he podido leer el acta: ' + e.message, true); });
  }

  // Si el navegador no deja abrir la ventana, se deja el enlace a mano
  function enlaceAMano(destino, P){
    var v = document.getElementById('oi-acta-aviso');
    if(!v){ aviso('…'); v = document.getElementById('oi-acta-aviso'); }
    v.textContent = '';
    var t = document.createElement('div');
    t.textContent = 'Acta de la jornada ' + (P.jornada||'?') + ' lista. El navegador no ha dejado '
                  + 'abrir la app solo, así que:';
    var a = document.createElement('a');
    a.href = destino; a.target = '_blank';
    a.textContent = '→ Abrir El Once Inicial con esta acta';
    a.style.cssText = 'display:inline-block;margin-top:8px;background:#C8A84B;color:#0d1530;'
                    + 'font-weight:700;padding:6px 12px;border-radius:6px;text-decoration:none;';
    v.appendChild(t); v.appendChild(a);
  }

  window.OIActaFutgal = { lee: leeActaFutgal, cierra: cierra };
  if(!window.__OI_ACTA_SOLO_CARGAR) arranca();
})();
