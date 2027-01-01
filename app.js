
/* La base de jugadores vive en localStorage (`oi_jugadores_v1`) y viaja a
   la nube con el botón de Análisis. Aquí había una migración del proyecto
   Supabase antiguo que ya nadie llamaba; se ha quitado para no dejar una
   puerta abierta a datos viejos. */

// El 11 Inicial — v3.9 build 1780654533
// ── ALMACENAMIENTO LOCAL ──────────────────────────────────────
// ── ESTADOS ───────────────────────────────────────────────────────
const EST = {
  "EN PLANTILLA":          {bg:"#FFFFFF",tx:"#1B2A6B",bd:"#1B2A6B"},
  "INTERESA RENOVAR":      {bg:"#D6FC79",tx:"#1B2A6B"},
  "INTERESA":              {bg:"#1B2A6B",tx:"#FFFFFF"},
  "TANTEADO":              {bg:"#09626D",tx:"#FFFFFF"},
  "INTERESA CESIÓN":       {bg:"#0532FF",tx:"#FFFFFF"},
  "CON PROPUESTA":         {bg:"#FFFF00",tx:"#1B2A6B"},
  "CON PROPUESTA RENOV.":  {bg:"#C5E1B4",tx:"#1B2A6B"},
  "FIRMADO":               {bg:"#4372C4",tx:"#FFFFFF"},
  "RENOVADO":              {bg:"#09FA05",tx:"#1B2A6B"},
  "FICHADO POR OTRO":      {bg:"#FE7E79",tx:"#1B2A6B"},
  "RENOVADO POR SU CLUB":  {bg:"#BF0001",tx:"#FFFFFF"},
  "ROTAS NEGOCIA.":        {bg:"#FF0000",tx:"#FFFFFF"},
  "A LA ESPERA":           {bg:"#E1AB11",tx:"#FFFFFF"},
  "CONSEGUIR INFO":        {bg:"#393838",tx:"#FFFFFF"},
  "POSIBLE BAJA":          {bg:"#ED7D31",tx:"#FFFFFF"},
  "NO RENOVAR":            {bg:"#C55912",tx:"#FFFFFF"},
  "NO INTERESA":           {bg:"#808080",tx:"#FFFFFF"},
  "PARA FILIAL":           {bg:"#BFBEBF",tx:"#1B2A6B"},
  "ACTUALIZADO":           {bg:"#09FA05",tx:"#1B2A6B"},
  "RETIRADO":              {bg:"#808080",tx:"#FFFFFF"},
  "FUTURIBLES":            {bg:"#00B0F0",tx:"#FFFFFF"},
};
const es = e => EST[e] || {bg:"#888",tx:"#fff"};

// ── ICONOS ────────────────────────────────────────────────────────
const ICO = [
  {id:"cap", e:"🅒",  l:"Capitán"},
  {id:"gol", e:"⚽",  l:"Goleador"},
  {id:"ray", e:"⚡",  l:"Desequilibrio"},
  {id:"pot", e:"🏃",  l:"Potente"},
  {id:"abp", e:"🎯",  l:"Lanzador ABP"},
  {id:"tiro",e:"🔫",  l:"Tiro exterior"},
  {id:"pun", e:"👊",  l:"Peleón en duelos"},
  {id:"int", e:"⚔️", l:"Presión"},
  {id:"str", e:"⭐",  l:"Destacado"},
  {id:"aer", e:"✈️", l:"Juego aéreo"},
  {id:"mov", e:"🔄",  l:"Movilidad"},
  {id:"bbx", e:"↔️", l:"Box to box"},
  {id:"pie", e:"🦶",  l:"Buen pie"},
  {id:"puz", e:"🧩",  l:"Polivalente"},
  {id:"tem", e:"🌡️", l:"Temperamental"},
];
const ie = id => ICO.find(x => x.id === id)?.e || "";

// ── POSICIONES ────────────────────────────────────────────────────
const TODAS_POS = ["P1","P2","P3","P4","P5","P6","P7","P8","P9","P10","P11"];
// Las mismas categorías en el registro y en la edición de la ficha: antes
// el registro tenía desplegable y la edición texto libre, así que al
// editar se perdía o se escribía distinto.
const CATEGORIAS = ["","1ª División","2ª División","1ª Federación","2ª Federación",
                    "3ª Federación","Liga Extranjera","Sin club","Retirado"];
const PCC = {P1:"#C8A84B",P2:"#00B0F0",P3:"#00B0F0",P4:"#00B0F0",P5:"#00B0F0",
             P6:"#27AE60",P7:"#E74C3C",P8:"#27AE60",P9:"#E74C3C",P10:"#27AE60",P11:"#E74C3C"};
const PCT = {P1:"#1B2A6B",P2:"#1B2A6B",P3:"#1B2A6B",P4:"#1B2A6B",P5:"#1B2A6B",
             P6:"#fff",P7:"#fff",P8:"#fff",P9:"#fff",P10:"#fff",P11:"#fff"};
const pc = p => { const b=(p||"").split(/[,/]/)[0].trim(); return PCC[b]||"#555"; };
const pt = p => { const b=(p||"").split(/[,/]/)[0].trim(); return PCT[b]||"#fff"; };
// Devuelve array de posiciones de un jugador
const jugPos = j => (j.pos||"").split(/[,/]/).map(p=>p.trim()).filter(Boolean);

const SECS = ["PORTEROS","CENTRALES","LATERALES","MC / PIVOTES","INTERIORES","INT. MEDIA PUNTAS","EXTREMOS","DELANTEROS"];
// Para los jugadores que se crean desde un campograma: el puesto dice en
// qué grupo de la Base de datos tienen que salir.
const SEC_POS = {P1:"PORTEROS",P2:"LATERALES",P3:"LATERALES",P4:"CENTRALES",P5:"CENTRALES",
                 P6:"MC / PIVOTES",P8:"INTERIORES",P10:"INT. MEDIA PUNTAS",
                 P7:"EXTREMOS",P11:"EXTREMOS",P9:"DELANTEROS"};
const secDePos = p => SEC_POS[(p||"").split(/[,\/]/)[0].trim()] || "MC / PIVOTES";

// ── SISTEMAS DE JUEGO ─────────────────────────────────────────────
const SISTEMAS = {
  "1-4-3-3": [
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#E74C3C",tx:"#fff"},
     {k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · Int. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · Int. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-3-5-2": [
    [{k:"P9", lb:"9 · Del. izq",   bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Del. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Carril izq",bg:"#27AE60",tx:"#fff"},
     {k:"P10",lb:"10 · Int. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · Int. dcho",  bg:"#27AE60",tx:"#fff"},
     {k:"P2", lb:"2 · Carril dcho",bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. cen.",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-4-4-2": [
    [{k:"P9", lb:"9 · Del. izq",   bg:"#E74C3C",tx:"#fff"},
     {k:"P10",lb:"10 · Del. dcho", bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC izq",     bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-3-4-3": [
    [{k:"P10",lb:"10 · Ext. izq",  bg:"#E74C3C",tx:"#fff"},
     {k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Carril izq",bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC izq",     bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P2", lb:"2 · Carril dcho",bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. cen.",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  // ── Los ocho de abajo son nuevos. Mismos dorsales de siempre:
  //    lateral dcho 2, central dcho 4, central izq 5, lateral izq 3;
  //    con línea de 3, carriles 2 y 11; extremos 7 y 11; dos MC 6 y 8;
  //    tres MC 6 de pivote con 8 y 10 por delante; y cuando hay dos
  //    puntas con tres MC, los puntas son el 7 y el 9 porque el 10 es
  //    uno de los medios.
  "1-4-2-3-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#E74C3C",tx:"#fff"},
     {k:"P10",lb:"10 · Media pta", bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P6", lb:"6 · Pivote izq", bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · Pivote dcho",bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-4-1-4-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P10",lb:"10 · MC izq",    bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-4-4-1-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · Segunda pta",bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC izq",     bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-4-3-1-2": [
    [{k:"P9", lb:"9 · Del. izq",   bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Del. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · Media pta", bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · MC izq",    bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-5-3-2": [
    [{k:"P9", lb:"9 · Del. izq",   bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Del. dcho",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · Int. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · Int. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P11",lb:"11 · Carril izq",bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P3", lb:"3 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. cen.",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Carril dcho",bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-5-4-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · MC izq",    bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P11",lb:"11 · Carril izq",bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P3", lb:"3 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. cen.",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Carril dcho",bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-4-5-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Ext. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P10",lb:"10 · Int. izq",  bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC Pivote",  bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · Int. dcho",  bg:"#27AE60",tx:"#fff"},
     {k:"P7", lb:"7 · Ext. dcho",  bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Lat. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P2", lb:"2 · Lat. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
  "1-3-4-2-1": [
    [{k:"P9", lb:"9 · Delantero",  bg:"#E74C3C",tx:"#fff"}],
    [{k:"P10",lb:"10 · Media pta izq",bg:"#E74C3C",tx:"#fff"},
     {k:"P7", lb:"7 · Media pta dcha",bg:"#E74C3C",tx:"#fff"}],
    [{k:"P11",lb:"11 · Carril izq",bg:"#27AE60",tx:"#fff"},
     {k:"P6", lb:"6 · MC izq",     bg:"#27AE60",tx:"#fff"},
     {k:"P8", lb:"8 · MC dcho",    bg:"#27AE60",tx:"#fff"},
     {k:"P2", lb:"2 · Carril dcho",bg:"#27AE60",tx:"#fff"}],
    [{k:"P3", lb:"3 · Cen. izq",   bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P5", lb:"5 · Cen. cen.",  bg:"#00B0F0",tx:"#1B2A6B"},
     {k:"P4", lb:"4 · Cen. dcho",  bg:"#00B0F0",tx:"#1B2A6B"}],
    [{k:"P1", lb:"1 · Portero",    bg:"#C8A84B",tx:"#1B2A6B"}],
  ],
};

// ── ESTADO GLOBAL ─────────────────────────────────────────────────
let jug=[], plant=[], view="campo", sistema="1-4-3-3";

// ══ CAMPOGRAMAS ══════════════════════════════════════════════════
//   Antes había un solo campograma y el puesto de cada jugador vivía
//   dentro del propio jugador (_enPlantilla + pos_campo): o estabas en
//   el campo o no, y en un único sitio. Ahora cada campograma es un
//   equipo con su sistema y sus asignaciones, y un mismo jugador puede
//   estar en varios a la vez sin pisarse.
//   Forma: {id, nombre, cat, sistema, asign:{ idJugador: "P7" }}
//   Un jugador puede estar en VARIAS posiciones del mismo campograma: un
//   lateral que también hace de carrilero, o el que te cubre dos puestos.
//   Por eso `asign[id]` puede ser un texto ("P7") o una lista
//   (["P7","P11"]). Se guarda como texto cuando es una sola, para que lo
//   de antes —y lo que ya está en la nube— siga leyéndose igual.
const K_CG = 'oi_campogramas_v1';
let CGS=[], cgAct=null;

// ── BANCO DE IMÁGENES ────────────────────────────────────────────
//   Los escudos no viven dentro de cada sitio: se guardan una sola vez
//   en `oi_img_<huella>` y lo demás apunta con `img:<huella>`. Es el
//   mismo sistema que usa la pantalla de Análisis, con la misma huella,
//   así que un escudo que ya esté guardado no se duplica.
const IMG_PREFIJO='oi_img_', IMG_REF='img:';
const IMG_VACIA='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function imgHuella(str){
  let h1=0x811c9dc5, h2=0;
  for(let i=0;i<str.length;i++){
    const c=str.charCodeAt(i);
    h1=((h1^c)*0x01000193)>>>0;
    h2=(c + (h2<<6) + (h2<<16) - h2)>>>0;
  }
  return str.length.toString(36)+'-'+h1.toString(36)+'-'+h2.toString(36);
}
function esRefImg(v){ return typeof v==='string' && v.slice(0,4)===IMG_REF; }
function imgLee(ref){
  if(!esRefImg(ref)) return null;
  try{ return localStorage.getItem(IMG_PREFIJO+ref.slice(4)); }catch(e){ return null; }
}
function imgGuarda(dataUrl){
  const h=imgHuella(dataUrl), k=IMG_PREFIJO+h;
  try{ if(localStorage.getItem(k)===null) localStorage.setItem(k,dataUrl); }
  catch(e){ return dataUrl; }      // si no cabe, mejor el dato suelto que perderlo
  return IMG_REF+h;
}
function imgSrc(v){ if(!v) return ''; if(!esRefImg(v)) return v; return imgLee(v)||IMG_VACIA; }
function imgHay(v){ return !!v && (!esRefImg(v) || !!imgLee(v)); }

// Un escudo pequeño listo para pintar, o nada.
function escudoHTML(v, px, extra){
  if(!imgHay(v)) return '';
  return '<img src="'+imgSrc(v)+'" alt="" style="width:'+px+'px;height:'+px+'px;object-fit:contain;'+
         'flex:0 0 '+px+'px;border-radius:2px;'+(extra||'')+'">';
}

// ── CLUBES YA REGISTRADOS ────────────────────────────────────────
//   Se juntan de todos los sitios donde ya hay equipos: los rivales
//   guardados, los partidos del calendario, los informes, los propios
//   campogramas y los equipos de las fichas de jugador. Si el mismo
//   club aparece en varios, se queda con el que trae escudo.
function leeJSON(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
function clubesConocidos(){
  const m=new Map();
  const add=(nom,esc)=>{
    const n=String(nom||'').replace(/\s+/g,' ').trim();
    if(!n) return;
    const k=n.toLowerCase();
    const prev=m.get(k);
    if(!prev) m.set(k,{nombre:n, escudo:imgHay(esc)?esc:''});
    else if(!prev.escudo && imgHay(esc)) prev.escudo=esc;
  };
  (leeJSON('oi_rivals_v1')||[]).forEach(r=>add(r&&r.name, r&&r.crest));
  const cal=leeJSON('oi_cal_v2')||{};
  Object.keys(cal).forEach(d=>(cal[d]||[]).forEach(ev=>{
    if(!ev) return; add(ev.localName,ev.localCrest); add(ev.rival,ev.rivalCrest);
  }));
  (leeJSON('oi_informes_v3')||[]).forEach(r=>add(r&&r.rival, r&&r.crestRival));
  CGS.forEach(c=>add(c.nombre,c.escudo));
  jug.forEach(j=>add(j&&j.eq,''));
  return [...m.values()].sort((a,b)=>{
    const ea=a.escudo?0:1, eb=b.escudo?0:1;
    if(ea!==eb) return ea-eb;                       // los que traen escudo, primero
    return a.nombre.localeCompare(b.nombre,'es');
  });
}

// ══ BUSCADOR DE JUGADORES POR PUESTO ═════════════════════════════
//   Al abrir un puesto no hay que bajar por una lista de 300: se
//   escribe el nombre y aparece. Se busca sin tildes y por trozos,
//   así "carb pab" encuentra a PABLO CARBONELL.
//
//   OJO con el foco: la pantalla se repinta entera con cada cambio,
//   así que el filtro vive aquí fuera y solo se repinta la lista
//   (`#cand-<puesto>`). Si esto se metiera dentro de render(), el
//   cursor se saldría de la caja a media palabra.
// ═════════════════════════════════════════════════════════════════
function escHtml(t){
  return String(t==null?'':t).replace(/&/g,'&amp;').replace(/"/g,'&quot;')
    .replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function sinTildes(t){
  return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}

// Los candidatos de un puesto, ya filtrados por lo escrito.
//   · dentro: los que tienen ese puesto entre sus posiciones
//   · fuera : el resto de la base que coincide con la búsqueda. Sirve
//             para colocar a alguien en un puesto que no tiene marcado
//             (un central que hoy juega de lateral, por ejemplo).
// ── ¿ES DEL EQUIPO DEL CAMPOGRAMA? ───────────────────────────────
//   Comparar los nombres tal cual dejaba fuera a demasiada gente: en la
//   base hay fichas como «FC Andorra (cedido)», «Levante UD (cedido
//   Celta)» o «Córdoba CF (Atm)», que son del club aunque el texto no sea
//   idéntico. Se quita el paréntesis del final, los puntos y las tildes.
function clubNorm(x){
  return sinTildes(String(x==null?'':x))
    .replace(/\([^)]*\)\s*$/,'')      // «(cedido)», «(Atm)»…
    .replace(/\./g,'')
    .replace(/\s+/g,' ')
    .trim();
}
function mismoClub(a,b){
  const x=clubNorm(a), y=clubNorm(b);
  return !!x && !!y && x===y;
}

function candidatosPos(pk){
  const f = sinTildes(posFiltro[pk]||'').trim();
  const trozos = f ? f.split(/\s+/) : [];
  const casa = j => { if(!f) return true;
    const t = sinTildes((j.n||'')+' '+(j.eq||'')+' '+(j.pos||'')+' '+(j.cat||''));
    return trozos.every(x=>t.includes(x)); };
  const eqCG = (cg()&&cg().nombre)||'';
  const esDeEste = j => mismoClub(j&&j.eq, eqCG);
  // Los del equipo del campograma, SIEMPRE primero — se busque o no. Antes
  // los de otros puestos no se ordenaban al escribir en el buscador, así
  // que un jugador de la plantilla quedaba enterrado entre doscientos de
  // otros equipos. Después, por orden alfabético.
  const primeroLosDelEquipo = (a,b) =>
    ((esDeEste(b)?1:0)-(esDeEste(a)?1:0)) ||
    String(a.n||'').localeCompare(String(b.n||''),'es');
  const yaAqui = j => posDe(cg(), j.id).includes(pk);
  const dentro = jug.filter(j=>jugPos(j).includes(pk) && casa(j))
                    .sort(primeroLosDelEquipo);
  const lista  = dentro.filter(j=>!yaAqui(j));          // los de la tarjeta no se repiten
  // Los de otros puestos salen si estás buscando o si has pedido verlos
  // todos. Un jugador puede ocupar varias posiciones, o encajar mejor en
  // una que no es la suya de siempre: el campograma no debe impedirlo.
  const verTodos = !!posTodos[pk];
  let fuera = (f || verTodos)
    ? jug.filter(j=>!jugPos(j).includes(pk) && casa(j) && !yaAqui(j))
    : [];
  // Los del propio equipo del campograma primero: es el caso de "a éste yo
  // lo pondría aquí", que casi siempre es alguien de la misma plantilla.
  fuera.sort(primeroLosDelEquipo);
  return {dentro, lista, fuera, filtro:f, verTodos, esDeEste};
}

// Una fila de la lista. `otraPos` marca a los que vienen de otro puesto.
function filaCandidato(j, pk, otraPos, delEquipo){
  const enCampo = plant.find(p=>p.id===j.id);
  if(enCampo && (enCampo._pos||[]).includes(pk)) return '';  // ya está en esta tarjeta
  const {bg,tx,bd} = es(j.est); const b = bd?`border:1px solid ${bd};`:'';
  const acc = enCampo ? `moverPos(${j.id},'${pk}')` : `addP(${j.id},'${pk}')`;
  const tit = enCampo ? 'Dejarlo SOLO en este puesto' : (otraPos?'Colocarlo aquí aunque no sea su puesto':'Añadir al campo');
  // El nombre va en su propia línea y el estado debajo: la columna es
  // estrecha y, compartiendo línea, los apellidos salían como "ALP…".
  return `<div class="ai" data-jug="${j.id}" onclick="${acc}" style="opacity:${enCampo?0.6:1}" title="${tit}">
    <span class="ai-n">${delEquipo?'<span title="De la plantilla de este equipo" style="color:var(--gold)">● </span>':''}${escHtml(j.n)}${otraPos&&j.pos?` <span style="opacity:.45">· ${escHtml(j.pos)}</span>`:''}</span>
    ${(!delEquipo && j.eq)?`<span style="font-size:8.5px;color:rgba(255,255,255,.4);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(j.eq)}</span>`:''}
    <span class="ai-b">
      <span class="eb" style="background:${bg};color:${tx};${b}">${escHtml(j.est||'')}</span>
      ${enCampo?`<span style="font-size:8px;color:rgba(255,255,255,.35)">en ${(enCampo._pos||[]).join(' + ')}</span>`:''}
      ${enCampo
        ? `<span style="margin-left:auto;display:flex;gap:4px;align-items:center">
             <button onclick="event.stopPropagation();tambienPos(${j.id},'${pk}')" title="Que ocupe también este puesto, sin dejar el suyo"
               style="font-size:9px;font-weight:700;padding:1px 6px;border-radius:4px;cursor:pointer;
                      border:1px solid var(--gold);background:transparent;color:var(--gold)">＋ también</button>
             <span style="font-size:11px;opacity:.55" title="Dejarlo solo aquí">⇄</span>
           </span>`
        : `<span style="font-size:11px;margin-left:auto;opacity:.55">+</span>`}
    </span>
  </div>`;
}

// Repinta SOLO la lista de un puesto. Nada más de la pantalla se toca,
// y por eso el buscador conserva el foco mientras escribes.
function cgPintaCandidatos(pk){
  const cont=document.getElementById('cand-'+pk); if(!cont) return;
  const {dentro, lista, fuera, filtro, verTodos, esDeEste} = candidatosPos(pk);
  const exp = !!posExpanded[pk];
  // Buscando se enseñan todos los que coinciden; sin buscar, los 8 primeros
  // — pero nunca se corta a un jugador del propio equipo: si la plantilla
  // tiene diez para ese puesto, salen los diez.
  const delEquipo = lista.filter(esDeEste).length;
  const tope = Math.max(8, delEquipo);
  const visibles = (filtro||exp) ? lista : lista.slice(0,tope);
  let h = visibles.map(j=>filaCandidato(j,pk,false,esDeEste(j))).join('');

  if(!filtro && lista.length>tope){
    h += `<div onclick="tExp('${pk}')" style="font-size:8px;color:rgba(255,255,255,.35);text-align:center;padding:4px;cursor:pointer;border-top:.5px solid rgba(255,255,255,.06)">`+
         (exp ? 'Mostrar menos ▲' : 'Ver todos ('+lista.length+') ▼')+'</div>';
  }
  if(fuera.length){
    const tope = (verTodos && !filtro) ? 25 : 15;
    h += `<div style="font-size:8px;color:rgba(255,255,255,.35);text-transform:uppercase;letter-spacing:.4px;padding:5px 4px 3px;border-top:.5px solid rgba(255,255,255,.08)">De otras posiciones (${fuera.length})</div>`+
         fuera.slice(0,tope).map(j=>filaCandidato(j,pk,true,esDeEste(j))).join('')+
         (fuera.length>tope?`<div style="font-size:8px;color:rgba(255,255,255,.3);text-align:center;padding:3px">y ${fuera.length-tope} más · busca por nombre</div>`:'');
  }
  if(!lista.length && !fuera.length){
    h = `<div style="font-size:9px;color:rgba(255,255,255,.4);text-align:center;padding:10px 6px;font-style:italic">`+
        (filtro ? 'Ningún jugador se llama así. Puedes crearlo abajo.'
                : (verTodos ? 'No queda nadie por colocar.' : 'Ningún candidato para este puesto todavía.'))+'</div>';
  }
  cont.innerHTML = h;

  const at=document.getElementById('at-'+pk);
  if(at){
    const nEq = dentro.filter(esDeEste).length;
    at.textContent = filtro
      ? (lista.length+fuera.length)+' encontrados'
      : (verTodos
          ? dentro.length+' del puesto · '+fuera.length+' de otros'
          : dentro.length+' candidatos'+(nEq?' · '+nEq+' de la plantilla':''));
  }
  // El interruptor refleja en qué modo estás
  ['pos','todos'].forEach(m=>{
    const b=document.getElementById('modo-'+m+'-'+pk);
    if(b) b.classList.toggle('on', m==='todos' ? verTodos : !verTodos);
  });
}

// Lo que se escribe en la caja. Solo repinta la lista.
window.cgBuscaPos = (pk, v) => { posFiltro[pk]=v; cgPintaCandidatos(pk); };

// Ver solo los del puesto o toda la plantilla. Como el buscador, repinta
// solo la lista para no perder el cursor si estabas escribiendo.
window.cgModoPos = (pk, todos) => { posTodos[pk]=!!todos; cgPintaCandidatos(pk); };

// Intro con un solo resultado = añadirlo, sin tocar el ratón.
window.cgBuscaTecla = (ev, pk) => {
  if(ev.key==='Escape'){ posFiltro[pk]=''; const i=document.getElementById('busca-'+pk); if(i) i.value=''; cgPintaCandidatos(pk); return; }
  if(ev.key!=='Enter') return;
  const cont=document.getElementById('cand-'+pk); if(!cont) return;
  const filas=cont.querySelectorAll('.ai[data-jug]');
  if(filas.length===1){ ev.preventDefault(); filas[0].click(); }
};

// Al abrir un puesto, el cursor ya está en la caja — pero solo con ratón:
// en el móvil abrir el teclado solo tapa media pantalla.
function cgFocoBusca(pk){
  if(!window.matchMedia || !window.matchMedia('(pointer:fine)').matches) return;
  const i=document.getElementById('busca-'+pk); if(!i) return;
  i.focus();
  try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){}
}

// Solo los estados y las características que aparecen en este campograma.
function leyendaImpresa(){
  const ests=[], icos=[];
  plant.forEach(j=>{
    if(j.est && !ests.includes(j.est)) ests.push(j.est);
    (j.ico||[]).forEach(i=>{ if(!icos.includes(i)) icos.push(i); });
  });
  if(!ests.length && !icos.length) return '';
  const e = ests.map(x=>{const{bg,tx,bd}=es(x);const b=bd?`border:1px solid ${bd};`:'';
    return `<span class="eb" style="background:${bg};color:${tx};${b}">${escHtml(x)}</span>`;}).join('');
  const i = icos.map(id=>{const t=ICO.find(x=>x.id===id); return t?`<span style="font-size:10px;white-space:nowrap;margin-right:7px">${t.e} <span style="font-size:8px">${escHtml(t.l)}</span></span>`:'';}).join('');
  return `<div class="ley-print">${e}${i?'<span class="ley-sep"></span>'+i:''}</div>`;
}

// Imprimir / guardar en PDF el campograma abierto. Se cierra antes el
// panel del puesto: lo que se lleva al papel es el campo, no el buscador.
window.cgImprime = () => {
  if(selPos){ delete posFiltro[selPos]; delete posTodos[selPos]; selPos=null; }
  editCid=null; movJid=null;
  render();
  // Todas las tarjetas del mismo ancho, y que la línea más poblada llene
  // el folio. Si no, un 1-4-3-3 sale encogido en mitad de la hoja.
  const filas=(SISTEMAS[sistema]||[]).map(r=>r.length);
  const n=Math.max(1, ...filas);
  document.documentElement.style.setProperty('--pc-print',
    'calc((100% - '+(n-1)*3+'mm) / '+n+')');
  setTimeout(()=>window.print(), 80);
};

// ── EL MISMO LISTADO DE CLUBES EN TODA LA PANTALLA ───────────────
//   Un <datalist> con los clubes que ya existen en cualquier sitio de la
//   app (calendario, rivales, informes, campogramas y fichas). Antes el
//   formulario de registro solo miraba los equipos de las fichas, así que
//   un rival del calendario había que volver a escribirlo a mano — y con
//   una letra distinta ya era otro equipo para la app.
//   Se emite UNA sola vez con el id `clubes-app`, y lo usan tanto el
//   registro como la edición de cada ficha.
function clubesDatalist(){
  return '<datalist id="clubes-app">'+
    clubesConocidos().map(c=>'<option value="'+escHtml(c.nombre)+'">').join('')+
    '</datalist>';
}
// El escudo del club escrito, si lo hay en cualquier parte de la app.
function escudoDeClub(nombre){
  const n=sinTildes(nombre||'').replace(/\s+/g,' ').trim();
  if(!n) return '';
  const c=clubesConocidos().find(x=>sinTildes(x.nombre).replace(/\s+/g,' ').trim()===n);
  return (c && imgHay(c.escudo)) ? c.escudo : '';
}

function cgId(){ return 'cg'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function cgNuevo(nombre){
  return {id:cgId(), nombre:nombre||'Equipo nuevo', cat:'', escudo:'', sistema:'1-4-3-3',
          fase:'', variante:'', asign:{}};
}

// ── VARIANTES DE UN MISMO EQUIPO ─────────────────────────────────
//   Un equipo puede tener varios campogramas: el mismo club y el mismo
//   escudo, con sistemas distintos — uno para la fase ofensiva, otro
//   para la defensiva, o dos alternativas de la misma fase.
//   Se agrupan por el NOMBRE del equipo, sin tildes ni may/min, así que
//   renombrar una variante renombra todas las del grupo: si no, cambiar
//   una letra partiría el grupo en dos.
//   Los campogramas de antes no tienen `fase` ni `variante`: se quedan
//   como grupo de uno y se les puede poner la etiqueta cuando se quiera.
const FASES={
  OF: {lb:'Ofensiva',  ab:'OF',  bg:'#1a5c1a', brd:'#2ecc40'},
  DEF:{lb:'Defensiva', ab:'DEF', bg:'#7a1a1a', brd:'#e05252'},
};
function cgClave(c){ return sinTildes((c&&c.nombre)||'').replace(/\s+/g,' ').trim(); }
function cgGrupos(){
  const g=new Map();
  CGS.forEach(c=>{
    const k=cgClave(c);
    if(!g.has(k)) g.set(k,{clave:k, nombre:c.nombre||'Sin nombre', escudo:c.escudo||'', items:[]});
    const e=g.get(k);
    if(!imgHay(e.escudo) && imgHay(c.escudo)) e.escudo=c.escudo;   // el grupo hereda el escudo que haya
    e.items.push(c);
  });
  return [...g.values()];
}
function cgGrupoDe(c){ const k=cgClave(c); return cgGrupos().find(g=>g.clave===k)||null; }
// Etiqueta corta de una variante, para la pestaña y la cabecera impresa.
function cgEtiq(c){
  const f=FASES[c&&c.fase], n=String((c&&c.variante)||'').replace(/\s+/g,' ').trim();
  if(f&&n) return f.ab+' · '+n;
  if(f)    return f.lb;
  return n || ((c&&c.sistema)||'');
}
// Última variante usada de cada equipo, para volver donde lo dejaste.
let cgUlt={};
// ── LA VISTA QUE SE LLEVA A LOS INFORMES ─────────────────────────
//   Los informes (pantalla de Análisis) necesitan pintar un campograma,
//   pero SISTEMAS vive aquí. En vez de copiar los doce sistemas allí —y
//   que un día dejen de coincidir, como pasó con los colores de fase—,
//   cada campograma guarda ya resuelto lo que hay que pintar: filas,
//   puestos y quién ocupa cada uno. Análisis solo tiene que leerlo.
function cgVista(c){
  if(!c) return null;
  const filas=(SISTEMAS[c.sistema]||[]).map(fila=>fila.map(pos=>{
    // En el mismo orden que en pantalla: el titular del puesto primero.
    const ord=ordenPos(c, pos.k);
    const sitio=id=>{ const i=ord.indexOf(String(id)); return i<0 ? 1e9 : i; };
    const js=Object.keys(c.asign||{})
      .filter(id=>posDe(c,id).includes(pos.k))
      .sort((a,b)=>sitio(a)-sitio(b))
      .map(id=>{
        const j=jug.find(x=>String(x.id)===String(id));
        return j ? {n:j.n||'', est:j.est||'', eq:j.eq||''} : null;
      }).filter(Boolean);
    return {k:pos.k, lb:pos.lb, bg:pos.bg, tx:pos.tx, js:js};
  }));
  return {sistema:c.sistema||'', fase:c.fase||'', variante:c.variante||'',
          nombre:c.nombre||'', cat:c.cat||'', escudo:c.escudo||'',
          filas:filas, fecha:Date.now()};
}
function cgGuardar(){
  try{
    CGS.forEach(c=>{ c.vista=cgVista(c); });
    localStorage.setItem(K_CG, JSON.stringify({activo:cgAct, lista:CGS}));
    return true;
  }catch(e){
    // Callarse aquí sería lo peor: parecería guardado y no lo estaría.
    shT('No se ha podido guardar: no queda sitio en este navegador','err');
    return false;
  }
}
function cgCargar(){
  try{
    const d=JSON.parse(localStorage.getItem(K_CG)||'null');
    if(d && Array.isArray(d.lista) && d.lista.length){
      CGS=d.lista;
      cgAct = (d.activo && CGS.some(c=>c.id===d.activo)) ? d.activo : CGS[0].id;
      return;
    }
  }catch(e){}
  // Primera vez: lo que ya estuviera en el campo pasa a ser el primer
  // campograma, para no perder nada de lo que ya tenía montado.
  const c=cgNuevo('Mi plantilla');
  c.sistema = SISTEMAS[sistema] ? sistema : '1-4-3-3';
  jug.forEach(function(j){ if(j && j._enPlantilla) c.asign[j.id]=j.pos_campo||jugPos(j)[0]||'P1'; });
  CGS=[c]; cgAct=c.id; cgGuardar();
}
function cg(){ return CGS.find(c=>c.id===cgAct) || CGS[0] || null; }
// Las posiciones que ocupa un jugador en un campograma, siempre como lista.
function posDe(c, id){
  const v = (c && c.asign) ? c.asign[id] : null;
  if(v==null) return [];
  return Array.isArray(v) ? v.filter(Boolean) : [v];
}
// ── EN QUÉ ORDEN SALEN DENTRO DE UN PUESTO ───────────────────────
//   El de arriba del todo es el titular y debajo van las alternativas.
//   Antes el orden lo decidía el navegador: `Object.keys(asign)` devuelve
//   las claves numéricas de menor a mayor, así que mandaba el número de
//   ficha del jugador — nada que ver con lo que uno quiere.
//   Se guarda en `c.orden = { P4:[id, id, ...] }`. Lo que no esté en la
//   lista va al final, así que un campograma de antes se ve igual que
//   siempre hasta que se toque el orden.
function ordenPos(c, pos){
  const l=(c && c.orden && Array.isArray(c.orden[pos])) ? c.orden[pos] : [];
  return l.map(String);
}
function ponOrden(c, pos, ids){
  if(!c) return;
  if(!c.orden || typeof c.orden!=='object') c.orden={};
  c.orden[pos]=ids.map(String);
}
// Los jugadores de un puesto, en el orden guardado.
function ordenaEnPuesto(lista, pos){
  const ord=ordenPos(cg(), pos);
  const sitio=j=>{ const i=ord.indexOf(String(j.id)); return i<0 ? 1e9 : i; };
  return lista.slice().sort((a,b)=>sitio(a)-sitio(b));
}
// Mover a un jugador dentro de su puesto. `salto` puede ser -1, +1,
// 'arriba' o 'abajo'.
function mueveEnPuesto(id, pos, salto){
  const c=cg(); if(!c) return;
  // Se parte del orden que se está viendo, no del guardado: así los que
  // nunca se han tocado conservan el sitio que tenían en pantalla.
  const vistos=ordenaEnPuesto(plant.filter(j=>(j._pos||[]).includes(pos)), pos).map(j=>String(j.id));
  const i=vistos.indexOf(String(id));
  if(i<0) return;
  vistos.splice(i,1);
  let destino;
  if(salto==='arriba') destino=0;
  else if(salto==='abajo') destino=vistos.length;
  else destino=Math.max(0, Math.min(vistos.length, i+salto));
  vistos.splice(destino,0,String(id));
  ponOrden(c, pos, vistos);
  cgGuardar(); cgSync(); render();
}
window.subeEnPuesto  = (id,pos) => mueveEnPuesto(id,pos,-1);
window.bajaEnPuesto  = (id,pos) => mueveEnPuesto(id,pos,+1);
window.arribaDelTodo = (id,pos) => mueveEnPuesto(id,pos,'arriba');
window.abajoDelTodo  = (id,pos) => mueveEnPuesto(id,pos,'abajo');

// Guardar la lista. Una sola posición se guarda como texto, no como lista.
function ponPos(c, id, arr){
  if(!c || !c.asign) return;
  const l=[...new Set((arr||[]).filter(Boolean))];
  if(!l.length) delete c.asign[id];
  else c.asign[id] = (l.length===1 ? l[0] : l);
}
// Los jugadores del campograma activo, con su puesto.
function cgPlant(){
  const c=cg(); if(!c) return [];
  return Object.keys(c.asign).map(function(id){
    const j=jug.find(x=>String(x.id)===String(id));
    const ps=posDe(c,id);
    // `_posAsignada` se conserva (la primera) para no romper nada que la
    // siga mirando; `_pos` es la lista completa.
    return j ? Object.assign({},j,{_pos:ps, _posAsignada:ps[0]}) : null;
  }).filter(Boolean);
}
function cgSync(){ plant = cgPlant(); if(cg()) sistema = cg().sistema; }

let selPos=null, editJid=null, editCid=null, movJid=null;
let posExpanded={}; // {P1: true, P3: true, ...} — posiciones con lista desplegada
let posFiltro={};   // {P7: "car"} — lo escrito en el buscador de cada puesto
let posTodos={};    // {P7: true}  — enseñar también a los de otros puestos
let flt={txt:"",sec:"",est:"",eq:""};
let fd={s:"PORTEROS",pos:"P1",n:"",eq:"",cat:"",est:"INTERESA",ico:[],repre:"",contacto:"",tel:"",tm:"",bs:"",obs:"",perfil:""};
let toast=null, tTmr=null, searchTmr=null;
let ultimoAlta=null;   // el último jugador registrado, para poder ir a su ficha
let syncStatus="ok";

// ── SUPABASE: CARGAR ──────────────────────────────────────────────
async function loadData() {
  shT("Cargando datos...","info");
  try {
    const stored = localStorage.getItem('oi_jugadores_v1');
    jug = stored ? JSON.parse(stored) : [];
    jug.sort(function(a,b){ return a.id - b.id; });
    // Cada jugador guarda si está en plantilla (_enPlantilla) y en qué puesto
    // (pos_campo), pero antes nadie lo volvía a leer: al recargar la pantalla
    // la plantilla salía vacía aunque el dato estuviera guardado.
    cgCargar(); cgSync();
    cgGuardar();   // deja al día la vista que leen los informes
    syncStatus="ok"; render(); shT(jug.length + " jugadores ✓");
  } catch(e) {
    syncStatus="error"; shT("Error: "+e.message,"err"); render();
  }
}

// ── SUPABASE: ACTUALIZAR ──────────────────────────────────────────
async function updJug(id, ch) {
  jug = jug.map(j=>j.id===id?{...j,...ch}:j);
  plant = plant.map(j=>j.id===id?{...j,...ch}:j);
  render();
  try {
    const i2 = jug.findIndex(function(x){ return x.id===id; });
    if(i2>=0){ jug[i2]=Object.assign({},jug[i2],ch,{updated_at:new Date().toISOString()}); }
    localStorage.setItem('oi_jugadores_v1', JSON.stringify(jug));
    render();
  } catch(e) { shT("Error al guardar: "+e.message,"err"); }
}

async function delJug(id) {
  if(!confirm("¿Eliminar jugador?")) return;
  jug=jug.filter(j=>j.id!==id); plant=plant.filter(j=>j.id!==id); render();
  jug = jug.filter(function(x){ return x.id!==id; });
  localStorage.setItem('oi_jugadores_v1', JSON.stringify(jug));
}
async function addPlant(id, posAsignada) {
  const j=jug.find(x=>x.id===id); const c=cg();
  if(!j||!c) return;
  const pa = posAsignada || jugPos(j)[0] || 'P1';
  const ya = posDe(c,id);
  if(ya.includes(pa)) return;                 // ya estaba en ese puesto
  ponPos(c, id, [...ya, pa]);                 // se SUMA, no sustituye
  cgGuardar(); cgSync(); render();
  shT(ya.length ? `${j.n} → también en ${pa}` : `${j.n} → ${pa}`);
}
// Quitarlo de UN puesto. Si no se dice cuál, se va del campograma entero.
async function remPlant(id, pos) {
  const c=cg(); if(!c) return;
  if(pos){
    const quedan = posDe(c,id).filter(x=>x!==pos);
    ponPos(c, id, quedan);
  } else {
    delete c.asign[id];
  }
  cgGuardar(); cgSync(); render();
}
async function addJug() {
  const n=(document.getElementById("rn")?.value||"").trim();
  const eq=(document.getElementById("re")?.value||"").trim();
  if(!n){shT("El nombre es obligatorio","err");return;}
  if(!eq){shT("El equipo es obligatorio","err");return;}
  // Usar id basado en max id existente + 1 para evitar conflictos con bigint de Supabase
  const maxId = jug.length > 0 ? Math.max(...jug.map(j=>Number(j.id)||0)) : 300;
  const nuevo = {
    ...fd,
    id: maxId + 1,
    n: n.toUpperCase(),
    eq,
    // Asegurar que posArr no se incluye (campo interno)
    posArr: undefined,
  };
  delete nuevo.posArr;
  try {
    jug=[...jug,nuevo];
    localStorage.setItem('oi_jugadores_v1', JSON.stringify(jug));
    // Se vacía todo MENOS el club y la categoría: normalmente se registran
    // varios jugadores del mismo equipo seguidos, y volver a escribir el
    // club cada vez es lo que hace pesado el registro. posArr a null para
    // no arrastrar las posiciones del anterior.
    fd={s:"PORTEROS",pos:"P1",n:"",eq:eq,cat:nuevo.cat||"",est:"INTERESA",ico:[],
        repre:"",contacto:"",tel:"",tm:"",bs:"",obs:"",perfil:"",posArr:null};
    ultimoAlta={id:nuevo.id, n:nuevo.n, eq:eq};
    render();
    const caja=document.getElementById('rn'); if(caja) caja.focus();   // listo para el siguiente
    shT(`✅ ${nuevo.n} guardado en ${eq}`);
  } catch(e) {
    shT("❌ Error al guardar: "+e.message,"err");
    console.error("addJug error:", e);
  }
}

// ── HELPERS ───────────────────────────────────────────────────────
function shT(msg,type="ok"){toast={msg,type};if(tTmr)clearTimeout(tTmr);tTmr=setTimeout(()=>{toast=null;rtT();},3000);rtT();}
function rtT(){const el=document.getElementById("ta");if(el)el.innerHTML=toast?`<div class="toast ${toast.type}">${toast.msg}</div>`:"";}
function eb(e){const{bg,tx,bd}=es(e||"");const b=bd?`border:1px solid ${bd};`:"";return`<span class="eb" style="background:${bg};color:${tx};${b}">${e||""}</span>`;}
function pbg(pos){const p0=(pos||"").split(",")[0].trim();return`<span class="pb" style="background:${pc(pos)};color:${pt(pos)}">${p0}</span>`;}
function isp(ico){return ico?.length?`<span class="ir">${ico.map(ie).join("")}</span>`:"";}

// ── RENDER PRINCIPAL ──────────────────────────────────────────────
let vistaPintada=null;   // la pestaña que había la última vez que se pintó
let scrollPane=0;        // dónde está la lista, aunque se repinte varias veces seguidas
function render(){
  const app=document.getElementById("app"); if(!app) return;
  // Guardar el sitio de la lista. Ojo: no vale con leer el scroll del
  // .pane viejo, porque updJug() repinta DOS veces seguidas y en la
  // segunda el contenedor recién creado todavía marca 0. Por eso la
  // posición vive en `scrollPane` y solo se actualiza con un valor real.
  const paneViejo=app.querySelector('.pane');
  if(vistaPintada!==view) scrollPane=0;                       // otra pestaña: desde arriba
  else if(paneViejo && paneViejo.scrollTop) scrollPane=paneViejo.scrollTop;
  const logoSrc = window.LOGO_SRC || '/logo.png';
  const NAV=[
    {id:"campo",  ic:"ti-layout-dashboard", lb:"Campogramas"},
    {id:"bd",     ic:"ti-database",         lb:"Base de datos"},
    {id:"reg",    ic:"ti-plus",             lb:"Registro"},
    {id:"plant",  ic:"ti-layout-list",      lb:"Plantilla"},
  ];
  app.innerHTML=`
    ${clubesDatalist()}
    <div id="ta"></div>
    <nav class="nav">
      <div class="nav-bg"></div>
      <div class="nav-overlay"></div>
      <div class="nav-inner">
        <div class="nav-brand">
          <img src="${logoSrc}" class="nav-logo" alt="El 11 Inicial">
          <div class="nav-name">
            <span class="nav-name-top">Base de datos</span>
            <span class="nav-name-main">El 11 Inicial</span>
          </div>
        </div>
        <div class="nav-sep"></div>
        <div class="nav-btns">
          ${NAV.map(b=>`<button class="nb ${view===b.id?'act':''}" onclick="sv_('${b.id}')">
            <i class="ti ${b.ic}"></i><span class="nb-label">${b.lb}</span>
          </button>`).join("")}
        </div>
        <div class="nav-stats">
          <div><div class="sv" style="color:#C8A84B">${jug.length}</div><div class="sl">Jug.</div></div>
          <div><div class="sv" style="color:#00B0F0">${plant.length}</div><div class="sl">Plant.</div></div>
          <span class="sync-badge ${syncStatus==='ok'?'':'error'}">${syncStatus==='ok'?'☁️':'⚠️'}</span>
        </div>
      </div>
    </nav>
    <div class="pane">
      ${view==="bd"?rBD():view==="reg"?rReg():view==="plant"?rPlant():rCampo()}
    </div>
    <nav class="bottom-nav">
      ${NAV.map(b=>`<button class="bnb ${view===b.id?'act':''}" onclick="sv_('${b.id}')">
        <i class="ti ${b.ic}"></i>${b.lb}
      </button>`).join("")}
    </nav>`;
  rtT();
  // El panel del puesto abierto se rellena aquí: su HTML sale de
  // cgPintaCandidatos(), que es la misma función que usa el buscador.
  // Devolver la lista a donde estaba. Se hace también en el siguiente
  // fotograma porque algunas listas (las tarjetas de la base de datos) se
  // pintan justo después y hasta entonces el contenedor no tiene altura.
  vistaPintada=view;
  const pane=app.querySelector('.pane');
  if(pane){
    if(scrollPane){
      pane.scrollTop=scrollPane;
      // Las tarjetas de la base de datos se pintan justo después de esto,
      // así que hasta el siguiente fotograma el contenedor no tiene altura
      // y el scroll se queda corto. Se vuelve a intentar entonces.
      requestAnimationFrame(()=>{ if(pane.scrollTop!==scrollPane) pane.scrollTop=scrollPane; });
    }
    // Si el que mueve la lista eres tú, mandas tú.
    pane.addEventListener('scroll', ()=>{ scrollPane=pane.scrollTop; }, {passive:true});
  }
  rtT();   // el repintado deja #ta vacío: hay que volver a poner el aviso
  if(view==='campo' && selPos){ cgPintaCandidatos(selPos); cgFocoBusca(selPos); }
  if(view==='bd') bdPintaLista();
}

// ── CAMPOGRAMA ────────────────────────────────────────────────────
function rCampo(){
  const campo=SISTEMAS[sistema];
  const rows=campo.map(row=>`<div class="crow">${row.map(pos=>{
    // candidatos: todos los que pueden jugar en esta posición. El reparto
    // entre plantilla del equipo y posibles incorporaciones, y el filtrado
    // del buscador, los hace candidatosPos() al pintar la lista.
    const eqCG=(cg()&&cg().nombre||'').trim().toLowerCase();
    const esDeEsteEquipo=j=>eqCG && (j.eq||'').trim().toLowerCase()===eqCG;
    const candidatos=jug.filter(j=>jugPos(j).includes(pos.k));
    // enc: jugadores cuya posición asignada (o primera posición natural) es esta
    const enc=ordenaEnPuesto(
      plant.filter(j=>((j._pos&&j._pos.length?j._pos:[j._posAsignada||jugPos(j)[0]]).includes(pos.k))),
      pos.k);
    const isSel=selPos===pos.k;
    // Jugadores asignados — scrollable, compactos
    const jH=enc.map((j,iJ)=>{
      const{bg,tx,bd}=es(j.est); const b=bd?`border:1px solid ${bd};`:"";
      const isMov=movJid===j.id; // panel de mover activo
      // Posiciones del sistema actual para mover
      const possSistema=[...new Set(SISTEMAS[sistema].flat().map(p=>p.k))];
      const movPanel=isMov?`<div style="background:rgba(0,0,0,.6);border-radius:4px;padding:5px 6px;margin-top:3px">
        <div style="font-size:8px;color:rgba(255,255,255,.4);text-transform:uppercase;margin-bottom:4px">Mover a posición:</div>
        <div style="display:flex;flex-wrap:wrap;gap:3px">
          ${possSistema.map(pk=>{
            const pdef=SISTEMAS[sistema].flat().find(x=>x.k===pk);
            const esActual=(j._pos||[]).includes(pk);
            return`<button onclick="moverPos(${j.id},'${pk}','${pos.k}')" style="padding:2px 6px;border-radius:3px;font-size:9px;font-weight:700;cursor:pointer;border:1.5px solid ${esActual?'#fff':pdef?.bg||'#555'};background:${esActual?pdef?.bg||'#555':'transparent'};color:${esActual?pdef?.tx||'#fff':pdef?.bg||'#888'};opacity:${esActual?1:.8}">${pk}</button>`;
          }).join("")}
        </div>
        ${enc.length>1?`
        <div style="font-size:8px;color:rgba(255,255,255,.4);text-transform:uppercase;margin:7px 0 4px">Orden en el puesto:</div>
        <div style="display:flex;gap:3px">
          <button onclick="arribaDelTodo(${j.id},'${pos.k}')" title="Ponerlo el primero: el titular del puesto" style="flex:1;padding:2px 0;font-size:9px;cursor:pointer;border:1px solid var(--gold);border-radius:3px;background:transparent;color:var(--gold)">⤒ 1º</button>
          <button onclick="subeEnPuesto(${j.id},'${pos.k}')" title="Subirlo un puesto" style="flex:1;padding:2px 0;font-size:9px;cursor:pointer;border:1px solid rgba(255,255,255,.25);border-radius:3px;background:transparent;color:rgba(255,255,255,.6)">▲</button>
          <button onclick="bajaEnPuesto(${j.id},'${pos.k}')" title="Bajarlo un puesto" style="flex:1;padding:2px 0;font-size:9px;cursor:pointer;border:1px solid rgba(255,255,255,.25);border-radius:3px;background:transparent;color:rgba(255,255,255,.6)">▼</button>
          <button onclick="abajoDelTodo(${j.id},'${pos.k}')" title="Mandarlo al final" style="flex:1;padding:2px 0;font-size:9px;cursor:pointer;border:1px solid rgba(255,255,255,.25);border-radius:3px;background:transparent;color:rgba(255,255,255,.6)">⤓</button>
        </div>`:''}
        <div style="font-size:8px;color:var(--gold);text-transform:uppercase;margin:7px 0 4px">Que ocupe también:</div>
        <div style="display:flex;flex-wrap:wrap;gap:3px">
          ${possSistema.filter(pk=>!(j._pos||[]).includes(pk)).map(pk=>{
            const pdef=SISTEMAS[sistema].flat().find(x=>x.k===pk);
            return`<button onclick="tambienPos(${j.id},'${pk}')" title="Que ocupe ${pk} sin dejar ${pos.k}" style="padding:2px 6px;border-radius:3px;font-size:9px;font-weight:700;cursor:pointer;border:1.5px dashed ${pdef?.bg||'#555'};background:transparent;color:${pdef?.bg||'#888'}">＋${pk}</button>`;
          }).join("") || '<span style="font-size:8px;color:rgba(255,255,255,.3)">ya está en todos los puestos</span>'}
        </div>
        <button onclick="moverPos(null,null)" style="margin-top:5px;width:100%;padding:2px 0;font-size:8px;cursor:pointer;border:.5px solid rgba(255,255,255,.2);border-radius:3px;background:transparent;color:rgba(255,255,255,.3)">Cancelar</button>
      </div>`:"";
      return`<div class="jr">
        <div class="jr-info" onclick="tMov(${j.id})" style="cursor:pointer;flex:1">
          <div class="jn">${enc.length>1?`<span title="${iJ===0?'Titular en este puesto':'Alternativa '+iJ}" style="font-size:8px;font-weight:800;padding:0 4px;border-radius:7px;margin-right:3px;background:${iJ===0?'var(--gold)':'rgba(255,255,255,.14)'};color:${iJ===0?'#1B2A6B':'rgba(255,255,255,.6)'}">${iJ+1}</span>`:''}${j.n} ${isMov?'':'<span style="font-size:8px;opacity:.35">⇄</span>'}</div>
          ${((j._pos||[]).length>1)?`<div style="font-size:7.5px;color:var(--gold);opacity:.75">también en ${(j._pos||[]).filter(x=>x!==pos.k).join(', ')}</div>`:''}
          ${esDeEsteEquipo(j)?'':`<div class="je">${j.eq}</div>`}
        </div>
        <div class="jr-right">
          <span class="eb" style="background:${bg};color:${tx};${b}">${j.est||""}</span>
          ${isp(j.ico)}
          ${enc.length>1?`
          <button class="bi" onclick="event.stopPropagation();subeEnPuesto(${j.id},'${pos.k}')" title="Subirlo en este puesto"
            style="font-size:9px;color:rgba(255,255,255,${iJ===0?'.12':'.45'});padding:0 1px"${iJ===0?' disabled':''}>▲</button>
          <button class="bi" onclick="event.stopPropagation();bajaEnPuesto(${j.id},'${pos.k}')" title="Bajarlo en este puesto"
            style="font-size:9px;color:rgba(255,255,255,${iJ===enc.length-1?'.12':'.45'});padding:0 1px"${iJ===enc.length-1?' disabled':''}>▼</button>`:''}
          <button class="bi" onclick="remP(${j.id},'${pos.k}')" title="Quitarlo de este puesto" style="font-size:10px;color:rgba(255,255,255,.3);padding:0 2px">✕</button>
        </div>
        ${movPanel}
      </div>`;
    }).join("");
    // Panel de candidatos: lista de todos los jugadores que pueden ir a esta posición
    // La lista la rellena cgPintaCandidatos() después de pintar, para que
    // escribir en el buscador no obligue a repintar la pantalla entera.
    const nuevoBtn=`<div class="ai" onclick="cgNuevoJug('${pos.k}')" style="border-top:.5px solid rgba(255,255,255,.08);color:var(--gold)">
        <span style="font-size:9px;flex:1;color:var(--gold)">+ Jugador nuevo de ${(cg()&&cg().nombre)||'este equipo'}</span>
        <span style="font-size:10px;opacity:.7">✎</span>
      </div>`;
    const addPanel=`<div class="ap">
      <input class="ap-busca" id="busca-${pos.k}" type="search" autocomplete="off" spellcheck="false"
             placeholder="Buscar jugador..." value="${escHtml(posFiltro[pos.k]||'')}"
             oninput="cgBuscaPos('${pos.k}',this.value)" onkeydown="cgBuscaTecla(event,'${pos.k}')">
      <div class="ap-modo">
        <button id="modo-pos-${pos.k}" onclick="cgModoPos('${pos.k}',false)" title="Solo los que tienen este puesto en su ficha">Del puesto</button>
        <button id="modo-todos-${pos.k}" onclick="cgModoPos('${pos.k}',true)" title="Cualquier jugador de la base, vaya en su ficha o no">Todos</button>
      </div>
      <div class="at" id="at-${pos.k}"></div>
      <div id="cand-${pos.k}"></div>
      ${nuevoBtn}
    </div>`;
    const nA=!enc.length?`<div class="na" onclick="tPos('${pos.k}')">+ añadir candidatos</div>`:""; 
    return`<div class="pc ${isSel?'sel':''}">
      <div class="ph" style="background:${pos.bg};color:${pos.tx}" onclick="tPos('${pos.k}')">
        <span>${pos.lb}</span><span style="font-size:10px">${isSel?'▲':'▼'}</span>
      </div>
      <div class="pos-jugadores${enc.some(j=>j.id===movJid)?' con-panel':''}">${jH}${nA}</div>
      ${isSel?addPanel:""}
    </div>`;
  }).join("")}</div>`).join("");

  const lE=Object.entries(EST).map(([e,{bg,tx,bd}])=>{const b=bd?`border:1px solid ${bd};`:"";return`<span class="eb" style="background:${bg};color:${tx};${b}">${e}</span>`;}).join("");
  const lI=ICO.map(ic=>`<span title="${ic.l}" style="font-size:12px;white-space:nowrap;margin-right:6px">${ic.e}<span style="font-size:9px;color:var(--muted);margin-left:2px">${ic.l}</span></span>`).join("");
  const c=cg();
  // Cabecera de papel: en pantalla ya tienes el nombre arriba, pero el
  // folio tiene que llevar escudo, equipo, categoría, sistema y fecha.
  const hoy=new Date();
  const fechaTxt=hoy.getDate()+'/'+String(hoy.getMonth()+1).padStart(2,'0')+'/'+hoy.getFullYear();
  const cabPrint=`<div class="print-head">
    ${escudoHTML(c&&c.escudo,34)}
    <div class="ph-txt">
      <div class="ph-eq">${escHtml((c&&c.nombre)||'')}</div>
      <div class="ph-sub">${escHtml((c&&c.cat)||'')}${(c&&c.cat)?' · ':''}${escHtml((c&&c.sistema)||'')}${(c&&FASES[c.fase])?' · '+escHtml(FASES[c.fase].lb):''}${(c&&String(c.variante||'').trim())?' · '+escHtml(String(c.variante).trim()):''}</div>
    </div>
    <div class="ph-fecha">${fechaTxt}</div>
  </div>`;
  // Una pestaña por EQUIPO. Las variantes del equipo abierto van en la
  // fila de abajo: con ocho o diez equipos, meterlo todo en una sola
  // fila deja la barra ilegible.
  const grupos=cgGrupos(), claveAct=cgClave(c);
  const tabs=grupos.map(g=>{
    const act=g.clave===claveAct;
    const nj=g.items.reduce((t,x)=>t+Object.keys(x.asign).length,0);
    const nv=g.items.length;
    return`<button onclick="cgSelEq('${g.items[0].id}')" data-cgt="eq" data-cgid="${g.items[0].id}" title="${escHtml(g.nombre)}${nv>1?' · '+nv+' variantes':''} · arrastra para cambiar el orden" style="flex:0 0 auto;touch-action:none;display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:7px 7px 0 0;cursor:pointer;font-size:12px;font-weight:700;white-space:nowrap;
      border:1px solid ${act?'var(--border2)':'transparent'};border-bottom:none;
      background:${act?'var(--card)':'rgba(255,255,255,.04)'};color:${act?'var(--gold)':'var(--muted)'}">
      ${escudoHTML(g.escudo,16)}
      ${escHtml(g.nombre)}
      <span style="font-size:9px;font-weight:600;padding:1px 5px;border-radius:8px;background:${act?'var(--gold)':'rgba(255,255,255,.12)'};color:${act?'#1B2A6B':'var(--muted)'}">${nv>1?nv+'⧉':nj}</span>
    </button>`;
  }).join("");
  const gA=grupos.find(g=>g.clave===claveAct);
  const vars=(gA?gA.items:[]).map(x=>{
    const act=x.id===cgAct, n=Object.keys(x.asign).length;
    const f=FASES[x.fase];
    return`<button onclick="cgSel('${x.id}')" data-cgt="var" data-cgid="${x.id}" title="${escHtml(cgEtiq(x))} · ${escHtml(x.sistema||'')} · arrastra para cambiar el orden" style="flex:0 0 auto;touch-action:none;display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:0 0 7px 7px;cursor:pointer;font-size:11px;font-weight:700;white-space:nowrap;
      border:1px solid ${act?'var(--border2)':'transparent'};border-top:none;
      background:${act?'var(--card)':'transparent'};color:${act?'var(--text)':'var(--muted)'}">
      ${f?`<span style="font-size:8px;font-weight:800;padding:1px 5px;border-radius:7px;background:${f.bg};border:1px solid ${f.brd};color:#fff">${f.ab}</span>`:''}
      <span>${escHtml(String(x.variante||'').trim()||x.sistema||'Variante')}</span>
      ${String(x.variante||'').trim()?`<span style="font-size:9px;opacity:.55">${escHtml(x.sistema||'')}</span>`:''}
      <span style="font-size:9px;font-weight:600;padding:1px 5px;border-radius:8px;background:rgba(255,255,255,.12)">${n}</span>
    </button>`;
  }).join("");
  return`
    ${cabPrint}
    <div class="no-print" style="display:flex;align-items:flex-end;gap:3px;overflow-x:auto;border-bottom:1px solid var(--border2);margin-bottom:10px;padding-bottom:0;min-width:0">
      ${tabs}
      <button onclick="cgAdd()" title="Nuevo equipo" style="flex:0 0 auto;padding:6px 11px;margin-left:4px;border:1px dashed var(--border2);border-bottom:none;border-radius:7px 7px 0 0;background:transparent;color:var(--muted);cursor:pointer;font-size:13px;font-weight:700">＋ equipo</button>
    </div>
    <div class="no-print" style="display:flex;align-items:flex-start;gap:3px;overflow-x:auto;margin:-10px 0 10px;padding-bottom:2px;min-width:0">
      ${vars}
      <button onclick="cgVar()" title="Otra variante de este mismo equipo (otro sistema, otra fase)" style="flex:0 0 auto;padding:4px 10px;margin-left:4px;border:1px dashed var(--border2);border-top:none;border-radius:0 0 7px 7px;background:transparent;color:var(--muted);cursor:pointer;font-size:11px;font-weight:700">＋ variante</button>
    </div>
    <div class="sis-sel" style="flex-wrap:wrap">
      ${escudoHTML(c&&c.escudo,26,'cursor:pointer;')}
      <span onclick="cgHoja(cgAct)" title="Equipo, escudo, categoría y sistema" style="font-size:14px;font-weight:700;color:var(--text);cursor:pointer">${(c&&c.nombre)||'Sin nombre'} <span style="font-size:10px;opacity:.4">✎</span></span>
      <span onclick="cgHoja(cgAct)" title="Equipo, escudo, categoría y sistema" style="font-size:10px;color:var(--muted);cursor:pointer;border:1px solid var(--border);border-radius:9px;padding:2px 8px">${(c&&c.cat)||'+ categoría'}</span>${(c&&FASES[c.fase])?`<span onclick="cgHoja(cgAct)" title="Fase y nombre de esta variante" style="font-size:10px;font-weight:700;color:#fff;cursor:pointer;background:${FASES[c.fase].bg};border:1px solid ${FASES[c.fase].brd};border-radius:9px;padding:2px 8px">${FASES[c.fase].lb}</span>`:''}${(c&&String(c.variante||'').trim())?`<span onclick="cgHoja(cgAct)" title="Fase y nombre de esta variante" style="font-size:10px;color:var(--text);cursor:pointer;border:1px solid var(--border2);border-radius:9px;padding:2px 8px">${escHtml(String(c.variante).trim())}</span>`:''}${(c&&!imgHay(c.escudo))?`<span onclick="cgHoja(cgAct)" title="Poner el escudo del club" style="font-size:10px;color:var(--muted);cursor:pointer;border:1px dashed var(--border2);border-radius:9px;padding:2px 8px">+ escudo</span>`:''}
      <span style="width:1px;height:16px;background:var(--border)"></span>
      <label>⚽ Sistema:</label>
      <select onchange="setSistema(this.value)">
        ${Object.keys(SISTEMAS).map(s=>`<option ${sistema===s?'selected':''} value="${s}">${s}</option>`).join("")}
      </select>
      <span style="font-size:11px;color:var(--muted)">← Izquierda &nbsp; Derecha →</span>
      <span style="margin-left:auto;display:flex;gap:5px">
        <button onclick="cgImprime()" title="Imprimir o guardar en PDF este campograma" style="padding:3px 9px;font-size:10px;cursor:pointer;border:1px solid var(--border);border-radius:5px;background:transparent;color:var(--muted)">🖨 Imprimir / PDF</button>
        <button onclick="cgDup()" title="Duplicar esta variante (mismo equipo)" style="padding:3px 9px;font-size:10px;cursor:pointer;border:1px solid var(--border);border-radius:5px;background:transparent;color:var(--muted)">⧉ Duplicar</button>
        <button onclick="cgDel()" title="Eliminar este campograma" style="padding:3px 9px;font-size:10px;cursor:pointer;border:1px solid var(--border);border-radius:5px;background:transparent;color:#E74C3C">🗑</button>
      </span>
    </div>
    <div class="campo">
      ${rows}
    </div>
    <div class="ley-section no-print"><div class="ley-title">Estados</div><div class="lf">${lE}</div></div>
    <div class="ley-section no-print"><div class="ley-title">Características</div><div class="lf" style="gap:6px">${lI}</div></div>
    ${leyendaImpresa()}`;
}

// ── INLINE EDIT (campograma y plantilla) ──────────────────────────
function rEI(j){
  const eB=Object.keys(EST).map(e=>{const{bg,tx}=es(e);const sel=j.est===e;return`<button class="ebt ${sel?'sel':''}" style="background:${bg};color:${tx}" onclick="sEC(${j.id},'${e}')">${e}</button>`;}).join("");
  const iB=ICO.map(ic=>{const sel=(j.ico||[]).includes(ic.id);return`<button class="ibt ${sel?'sel':''}" onclick="tIC(${j.id},'${ic.id}')" title="${ic.l}">${ic.e}</button>`;}).join("");
  // Selector de posiciones múltiples
  const posB=TODAS_POS.map(p=>{
    const sel=jugPos(j).includes(p);
    return`<button onclick="tPosJug(${j.id},'${p}')" style="padding:2px 6px;border-radius:3px;font-size:9px;font-weight:700;cursor:pointer;border:1.5px solid ${sel?'#fff':'rgba(255,255,255,.2)'};background:${sel?PCC[p]:'transparent'};color:${sel?PCT[p]:'rgba(255,255,255,.5)'}">${p}</button>`;
  }).join("");
  return`<div class="ei">
    <div class="eil">POSICIONES:</div><div class="eg" style="margin-bottom:8px">${posB}</div>
    <div class="eil">ESTADO:</div><div class="eg">${eB}</div>
    <div class="eil">CARACTERÍSTICAS:</div><div class="ig">${iB}</div>
    <button onclick="tEC(null)" style="font-size:9px;padding:3px 10px;border-radius:3px;cursor:pointer;border:none;background:#09FA05;color:#1B2A6B;font-weight:700;margin-top:4px">Cerrar</button>
  </div>`;
}

// ── BASE DE DATOS ─────────────────────────────────────────────────
// Los jugadores que pasan los filtros de la Base de datos.
// Busca sin tildes, igual que el buscador del campograma: escribiendo
// deprisa nadie pone acentos.
function bdFiltrados(){
  // Por trozos sueltos, igual que el buscador del campograma: "maria jose"
  // encuentra a JOSÉ MARÍA aunque el orden no sea el mismo.
  const t=sinTildes(flt.txt||'').trim();
  const trozos = t ? t.split(/\s+/) : [];
  return jug.filter(j=>{
    const texto = sinTildes((j.n||'')+' '+(j.eq||'')+' '+(j.perfil||'')+' '+(j.cat||''));
    const casa = !t || trozos.every(x=>texto.includes(x));
    // El equipo, aparte: el buscador de arriba mezcla nombre, equipo y
    // perfil, y muchas veces lo que se quiere es ver SOLO un club. Se
    // busca por trozo y sin tildes, asi que "poble" encuentra POBLENSE.
    const eqBuscado = sinTildes(flt.eq||'').trim();
    const delEquipo = !eqBuscado || sinTildes(j.eq||'').includes(eqBuscado);
    return casa && delEquipo && (!flt.sec||j.s===flt.sec) && (!flt.est||j.est===flt.est);
  });
}

function rBD(){
  const secs=[...new Set(jug.map(j=>j.s))];
  // Los equipos que hay de verdad en la base, para sugerirlos mientras se
  // escribe. Sin datalist habria que acordarse de como se escribio cada uno.
  const equipos=[...new Set(jug.map(j=>(j.eq||'').trim()).filter(Boolean))]
    .sort((a,b)=>a.localeCompare(b,'es'));
  return`
    <div class="flt">
      <input id="search-bd" placeholder="🔍 Buscar nombre, equipo o perfil..." value="${escHtml(flt.txt)}" oninput="sf('txt',this.value)" autocomplete="off" spellcheck="false">
      <input id="bd-equipo" list="bd-equipos" placeholder="\u26bd Equipo..." value="${escHtml(flt.eq)}" oninput="sf('eq',this.value)" autocomplete="off" spellcheck="false">
      <datalist id="bd-equipos">${equipos.map(e=>`<option value="${escHtml(e)}"></option>`).join("")}</datalist>
      <select onchange="sf('sec',this.value)"><option value="">Todas las posiciones</option>${secs.map(s=>`<option ${flt.sec===s?'selected':''} value="${s}">${s}</option>`).join("")}</select>
      <select onchange="sf('est',this.value)"><option value="">Todos los estados</option>${Object.keys(EST).map(e=>`<option ${flt.est===e?'selected':''} value="${e}">${e}</option>`).join("")}</select>
      <button class="bg" id="bd-limpiar" onclick="cf()" style="display:none">✕ Limpiar</button>
    </div>
    <div style="font-size:11px;color:var(--muted);margin-bottom:6px" id="bd-cuenta"></div>
    <div id="bd-lista"></div>`;
}

// Repinta SOLO la lista. Es lo que permite seguir escribiendo en el
// buscador: si se repintara la pantalla entera, el input se destruiría y
// el cursor se perdería tras la primera letra.
function bdPintaLista(){
  const cont=document.getElementById('bd-lista'); if(!cont) return;
  const f=bdFiltrados();
  cont.innerHTML = bdTarjetas(f) || `<div style="padding:20px;text-align:center;color:var(--muted)">Sin resultados</div>`;
  const c=document.getElementById('bd-cuenta');
  if(c) c.textContent = f.length+' de '+jug.length+' jugadores';
  const l=document.getElementById('bd-limpiar');
  if(l) l.style.display = (flt.txt||flt.sec||flt.est||flt.eq) ? '' : 'none';
}

function bdTarjetas(f){
  return f.map((j,i)=>{
    const{bg,tx,bd}=es(j.est);const b=bd?`border:1px solid ${bd};`:"";
    const isE=editJid===j.id;
    const telL=j.tel?`<a href="tel:${j.tel}" class="tel-link">📞 ${j.tel}</a>`:"";
    const tmL=j.tm?`<a href="${j.tm}" target="_blank" class="ext-link">TM↗</a>`:"";
    const bsL=j.bs?`<a href="${j.bs}" target="_blank" class="ext-link">BS↗</a>`:"";
    // Todas las posiciones del jugador como badges
    const posHtml=jugPos(j).map(p=>`<span class="pb" style="background:${PCC[p]||'#555'};color:${PCT[p]||'#fff'}">${p}</span>`).join(" ");
    const eH=isE?`<div class="eform">
      <div class="efg">
        <div><div class="efl">Nombre</div><input class="efi" id="en-${j.id}" value="${(j.n||"").replace(/"/g,'&quot;')}"></div>
        <div><div class="efl">Equipo</div>
          <div style="display:flex;gap:6px;align-items:center">
            <span style="flex:0 0 22px;display:flex;align-items:center;justify-content:center">${escudoHTML(escudoDeClub(j.eq),20)}</span>
            <input class="efi" id="ee-${j.id}" value="${(j.eq||"").replace(/"/g,'&quot;')}"
              list="clubes-app" autocomplete="off" style="flex:1;min-width:0">
          </div>
        </div>
        <div><div class="efl">Sección</div>
          <select class="efi" id="es-${j.id}">
            ${SECS.map(x=>`<option value="${x}"${(j.s||'')===x?' selected':''}>${x}</option>`).join('')}
            ${(j.s && !SECS.includes(j.s))?`<option value="${escHtml(j.s)}" selected>${escHtml(j.s)}</option>`:''}
          </select>
        </div>
        <div><div class="efl">Categoría</div>
          <select class="efi" id="ec-${j.id}">
            ${CATEGORIAS.map(c=>`<option value="${c}"${(j.cat||'')===c?' selected':''}>${c||'— Categoría —'}</option>`).join('')}
            ${(j.cat && !CATEGORIAS.includes(j.cat))?`<option value="${escHtml(j.cat)}" selected>${escHtml(j.cat)}</option>`:''}
          </select>
        </div>
        <div style="grid-column:span 3">
          <div class="efl">Perfil de juego</div>
          <input class="efi" id="ep-${j.id}" value="${(j.perfil||"").replace(/"/g,'&quot;')}"
            placeholder="Escribe o elige perfil..." list="perfiles-edit-${j.id}" style="width:100%">
          <datalist id="perfiles-edit-${j.id}">
                      <option value="PORTERO COMPLETO">
          <option value="PORTERO GATO Y PIES">
          <option value="PORTERO AÉREO">
          <option value="PORTERO GATO Y AÉREO">
          <option value="CENTRAL COMPLETO">
          <option value="CENTRAL CONTUNDENTE">
          <option value="CENTRAL CREATIVO">
          <option value="LATERAL TIPO CENTRAL">
          <option value="LATERAL">
          <option value="CARRILERO">
          <option value="EXTREMO/CARRILERO">
          <option value="MC DEFENSIVO">
          <option value="MC POSICIONAL">
          <option value="MC POSICIONAL Y CREACIÓN">
          <option value="MC PULPO">
          <option value="MC CREACIÓN">
          <option value="MC CREACIÓN Y BOX TO BOX">
          <option value="MC BOX TO BOX">
          <option value="MC DEFENSIVO Y PULPO">
          <option value="MEDIA PUNTA ELÉCTRICO">
          <option value="MEDIA PUNTA ASOCIATIVO">
          <option value="EXTREMO CREATIVO">
          <option value="SEGUNDO DELANTERO">
          <option value="EXTREMO PURO">
          <option value="EXTREMO ELÉCTRICO">
          <option value="DELANTERO COMPLETO">
          <option value="DELANTERO REFERENCIA">
          <option value="DELANTERO EXTREMO">
            ${[...new Set(jug.map(j=>j.perfil).filter(Boolean))].sort((a,b)=>a.localeCompare(b)).map(p=>`<option value="${p}">`).join("")}
          </datalist>
        </div>
      </div>
      <div style="margin-bottom:8px">
        <div class="efl" style="margin-bottom:4px">Posiciones (selecciona todas las que puede ocupar)</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${TODAS_POS.map(p=>{const sel=jugPos(j).includes(p);return`<button onclick="tPosJugBD(${j.id},'${p}')" style="padding:3px 8px;border-radius:4px;font-size:10px;font-weight:700;cursor:pointer;border:1.5px solid ${sel?'#fff':PCC[p]||'#555'};background:${sel?PCC[p]||'#555':'transparent'};color:${sel?PCT[p]||'#fff':PCC[p]||'#555'}">${p}</button>`;}).join("")}
        </div>
      </div>
      <div style="margin-bottom:8px"><div class="efl" style="margin-bottom:4px">Estado</div>
        <div class="eg">${Object.keys(EST).map(e=>{const{bg:eb,tx:et}=es(e);const sel=j.est===e;return`<button class="ebt ${sel?'sel':''}" style="background:${eb};color:${et}" onclick="sEB(${j.id},'${e}')">${e}</button>`;}).join("")}</div>
      </div>
      <div style="margin-bottom:8px"><div class="efl" style="margin-bottom:4px">Características</div>
        <div class="ig">${ICO.map(ic=>{const sel=(j.ico||[]).includes(ic.id);return`<button class="ibt ${sel?'sel':''}" onclick="tIB(${j.id},'${ic.id}')" title="${ic.l}">${ic.e} <span style="font-size:9px">${ic.l}</span></button>`;}).join("")}</div>
      </div>
      <div style="margin-bottom:8px">
        <div class="efl" style="margin-bottom:4px">Representante / Contacto</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <input class="efi" id="er-${j.id}" value="${(j.repre||"").replace(/"/g,'&quot;')}" placeholder="Representante">
          <input class="efi" id="et-${j.id}" value="${(j.tel||"").replace(/"/g,'&quot;')}" placeholder="📞 Teléfono" type="tel">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
          <input class="efi" id="etm-${j.id}" value="${(j.tm||"").replace(/"/g,'&quot;')}" placeholder="🔗 Transfermarkt URL">
          <input class="efi" id="ebs-${j.id}" value="${(j.bs||"").replace(/"/g,'&quot;')}" placeholder="🔗 BeSoccer URL">
        </div>
      </div>
      <div style="margin-bottom:8px"><div class="efl">Observaciones</div>
        <input class="efi" id="eob-${j.id}" value="${(j.obs||"").replace(/"/g,'&quot;')}" style="width:100%">
      </div>
      <div style="display:flex;gap:6px">
        <button onclick="svEB(${j.id})" class="btn-primary" style="font-size:11px;padding:6px 14px">Guardar</button>
        <button class="bg" onclick="sEJ(null)">Cancelar</button>
      </div>
    </div>`:"";
    return`<div class="jc" style="background:${i%2===0?'var(--card)':'var(--bg)'};border-left-color:${pc(j.pos)}">
      <div class="jcr">
        ${posHtml}
        <span style="font-weight:600;font-size:11px;color:var(--text);flex:1 1 80px">${j.n}</span>
        <span style="font-size:10px;color:var(--muted)">${j.eq}</span>
        <span style="font-size:9px;color:var(--muted)">${j.cat}</span>
        <span class="eb" style="background:${bg};color:${tx};${b}">${j.est||""}</span>
        ${isp(j.ico)}
        ${telL}${tmL}${bsL}
        <div style="display:flex;gap:2px;margin-left:auto">
          <button class="bi" onclick="sEJ(${j.id})" title="Editar"><i class="ti ti-edit"></i></button>
          <button class="bi g" onclick="addP(${j.id})" title="Añadir al campograma ${(cg()&&cg().nombre)||''}"><i class="ti ti-plus"></i></button>
          <button class="bi" onclick="delJug(${j.id})" title="Eliminar"><i class="ti ti-trash"></i></button>
        </div>
      </div>${eH}
    </div>`;
  }).join("");
}

// ── REGISTRO ──────────────────────────────────────────────────────
function rReg(){
  const eB=Object.keys(EST).map(e=>{const{bg,tx}=es(e);const sel=fd.est===e;return`<button class="ebt ${sel?'sel':''}" style="background:${bg};color:${tx}" onclick="sfe('${e}')">${e}</button>`;}).join("");
  const iB=ICO.map(ic=>{const sel=(fd.ico||[]).includes(ic.id);return`<button class="ibt ${sel?'sel':''}" onclick="tfi('${ic.id}')" title="${ic.l}">${ic.e} <span style="font-size:9px">${ic.l}</span></button>`;}).join("");
  const sO=SECS.map(s=>`<option ${fd.s===s?'selected':''} value="${s}">${s}</option>`).join("");
  const cO=CATEGORIAS.map(c=>`<option ${fd.cat===c?'selected':''} value="${c}">${c||'— Categoría —'}</option>`).join("");
  // Selector de posiciones múltiples en registro
  const posB=TODAS_POS.map(p=>{
    const sel=(fd.posArr||[]).includes(p);
    return`<button onclick="tfiPos('${p}')" style="padding:4px 9px;border-radius:4px;font-size:10px;font-weight:700;cursor:pointer;border:1.5px solid ${sel?'#fff':PCC[p]||'#555'};background:${sel?PCC[p]||'#555':'transparent'};color:${sel?PCT[p]||'#fff':PCC[p]||'#555'}">${p}</button>`;
  }).join("");
  return`<div class="rform">
    <div style="background:linear-gradient(135deg,var(--navy3),var(--navy2));border-radius:8px;padding:12px 16px;margin-bottom:14px;border-left:4px solid var(--gold);display:flex;align-items:center;gap:12px">
      <img src="${window.LOGO_SRC||'/logo.png'}" style="width:40px;height:40px;object-fit:contain;flex-shrink:0">
      <div>
        <div style="color:var(--gold);font-size:13px;font-weight:700;margin-bottom:2px">Nuevo jugador futurible</div>
        <div style="color:rgba(255,255,255,.5);font-size:11px">Sincronizado en todos tus dispositivos vía Supabase</div>
      </div>
    </div>
    ${ultimoAlta?`<div style="display:flex;align-items:center;gap:10px;background:rgba(46,204,64,.1);
         border:1px solid rgba(46,204,64,.45);border-radius:8px;padding:9px 12px;margin-bottom:12px">
      <span style="font-size:15px">✅</span>
      <span style="flex:1;min-width:0;font-size:12px;color:var(--text)">
        <b>${escHtml(ultimoAlta.n)}</b> guardado en ${escHtml(ultimoAlta.eq)}.
        <span style="color:var(--muted)">Sigue con el siguiente: el club ya está puesto.</span>
      </span>
      <button onclick="verFicha(${ultimoAlta.id})" style="flex:0 0 auto;padding:4px 10px;border-radius:6px;
        border:1px solid var(--border2);background:transparent;color:var(--text);cursor:pointer;font-size:11px">Ver su ficha</button>
    </div>`:''}
    <div class="stl">Identificación</div>
    <div class="rfg">
      <div><label class="rfl">Nombre deportivo *</label><input class="rfi" id="rn" value="${fd.n||""}" placeholder="ALIAS / NOMBRE" oninput="sfd('n',this.value)"></div>
      <div><label class="rfl">Sección</label><select class="rfs" onchange="sfd('s',this.value)">${sO}</select></div>
    </div>
    <div style="margin-bottom:10px">
      <label class="rfl" style="display:block;margin-bottom:5px">Posiciones (puede ser múltiple)</label>
      <div style="display:flex;flex-wrap:wrap;gap:5px">${posB}</div>
    </div>
    <div class="stl">Club y categoría</div>
    <div class="rfg">
      <div><label class="rfl">Equipo actual *</label>
        <div style="display:flex;gap:7px;align-items:center">
          <span id="re-escudo" style="flex:0 0 26px;display:flex;align-items:center;justify-content:center">${escudoHTML(escudoDeClub(fd.eq),24)}</span>
          <input class="rfi" id="re" value="${fd.eq||""}" placeholder="Nombre del club"
            oninput="sfdEq(this.value)" list="clubes-app" autocomplete="off" style="flex:1;min-width:0">
        </div>
        <div style="font-size:9px;color:var(--muted);margin-top:3px">
          💡 ${clubesConocidos().length} clubes ya en la app — elige o escribe uno nuevo
        </div>
      </div>
      <div><label class="rfl">Categoría</label><select class="rfs" onchange="sfd('cat',this.value)">${cO}</select></div>
      <div style="grid-column:span 2">
        <label class="rfl">Perfil de juego</label>
        <input class="rfi" value="${fd.perfil||""}" placeholder="Escribe o elige perfil..."
          oninput="sfd('perfil',this.value)" list="perfiles-list" autocomplete="off">
        <datalist id="perfiles-list">
                    <option value="PORTERO COMPLETO">
          <option value="PORTERO GATO Y PIES">
          <option value="PORTERO AÉREO">
          <option value="PORTERO GATO Y AÉREO">
          <option value="CENTRAL COMPLETO">
          <option value="CENTRAL CONTUNDENTE">
          <option value="CENTRAL CREATIVO">
          <option value="LATERAL TIPO CENTRAL">
          <option value="LATERAL">
          <option value="CARRILERO">
          <option value="EXTREMO/CARRILERO">
          <option value="MC DEFENSIVO">
          <option value="MC POSICIONAL">
          <option value="MC POSICIONAL Y CREACIÓN">
          <option value="MC PULPO">
          <option value="MC CREACIÓN">
          <option value="MC CREACIÓN Y BOX TO BOX">
          <option value="MC BOX TO BOX">
          <option value="MC DEFENSIVO Y PULPO">
          <option value="MEDIA PUNTA ELÉCTRICO">
          <option value="MEDIA PUNTA ASOCIATIVO">
          <option value="EXTREMO CREATIVO">
          <option value="SEGUNDO DELANTERO">
          <option value="EXTREMO PURO">
          <option value="EXTREMO ELÉCTRICO">
          <option value="DELANTERO COMPLETO">
          <option value="DELANTERO REFERENCIA">
          <option value="DELANTERO EXTREMO">
          ${[...new Set(jug.map(j=>j.perfil).filter(Boolean))].sort((a,b)=>a.localeCompare(b)).filter(p=>!['PORTERO COMPLETO', 'PORTERO GATO Y PIES', 'PORTERO AÉREO', 'PORTERO GATO Y AÉREO', 'CENTRAL COMPLETO', 'CENTRAL CONTUNDENTE', 'CENTRAL CREATIVO', 'LATERAL TIPO CENTRAL', 'LATERAL', 'CARRILERO', 'EXTREMO/CARRILERO', 'MC DEFENSIVO', 'MC POSICIONAL', 'MC POSICIONAL Y CREACIÓN', 'MC PULPO', 'MC CREACIÓN', 'MC CREACIÓN Y BOX TO BOX', 'MC BOX TO BOX', 'MC DEFENSIVO Y PULPO', 'MEDIA PUNTA ELÉCTRICO', 'MEDIA PUNTA ASOCIATIVO', 'EXTREMO CREATIVO', 'SEGUNDO DELANTERO', 'EXTREMO PURO', 'EXTREMO ELÉCTRICO', 'DELANTERO COMPLETO', 'DELANTERO REFERENCIA', 'DELANTERO EXTREMO'].includes(p)).map(p=>`<option value="${p}">`).join("")}
        </datalist>
        <div style="font-size:9px;color:var(--muted);margin-top:3px">
          💡 Elige de la lista o escribe uno nuevo — se añadirá automáticamente
        </div>
      </div>
    </div>
    <div class="stl">Estado fichaje</div>
    <div class="eg" style="margin-bottom:12px">${eB}</div>
    <div class="stl">Características</div>
    <div class="ig" style="margin-bottom:14px">${iB}</div>
    <div class="stl">Contacto y enlaces</div>
    <div class="rfg">
      <div><label class="rfl">Representante</label><input class="rfi" value="${fd.repre||""}" placeholder="Nombre del agente" oninput="sfd('repre',this.value)"></div>
      <div><label class="rfl">📞 Teléfono</label><input class="rfi" type="tel" value="${fd.tel||""}" placeholder="+34 600 000 000" oninput="sfd('tel',this.value)"></div>
      <div><label class="rfl">🔗 Transfermarkt</label><input class="rfi" value="${fd.tm||""}" placeholder="https://transfermarkt.es/..." oninput="sfd('tm',this.value)"></div>
      <div><label class="rfl">🔗 BeSoccer</label><input class="rfi" value="${fd.bs||""}" placeholder="https://besoccer.com/..." oninput="sfd('bs',this.value)"></div>
    </div>
    <div style="margin-bottom:14px"><label class="rfl">Observaciones</label><textarea class="rfi" rows="2" style="resize:vertical" placeholder="Notas sobre el jugador..." oninput="sfd('obs',this.value)">${fd.obs||""}</textarea></div>

    <div style="margin-bottom:14px">
      <div class="stl">📖 Leyenda de perfiles de juego</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px">
        
        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #C8A84B">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">🧤 PORTEROS</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>PORTERO COMPLETO</b> — Bueno bajo palos y con los pies<br>
            <b>PORTERO GATO Y PIES</b> — Reflejos + gran juego con balón<br>
            <b>PORTERO AÉREO</b> — Domina el área, poderío físico<br>
            <b>PORTERO GATO Y AÉREO</b> — Reflejos + dominio aéreo
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #00B0F0">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">🛡️ CENTRALES</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>CENTRAL COMPLETO</b> — Equilibrio defensivo y juego<br>
            <b>CENTRAL CONTUNDENTE</b> — Físico, duro, buen marcador<br>
            <b>CENTRAL CREATIVO</b> — Sale con balón, buen pie<br>
            <b>LATERAL TIPO CENTRAL</b> — Puede jugar de central
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #00B0F0">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">↔️ LATERALES</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>LATERAL</b> — Perfil defensivo clásico<br>
            <b>CARRILERO</b> — Sube y baja, apoyo ofensivo constante<br>
            <b>EXTREMO/CARRILERO</b> — Muy ofensivo, puede jugar de extremo
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #27AE60">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">⚙️ MEDIOS CENTRO / PIVOTES</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>MC DEFENSIVO</b> — Rompe juego, posición, recupera<br>
            <b>MC POSICIONAL</b> — Control del juego, circulación<br>
            <b>MC POSICIONAL Y CREACIÓN</b> — Pivote + primer pase<br>
            <b>MC PULPO</b> — Muy completo, cubre todo el campo<br>
            <b>MC CREACIÓN</b> — Distribuye, dicta el ritmo
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #27AE60">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">🔁 INTERIORES</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>MC CREACIÓN Y BOX TO BOX</b> — Llega al área + construye<br>
            <b>MC BOX TO BOX</b> — Recorre todo el campo, aparece en ataque<br>
            <b>MC DEFENSIVO Y PULPO</b> — Recupera + polivalente
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #27AE60">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">🎯 INT. MEDIA PUNTAS</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>MEDIA PUNTA ELÉCTRICO</b> — Veloz, desequilibra entre líneas<br>
            <b>MEDIA PUNTA ASOCIATIVO</b> — Toca, asocia, genera<br>
            <b>EXTREMO CREATIVO</b> — Encarador, genera superioridades<br>
            <b>SEGUNDO DELANTERO</b> — Cae a buscar, enlaza con 9
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #E74C3C">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">⚡ EXTREMOS</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>EXTREMO PURO</b> — Perfil, velocidad, 1vs1<br>
            <b>EXTREMO CREATIVO</b> — Asocia, genera, asiste<br>
            <b>EXTREMO ELÉCTRICO</b> — Explosivo, desequilibrio puro
          </div>
        </div>

        <div style="background:var(--bg);border:.5px solid var(--border);border-radius:6px;padding:8px 10px;border-left:3px solid #E74C3C">
          <div style="font-weight:700;color:var(--text);margin-bottom:4px">⚽ DELANTEROS</div>
          <div style="color:var(--muted);line-height:1.6">
            <b>DELANTERO COMPLETO</b> — Gol + asociación + profundidad<br>
            <b>DELANTERO REFERENCIA</b> — Físico, retiene, remata<br>
            <b>DELANTERO EXTREMO</b> — Veloz, en profundidad<br>
            <b>SEGUNDO DELANTERO</b> — Movilidad, enlace, gol
          </div>
        </div>

      </div>
    </div>
    <button class="btn-gold" style="width:100%;font-size:13px;padding:12px 0" onclick="addJug()">
      <i class="ti ti-plus" style="font-size:16px"></i>Añadir jugador a base de datos
    </button>
  </div>`;
}

// ── PLANTILLA ─────────────────────────────────────────────────────
function rPlant(){
  // La Plantilla es la del campograma que esté abierto.
  const lista = plant, c = cg();
  if(!lista.length) return`<div style="padding:32px;text-align:center;color:var(--muted);font-size:13px;border:1.5px dashed var(--border);border-radius:10px">
    El campograma «${(c&&c.nombre)||''}» todavía no tiene jugadores.<br>Colócalos desde la pestaña Campogramas.
  </div>`;
  return`
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">
      ${escudoHTML(c&&c.escudo,24)}
      <span style="font-size:14px;font-weight:700;color:var(--text)">${(c&&c.nombre)||''}</span>
      ${c&&c.cat?`<span style="font-size:10px;color:var(--muted);border:1px solid var(--border);border-radius:9px;padding:2px 8px">${c.cat}</span>`:''}
      <span style="font-size:10px;color:var(--muted)">· ${(c&&c.sistema)||''}</span>
      <span style="background:var(--gold);color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:10px">${lista.length}</span>
      <span style="font-size:10px;color:var(--muted);margin-left:auto">Sigue al campograma que tengas abierto</span>
    </div>
    <div class="pgd">${lista.map(j=>{
      const{bg,tx,bd}=es(j.est);const b=bd?`border:1px solid ${bd};`:"";const isE=editCid===j.id;
      const posHtml=jugPos(j).map(p=>`<span class="pb" style="background:${PCC[p]||'#555'};color:${PCT[p]||'#fff'};margin-right:2px">${p}</span>`).join("");
      const telL=j.tel?`<a href="tel:${j.tel}" class="tel-link" style="display:block;margin-top:4px">📞 ${j.tel}</a>`:"";
      return`<div class="pca" style="border-top-color:${pc(j.pos)}">
        <div class="pbo">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:4px;margin-bottom:5px">
            <div style="flex:1;min-width:0">
              ${posHtml}
              <div style="font-size:12px;font-weight:700;color:var(--text);margin-top:3px">${j.n}</div>
              <div style="font-size:10px;color:var(--muted)">${j.eq}</div>
              <div style="font-size:9px;color:var(--muted)">${j.cat}</div>
              ${telL}
            </div>
            <button class="bi" onclick="remP(${j.id})" style="font-size:13px">✕</button>
          </div>
          <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:5px">
            <span class="eb" style="background:${bg};color:${tx};${b}">${j.est||""}</span>
            ${isp(j.ico)}
          </div>
          ${j.obs?`<div style="font-size:9px;color:var(--muted);font-style:italic;border-top:1px solid var(--border);padding-top:4px;margin-top:3px">${j.obs}</div>`:""}
          <button onclick="tEC(${j.id})" style="margin-top:6px;width:100%;padding:3px 0;font-size:9px;cursor:pointer;border:.5px solid var(--border);border-radius:4px;background:transparent;color:var(--muted)">✏️ Editar estado / posición / iconos</button>
          ${isE?`<div style="margin-top:6px">${rEI(j)}</div>`:""}
        </div>
      </div>`;
    }).join("")}</div>`;
}

// ── EVENTOS ───────────────────────────────────────────────────────
window.sv_ = v => {
  // El aviso verde del último registrado solo tiene sentido mientras sigas
  // en Registro: si te vas y vuelves, ya no viene a cuento.
  if(v!=='reg') ultimoAlta=null;
  view=v; selPos=null; editJid=null; editCid=null; render();
};
window.setSistema = s => {
  const c=cg(); if(c){ c.sistema=s; cgGuardar(); }
  sistema=s; selPos=null; render();
};

// ── Pestañas de campogramas ──────────────────────────────────────
window.cgSel = id => {
  cgAct=id; selPos=null; editCid=null; movJid=null; posExpanded={}; posFiltro={}; posTodos={};
  const c=cg(); if(c) cgUlt[cgClave(c)]=c.id;
  cgGuardar(); cgSync(); render();
};
// Pinchar la pestaña de un equipo: entra por la variante que dejaste
// abierta la última vez, o por la primera si es la primera visita.
window.cgSelEq = id => {
  const base=CGS.find(x=>x.id===id); if(!base) return;
  const g=cgGrupoDe(base); if(!g) return cgSel(id);
  const rec=g.items.find(x=>x.id===cgUlt[g.clave]);
  cgSel((rec||g.items[0]).id);
};
// Nueva variante del equipo que tienes abierto: mismo club, mismo
// escudo, y por defecto la fase contraria a la de ahora.
window.cgVar = () => {
  const c=cg(); if(!c) return;
  cgHojaFoco=true;
  cgDraft={id:null, nombre:c.nombre||'', cat:c.cat||'', escudo:c.escudo||'',
           sistema:c.sistema||'1-4-3-3', fase:(c.fase==='OF'?'DEF':'OF'), variante:'',
           copiaDe:c.id, copiar:true};
  cgPintaHoja();
};

// ── CAMBIAR DE SITIO LAS PESTAÑAS ────────────────────────────────
//   Las pestañas salen en el orden en que están guardados los
//   campogramas, asi que moverlas es reordenar la lista. Se arrastra con
//   el raton o con el dedo (pointer events): con el arrastrar y soltar
//   del navegador no se podria en tableta.
function cgOrden(){
  return cgGrupos().map(g=>({clave:g.clave, ids:g.items.map(x=>String(x.id))}));
}
function cgPonOrden(orden){
  const porId=new Map(CGS.map(c=>[String(c.id),c])), out=[];
  orden.forEach(g=>g.ids.forEach(id=>{
    const c=porId.get(id); if(c){ out.push(c); porId.delete(id); }
  }));
  porId.forEach(c=>out.push(c));          // que no se quede ninguno por el camino
  CGS=out;
  cgGuardar(); cgSync(); render();
}
function cgMueve(tipo, id, destino, despues){
  id=String(id); destino=String(destino);
  if(!destino || id===destino) return;
  const orden=cgOrden();
  if(tipo==='eq'){
    const i=orden.findIndex(g=>g.ids.indexOf(id)>=0);
    let j=orden.findIndex(g=>g.ids.indexOf(destino)>=0);
    if(i<0||j<0||i===j) return;
    const g=orden.splice(i,1)[0];
    if(i<j) j--;
    orden.splice(j+(despues?1:0),0,g);
  }else{
    const g=orden.find(x=>x.ids.indexOf(id)>=0);
    if(!g) return;
    const i=g.ids.indexOf(id);
    let j=g.ids.indexOf(destino);
    if(j<0||i===j) return;
    g.ids.splice(i,1);
    if(i<j) j--;
    g.ids.splice(j+(despues?1:0),0,id);
  }
  cgPonOrden(orden);
}
// La raya dorada que enseña donde va a caer la pestaña.
function cgQuitaRaya(){ const m=document.getElementById('cg-raya'); if(m) m.remove(); }
function cgPonRaya(el, despues){
  cgQuitaRaya();
  if(!el) return;
  const r=el.getBoundingClientRect(), m=document.createElement('div');
  m.id='cg-raya';
  m.style.cssText='position:fixed;width:3px;border-radius:2px;background:var(--gold);'+
    'pointer-events:none;z-index:9500;box-shadow:0 0 6px rgba(200,168,75,.8);'+
    'left:'+((despues?r.right:r.left)-1)+'px;top:'+r.top+'px;height:'+r.height+'px;';
  document.body.appendChild(m);
}
let cgArr=null, cgTragaClic=false;
function cgInstalaArrastre(){
  if(window.__cgArrastre) return;
  window.__cgArrastre=true;
  const cierra=function(){
    if(!cgArr) return;
    const a=cgArr; cgArr=null;
    cgQuitaRaya();
    document.body.style.cursor=''; document.body.style.userSelect='';
    if(a.el) a.el.style.opacity='';
    if(!a.mov) return;
    // Despues de arrastrar no se debe abrir la pestaña: se traga el clic.
    cgTragaClic=true; setTimeout(function(){ cgTragaClic=false; }, 80);
    cgMueve(a.tipo, a.id, a.destino, a.despues);
  };
  document.addEventListener('pointerdown', function(e){
    const t=e.target && e.target.closest && e.target.closest('[data-cgt]');
    if(!t) return;
    cgArr={el:t, tipo:t.getAttribute('data-cgt'), id:t.getAttribute('data-cgid'),
           x:e.clientX, y:e.clientY, mov:false, destino:null, despues:false};
  }, true);
  document.addEventListener('pointermove', function(e){
    if(!cgArr) return;
    if(!cgArr.mov){
      if(Math.abs(e.clientX-cgArr.x)<7 && Math.abs(e.clientY-cgArr.y)<7) return;
      cgArr.mov=true;
      cgArr.el.style.opacity='.45';
      document.body.style.cursor='grabbing';
      document.body.style.userSelect='none';
    }
    let mejor=null, dist=1e9, despues=false;
    [].slice.call(document.querySelectorAll('[data-cgt="'+cgArr.tipo+'"]')).forEach(function(h){
      const r=h.getBoundingClientRect(), c=(r.left+r.right)/2, d=Math.abs(e.clientX-c);
      if(d<dist){ dist=d; mejor=h; despues=e.clientX>c; }
    });
    cgArr.destino=mejor?mejor.getAttribute('data-cgid'):null;
    cgArr.despues=despues;
    cgPonRaya(mejor,despues);
  }, true);
  document.addEventListener('pointerup', cierra, true);
  document.addEventListener('pointercancel', cierra, true);
  document.addEventListener('click', function(e){
    if(!cgTragaClic) return;
    const t=e.target && e.target.closest && e.target.closest('[data-cgt]');
    if(t){ e.preventDefault(); e.stopPropagation(); }
  }, true);
}
cgInstalaArrastre();

// ── LA HOJA DE CREAR / EDITAR UN CAMPOGRAMA ──────────────────────
//   Vive fuera de render(): si se repintara toda la pantalla con cada
//   tecla, el cursor se saldría del campo de texto a media palabra.
let cgDraft=null, cgHojaFoco=false;

window.cgAdd = () => cgHoja(null);
window.cgRen = () => cgHoja(cgAct);
window.cgCat = () => cgHoja(cgAct);
window.cgHoja = (id) => {
  cgHojaFoco=true;
  const base = id ? CGS.find(c=>c.id===id) : null;
  cgDraft = base
    ? {id:base.id, nombre:base.nombre||'', cat:base.cat||'', escudo:base.escudo||'',
       sistema:base.sistema||'1-4-3-3', fase:base.fase||'', variante:base.variante||''}
    : {id:null, nombre:'', cat:'', escudo:'', sistema:'1-4-3-3', fase:'', variante:''};
  cgPintaHoja();
};
window.cgCierraHoja = () => { const m=document.getElementById('cg-hoja'); if(m) m.remove(); cgDraft=null; };

function cgPintaHoja(){
  let m=document.getElementById('cg-hoja');
  if(!m){ m=document.createElement('div'); m.id='cg-hoja'; document.body.appendChild(m); }
  m.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(8,12,22,.82);'+
    'display:flex;align-items:center;justify-content:center;padding:14px;';
  const d=cgDraft;
  m.innerHTML=`
    <div style="background:var(--card);border:1px solid var(--border2);border-radius:12px;
         width:min(560px,100%);max-height:88vh;display:flex;flex-direction:column;overflow:hidden">
      <div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--border)">
        <span style="font-size:14px;font-weight:700;color:var(--gold);flex:1">${d.id?'Editar campograma':(d.copiaDe?'Nueva variante de '+escHtml(d.nombre||'este equipo'):'Nuevo equipo')}</span>
        <button id="cg-x" style="background:transparent;border:none;color:var(--muted);font-size:20px;cursor:pointer;line-height:1">×</button>
      </div>
      <div style="padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;gap:12px;align-items:flex-start">
          <div id="cg-esc" title="Poner o cambiar el escudo"
               style="width:62px;height:62px;flex:0 0 62px;border:1.5px dashed var(--border2);border-radius:9px;
                      display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;
                      background:var(--bg)"></div>
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">
            <input id="cg-nombre" value="${(d.nombre||'').replace(/"/g,'&quot;')}" placeholder="Nombre del equipo"
                   style="width:100%;padding:8px 10px;border-radius:7px;border:1px solid var(--border2);
                          background:var(--bg);color:var(--text);font-size:14px;font-weight:700">
            <div style="display:flex;gap:8px">
              <input id="cg-cat" value="${(d.cat||'').replace(/"/g,'&quot;')}" placeholder="Categoría"
                     style="flex:1;min-width:0;padding:6px 9px;border-radius:7px;border:1px solid var(--border);
                            background:var(--bg);color:var(--text);font-size:12px">
              <select id="cg-sis" style="flex:0 0 auto;padding:6px 9px;border-radius:7px;border:1px solid var(--border);
                            background:var(--bg);color:var(--text);font-size:12px">
                ${Object.keys(SISTEMAS).map(x=>`<option value="${x}"${x===d.sistema?' selected':''}>${x}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              <div style="display:flex;gap:3px">
                ${[['','Sin fase'],['OF','Ofensiva'],['DEF','Defensiva']].map(([v,lb])=>{
                  const sel=(d.fase||'')===v, f=FASES[v];
                  return `<button class="cg-fase" data-f="${v}" style="padding:4px 9px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer;
                    border:1px solid ${sel?(f?f.brd:'var(--gold)'):'var(--border)'};
                    background:${sel?(f?f.bg:'var(--gold)'):'transparent'};
                    color:${sel?(f?'#fff':'#1B2A6B'):'var(--muted)'}">${lb}</button>`;
                }).join('')}
              </div>
              <input id="cg-var" value="${(d.variante||'').replace(/"/g,'&quot;')}" placeholder="Nombre de la variante (opcional)"
                     style="flex:1;min-width:0;padding:6px 9px;border-radius:7px;border:1px solid var(--border);
                            background:var(--bg);color:var(--text);font-size:12px">
            </div>
            <button id="cg-quita-esc" style="align-self:flex-start;font-size:10px;padding:2px 8px;border-radius:5px;
                    border:1px solid var(--border);background:transparent;color:var(--muted);cursor:pointer;
                    display:${d.escudo?'block':'none'}">Quitar escudo</button>
          </div>
        </div>
        ${d.copiaDe?`<label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text);cursor:pointer;
             border:1px solid var(--border);border-radius:8px;padding:9px 11px">
          <input type="checkbox" id="cg-copiar"${d.copiar?' checked':''} style="width:15px;height:15px;cursor:pointer">
          <span>Traer los jugadores ya colocados<br>
            <span style="font-size:10px;color:var(--muted)">Misma plantilla, otro sistema. Los que no tengan puesto en el sistema nuevo no se pierden: vuelven al cambiar de sistema.</span>
          </span>
        </label>`:''}
        <div style="display:${d.copiaDe?'none':'block'}">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:var(--muted);margin-bottom:6px">
            Clubes ya registrados
          </div>
          <input id="cg-busca" placeholder="Buscar club..."
                 style="width:100%;padding:7px 10px;border-radius:7px;border:1px solid var(--border);
                        background:var(--bg);color:var(--text);font-size:12px;margin-bottom:7px">
          <div id="cg-lista" style="max-height:230px;overflow-y:auto;border:1px solid var(--border);border-radius:8px"></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;padding:11px 14px;border-top:1px solid var(--border)">
        <button id="cg-cancel" style="padding:7px 14px;border-radius:7px;border:1px solid var(--border);
                background:transparent;color:var(--muted);cursor:pointer;font-size:12px">Cancelar</button>
        <button id="cg-ok" style="padding:7px 18px;border-radius:7px;border:none;background:var(--gold);
                color:#1B2A6B;font-weight:700;cursor:pointer;font-size:12px">Guardar</button>
      </div>
    </div>
    <input type="file" id="cg-file" accept="image/*" style="display:none">`;

  const $=i=>document.getElementById(i);
  cgPintaEscudoHoja();
  cgPintaClubes('');

  $('cg-x').onclick = $('cg-cancel').onclick = cgCierraHoja;
  m.onclick = e => { if(e.target===m) cgCierraHoja(); };
  $('cg-nombre').oninput = e => { cgDraft.nombre=e.target.value; };
  $('cg-cat').oninput    = e => { cgDraft.cat=e.target.value; };
  $('cg-sis').onchange   = e => { cgDraft.sistema=e.target.value; };
  $('cg-var').oninput    = e => { cgDraft.variante=e.target.value; };
  if($('cg-copiar')) $('cg-copiar').onchange = e => { cgDraft.copiar=e.target.checked; };
  m.querySelectorAll('.cg-fase').forEach(b=>{
    b.onclick=()=>{ cgDraft.fase=b.dataset.f; cgPintaHoja(); };   // repintar: los botones cambian de color
  });
  $('cg-busca').oninput  = e => cgPintaClubes(e.target.value);
  $('cg-esc').onclick    = cgPideEscudo;
  $('cg-file').onchange  = cgEscudoElegido;
  $('cg-quita-esc').onclick = () => { cgDraft.escudo=''; cgPintaEscudoHoja(); };
  $('cg-ok').onclick     = cgGuardaHoja;
  if(cgHojaFoco){ cgHojaFoco=false; (d.copiaDe ? $('cg-var') : $('cg-nombre')).focus(); }
}

function cgPintaEscudoHoja(){
  const e=document.getElementById('cg-esc'); if(!e) return;
  e.innerHTML = imgHay(cgDraft.escudo)
    ? '<img src="'+imgSrc(cgDraft.escudo)+'" alt="" style="width:100%;height:100%;object-fit:contain">'
    : '<span style="font-size:10px;color:var(--muted);text-align:center;line-height:1.2">+<br>escudo</span>';
  const q=document.getElementById('cg-quita-esc');
  if(q) q.style.display = cgDraft.escudo ? 'block' : 'none';
}

function cgPintaClubes(filtro){
  const cont=document.getElementById('cg-lista'); if(!cont) return;
  const f=String(filtro||'').trim().toLowerCase();
  let lista=clubesConocidos();
  if(f) lista=lista.filter(c=>c.nombre.toLowerCase().includes(f));
  const total=lista.length;
  const corta = !f && total>60;
  if(corta) lista=lista.slice(0,60);
  if(!total){
    cont.innerHTML='<div style="padding:14px;text-align:center;font-size:11px;color:var(--muted)">'+
      (f?'Ningún club con ese nombre. Escríbelo arriba y se crea igualmente.':'Todavía no hay clubes registrados.')+'</div>';
    return;
  }
  cont.innerHTML = lista.map((c,i)=>
    '<div class="cg-club" data-i="'+i+'" style="display:flex;align-items:center;gap:8px;padding:6px 9px;cursor:pointer;'+
    'border-bottom:.5px solid var(--border)">'+
      (c.escudo?escudoHTML(c.escudo,22):'<span style="width:22px;height:22px;flex:0 0 22px;border-radius:3px;'+
        'background:var(--bg);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--muted)">⚽</span>')+
      '<span style="flex:1;min-width:0;font-size:12px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+c.nombre+'</span>'+
    '</div>').join('') +
    (corta?'<div style="padding:7px;text-align:center;font-size:10px;color:var(--muted)">'+
      'y '+(total-60)+' más · usa el buscador</div>':'');
  cont.querySelectorAll('.cg-club').forEach(el=>{
    el.onclick=()=>{
      const c=lista[+el.dataset.i];
      cgDraft.nombre=c.nombre;
      if(c.escudo) cgDraft.escudo=c.escudo;
      const n=document.getElementById('cg-nombre'); if(n) n.value=c.nombre;
      cgPintaEscudoHoja();
    };
  });
}

// Al pinchar donde va el escudo sale el mismo panel que en el resto de la
// app (Datos, Inicio): subirlo del ordenador o pegar el enlace de una web.
// Antes abría derecho el buscador de archivos, sin la opción del enlace.
function cgPideEscudo(){
  const archivo = () => { const f=document.getElementById('cg-file'); if(f) f.click(); };
  if(!(window.OIImagen && OIImagen.elige)){ archivo(); return; }
  OIImagen.elige('Escudo del equipo', archivo, cgEscudoDeEnlace);
}
function cgEscudoDeEnlace(){
  const url = prompt('Pega el enlace de la imagen (empieza por http):');
  if(url===null) return;
  shT('Trayendo la imagen…','info');
  window.OIImagen.deEnlace(url, 160, (d, soloEnlace) => {
    // Si la web no deja copiarla, lo que llega es el enlace: se guarda tal
    // cual, no tiene sentido meterlo en el almacén de imágenes.
    cgDraft.escudo = soloEnlace ? d : imgGuarda(d);
    cgPintaEscudoHoja();
    shT(soloEnlace ? 'Guardado el enlace: si la web lo quita, el escudo desaparece'
                   : 'Escudo puesto');
  }, msg => shT(msg,'err'));
}
function cgEscudoElegido(e){
  const file=e.target.files && e.target.files[0];
  e.target.value='';
  if(!file || !/^image\//.test(file.type)) return;
  const rd=new FileReader();
  rd.onload=ev=>{
    const im=new Image();
    im.onload=()=>{
      const MAX=160, c=document.createElement('canvas');
      let w=im.width, h=im.height;
      if(w>MAX||h>MAX){ const k=Math.min(MAX/w,MAX/h); w=Math.round(w*k); h=Math.round(h*k); }
      c.width=w; c.height=h; c.getContext('2d').drawImage(im,0,0,w,h);
      cgDraft.escudo = imgGuarda(c.toDataURL('image/png'));
      cgPintaEscudoHoja();
    };
    im.src=ev.target.result;
  };
  rd.readAsDataURL(file);
}

function cgGuardaHoja(){
  const d=cgDraft; if(!d) return;
  const nombre=String(d.nombre||'').replace(/\s+/g,' ').trim();
  if(!nombre){ shT('Ponle nombre al equipo','err'); const n=document.getElementById('cg-nombre'); if(n) n.focus(); return; }
  const cat=String(d.cat||'').replace(/\s+/g,' ').trim();
  const variante=String(d.variante||'').replace(/\s+/g,' ').trim();
  const fase=FASES[d.fase]?d.fase:'';
  if(d.id){
    const c=CGS.find(x=>x.id===d.id); if(!c) return cgCierraHoja();
    // El nombre y el escudo son del EQUIPO, no de la variante: si cambian,
    // cambian en todas las variantes del grupo. Si no, renombrar una sola
    // la sacaría del grupo y aparecería como un equipo aparte.
    const hermanas=(cgGrupoDe(c)||{items:[c]}).items;
    const cambiaNombre = cgClave({nombre:nombre}) !== cgClave(c);
    const cambiaEscudo = (d.escudo||'') !== (c.escudo||'');
    hermanas.forEach(h=>{
      if(cambiaNombre) h.nombre=nombre;
      if(cambiaEscudo) h.escudo=d.escudo||'';
    });
    c.nombre=nombre; c.cat=cat; c.escudo=d.escudo||'';
    c.sistema=SISTEMAS[d.sistema]?d.sistema:c.sistema;
    c.fase=fase; c.variante=variante;
    cgGuardar(); cgSync(); cgCierraHoja(); render();
    shT(hermanas.length>1 && (cambiaNombre||cambiaEscudo)
        ? 'Actualizado en las '+hermanas.length+' variantes'
        : 'Campograma actualizado');
  } else {
    const c=cgNuevo(nombre);
    c.cat=cat; c.escudo=d.escudo||''; c.sistema=SISTEMAS[d.sistema]?d.sistema:'1-4-3-3';
    c.fase=fase; c.variante=variante;
    const madre = d.copiaDe ? CGS.find(x=>x.id===d.copiaDe) : null;
    if(madre && d.copiar) c.asign=JSON.parse(JSON.stringify(madre.asign||{}));
    // Las variantes del mismo equipo van juntas: la nueva se coloca
    // detrás de la última del grupo, no al final de todo.
    const g = madre ? cgGrupoDe(madre) : cgGrupoDe(c);
    if(g && g.items.length){
      const ultima=g.items[g.items.length-1];
      CGS.splice(CGS.indexOf(ultima)+1, 0, c);
    } else CGS.push(c);
    cgAct=c.id; selPos=null; posExpanded={};
    cgGuardar(); cgSync(); cgCierraHoja(); render();
    shT(madre ? 'Variante «'+(cgEtiq(c)||c.sistema)+'» creada' : 'Equipo «'+c.nombre+'» creado');
  }
}
window.cgDup = () => {
  const c=cg(); if(!c) return;
  const copia=JSON.parse(JSON.stringify(c));
  copia.id=cgId();
  // Antes la copia se llamaba «Equipo (copia)» y salía como un equipo
  // distinto. Ahora es otra variante del mismo: se cambia la etiqueta,
  // no el nombre del club.
  copia.variante=(String(c.variante||'').trim() || c.sistema || 'Variante')+' (copia)';
  CGS.splice(CGS.indexOf(c)+1,0,copia); cgAct=copia.id;
  cgGuardar(); cgSync(); render(); shT('Variante duplicada');
};
window.cgDel = () => {
  const c=cg(); if(!c) return;
  if(CGS.length<=1){ shT('Tiene que quedar al menos un campograma','err'); return; }
  const n=Object.keys(c.asign).length;
  const g=cgGrupoDe(c), varias=!!g && g.items.length>1;
  const qué = varias
    ? 'la variante «'+(cgEtiq(c)||c.sistema)+'» de '+c.nombre
    : 'el campograma «'+c.nombre+'»';
  if(!confirm('¿Eliminar '+qué+(n?' con sus '+n+' jugadores colocados':'')+'?'+
      (varias?'\n\nLas otras '+(g.items.length-1)+' variantes de '+c.nombre+' se quedan como están.':'')+
      '\n\nLas fichas de los jugadores NO se borran: siguen en la base de datos.')) return;
  CGS=CGS.filter(x=>x.id!==c.id);
  // Si al equipo le quedan variantes, quedarse en el equipo; si no, a la primera.
  const quedan=(g?g.items:[]).filter(x=>x.id!==c.id && CGS.includes(x));
  cgAct=(quedan[0]||CGS[0]).id;
  selPos=null; posExpanded={}; cgGuardar(); cgSync(); render();
  shT(varias?'Variante eliminada':'Campograma eliminado');
};
window.tPos = k => {
  // Al salir de un puesto se olvida lo que tuviera: lo escrito en el
  // buscador y si estaba en "Todos". Da igual que se cierre o que se
  // salte a otro puesto; al volver siempre se empieza limpio.
  if(selPos){ delete posFiltro[selPos]; delete posTodos[selPos]; delete posExpanded[selPos]; }
  selPos = (selPos===k) ? null : k;
  editCid=null; render();
};
window.tExp = k => { posExpanded={...posExpanded,[k]:!posExpanded[k]}; render(); };
// `desde` es el puesto del que sale. Si no se dice (viene de la lista de
// candidatos de otro puesto), se queda SOLO en el nuevo.
window.moverPos = async (id, nuevaPos, desde) => {
  if(!id) { movJid=null; render(); return; }
  const c=cg();
  if(c){
    const ya=posDe(c,id);
    if(ya.includes(nuevaPos) && desde){
      // Ya está en el destino: entonces esto es "quitarlo de aquí".
      ponPos(c, id, ya.filter(x=>x!==desde));
      movJid=null; cgGuardar(); cgSync(); render();
      shT('Quitado de '+desde);
      return;
    }
    ponPos(c, id, desde ? ya.map(x=>x===desde?nuevaPos:x) : [nuevaPos]);
    cgGuardar(); cgSync();
  }
  movJid = null;
  render();
  shT('Movido a ' + nuevaPos);
};
// Sumar un puesto a alguien que ya está en el campo, desde la lista de
// candidatos de otro puesto.
window.tambienPos = (id, pos) => { movJid=null; addPlant(id, pos); };
window.tEC  = id => { editCid=editCid===id?null:id; render(); };
window.tMov = id => { movJid=movJid===id?null:id; render(); };
window.sEC  = (id,est) => updJug(id,{est});

// Cambiar posición en campograma/plantilla (toggle)
window.tPosJug = (id, p) => {
  const j = [...jug,...plant].find(x=>x.id===id); if(!j) return;
  const ps = jugPos(j);
  const nuevas = ps.includes(p) ? ps.filter(x=>x!==p) : [...ps,p];
  const posStr = nuevas.length ? nuevas.join(',') : p;
  updJug(id, {pos: posStr});
};

// Cambiar posición en base de datos
window.tPosJugBD = (id, p) => {
  const j = jug.find(x=>x.id===id); if(!j) return;
  const ps = jugPos(j);
  const nuevas = ps.includes(p) ? ps.filter(x=>x!==p) : [...ps,p];
  const posStr = nuevas.length ? nuevas.join(',') : p;
  updJug(id, {pos: posStr}); editJid=id;
};

// Toggle posición en registro (posArr)
window.tfiPos = p => {
  // Si posArr es null (reset tras último registro), empezar desde cero — NO heredar pos anterior
  if(!fd.posArr) fd.posArr=[];
  const idx=fd.posArr.indexOf(p);
  if(idx>=0) fd.posArr=fd.posArr.filter(x=>x!==p);
  else fd.posArr=[...fd.posArr,p];
  fd.pos=fd.posArr.length>0 ? fd.posArr.join(',') : 'P1';
  render();
};

window.tIC = (id,ico) => {
  const j=[...jug,...plant].find(x=>x.id===id); if(!j) return;
  const c=j.ico||[]; updJug(id,{ico:c.includes(ico)?c.filter(x=>x!==ico):[...c,ico]});
};
window.sEJ = id => { editJid=id; render(); };
window.sEB = (id,est) => { updJug(id,{est}); editJid=id; };
window.tIB = (id,ico) => {
  const j=jug.find(x=>x.id===id); if(!j) return;
  const c=j.ico||[]; updJug(id,{ico:c.includes(ico)?c.filter(x=>x!==ico):[...c,ico]}); editJid=id;
};
window.svEB = id => {
  const g = s => document.getElementById(`${s}-${id}`)?.value||"";
  const datos={n:g('en').toUpperCase(),eq:g('ee'),cat:g('ec'),s:g('es'),perfil:g('ep'),
               repre:g('er'),tel:g('et'),tm:g('etm'),bs:g('ebs'),obs:g('eob'),notas:g('eob')};
  if(!datos.s) delete datos.s;   // por si una ficha vieja no trae sección
  // Cerrar ANTES de guardar. updJug repinta la pantalla, así que si se
  // cerraba después la ficha se quedaba abierta tal cual y parecía que
  // seguías editando sin que nada se hubiera guardado.
  editJid=null;
  updJug(id, datos);
  shT('✓ '+(datos.n||'Jugador')+' guardado');
};
window.sf = (k,v) => {
  flt={...flt,[k]:v};
  if(k==='txt' || k==='eq'){
    // Al escribir se repinta SOLO la lista, nunca la pantalla entera: así
    // el cursor no se sale de la caja. Un respiro de 120ms para no rehacer
    // 300 tarjetas con cada tecla.
    if(searchTmr) clearTimeout(searchTmr);
    searchTmr = setTimeout(bdPintaLista, 120);
  } else {
    render();   // los desplegables sí pueden repintar: no se escribe en ellos
  }
};
window.cf  = () => { flt={txt:"",sec:"",est:"",eq:""}; render(); };
// Abrir la ficha de un jugador en la Base de datos, filtrando por su
// nombre para que se vea solo él y no haya que buscarlo entre 300.
window.verFicha = id => {
  const j=jug.find(x=>String(x.id)===String(id));
  if(!j){ shT('Ese jugador ya no está','err'); return; }
  view='bd'; flt={txt:j.n||"", sec:"", est:"", eq:""}; editJid=j.id; ultimoAlta=null;
  render();
  setTimeout(()=>{
    const el=document.getElementById('en-'+j.id);
    if(el && el.scrollIntoView) el.scrollIntoView({block:'center'});
  },60);
};
// Un jugador de la plantilla del equipo que todavía no está en la base.
// Se crea con el equipo del campograma y entra directo al puesto.
window.cgNuevoJug = (pos) => {
  const c=cg(); if(!c) return;
  // Se limpian los espacios de más: escribiendo deprisa en el móvil salen
  // dobles y luego el nombre no casa con el de la base de datos.
  // Si venías de buscar y no estaba, el nombre buscado ya viene puesto.
  const sugerido=(posFiltro[pos]||'').replace(/\s+/g,' ').trim();
  const n=(prompt('Nombre del jugador (equipo: '+c.nombre+'):', sugerido)||'').replace(/\s+/g,' ').trim();
  if(!n) return;
  const maxId = jug.length ? Math.max(...jug.map(j=>Number(j.id)||0)) : 300;
  const nuevo = {id:maxId+1, n:n.toUpperCase(), eq:c.nombre, cat:c.cat||'', pos:pos,
                 s:secDePos(pos), est:'EN PLANTILLA', ico:[], obs:'', tel:'', tm:'', bs:'',
                 repre:null, contacto:null, perfil:null, notas:null, pos_campo:'',
                 _deCampograma:c.id, updated_at:new Date().toISOString()};
  jug=[...jug,nuevo];
  try{ localStorage.setItem('oi_jugadores_v1', JSON.stringify(jug)); }catch(e){}
  c.asign[nuevo.id]=pos; delete posFiltro[pos];
  cgGuardar(); cgSync(); render();
  shT(nuevo.n+' → '+pos);
};
window.addP = (id, pos) => addPlant(id, pos);
window.remP = remPlant;
window.delJug = delJug;
window.addJug = addJug;
window.sfe = e => { fd={...fd,est:e}; render(); };
window.tfi = ico => { const c=fd.ico||[]; fd={...fd,ico:c.includes(ico)?c.filter(x=>x!==ico):[...c,ico]}; render(); };
window.sfd = (k,v) => { fd={...fd,[k]:v}; };
// El club aparte: además de guardarlo, enseña su escudo al lado. Se
// repinta SOLO el escudo; si se repintara la pantalla, el cursor se
// saldría de la caja a media palabra.
window.sfdEq = v => {
  fd={...fd, eq:v};
  const e=document.getElementById('re-escudo');
  if(e) e.innerHTML=escudoHTML(escudoDeClub(v),24);
};

// ── PWA ───────────────────────────────────────────────────────────
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});

// ── ARRANCAR ──────────────────────────────────────────────────────
render();
loadData();
