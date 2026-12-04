(function(){
const C=window.CONFIG,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AH={apikey:C.SUPABASE_KEY,Authorization:'Bearer '+C.SUPABASE_KEY};
const _c={};
window.cargar=u=>_c[u]||(_c[u]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)}));
const uuid=()=>([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
async function rpc(n,b){const r=await fetch(C.SUPABASE_URL+'/rest/v1/rpc/'+n,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},AH),body:JSON.stringify(b)});if(!r.ok)throw new Error(await r.text());return r.json()}
async function subir(blob){const p=uuid()+'.jpg';const r=await fetch(C.SUPABASE_URL+'/storage/v1/object/evidencias/'+p,{method:'POST',headers:Object.assign({'Content-Type':'image/jpeg'},AH),body:blob});if(!r.ok)throw new Error('subida');return p}
const comprimir=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.7)};i.onerror=no;i.src=URL.createObjectURL(f)});

// ---------- PDF (también lo usa admin.html) ----------
window.crearPDF=async function(d){
  await cargar('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  const p=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'letter'}),W=279.4,H=215.9;
  p.setDrawColor(11,85,99);p.setLineWidth(2);p.rect(8,8,W-16,H-16);
  p.setDrawColor(245,179,53);p.setLineWidth(.6);p.rect(12,12,W-24,H-24);
  if(C.LOGO)try{p.addImage(C.LOGO,'PNG',20,20,28,28)}catch(e){}
  if(C.SELLO)try{p.addImage(C.SELLO,'PNG',W-56,H-66,34,34)}catch(e){}
  p.setTextColor(18,48,59);p.setFont('helvetica','bold');p.setFontSize(17);
  p.text('C.E.B.G. El Jiral  -  Escuela para Padres',W/2,34,{align:'center'});
  p.setFontSize(38);p.text('CERTIFICADO',W/2,60,{align:'center'});
  let f;try{f=new Date(d.completado_en).toLocaleString('es-PA',{dateStyle:'long',timeStyle:'short'})}catch(e){f=new Date(d.completado_en).toLocaleString()}
  p.setFont('helvetica','normal');p.setFontSize(16);
  const t='Se hace constar que '+d.nombre+' '+d.apellido+', acudiente del estudiante '+d.estudiante+' del grupo 9.º C, completó el curso en línea de Escuela para Padres, taller "Gracias por existir: La gratitud como hábito familiar", de la Dirección Nacional de Educación Comunitaria y Padres de Familia (MEDUCA), el '+f+'.';
  p.text(p.splitTextToSize(t,W-70),W/2,88,{align:'center',lineHeightFactor:1.6});
  p.line(W/2-50,163,W/2+50,163);p.setFont('helvetica','bold');p.setFontSize(14);
  p.text('Prof. Samuel Ortega',W/2,171,{align:'center'});p.setFont('helvetica','normal');
  p.text('Consejero de 9.º C',W/2,178,{align:'center'});
  p.setFontSize(12);p.text('Código: '+d.codigo,22,H-20);
  return p.output('blob');
};

if(!$('#app'))return;

// ---------- Contenido del taller ----------
const R=[
['Mensaje del Ministro',`<p>"Queridas familias panameñas, este diciembre les invito a compartir en casa el taller Gracias por existir. Dediquen un momento a decirles a sus hijas e hijos qué admiran de ellos y a agradecerse entre todos por esos pequeños gestos que hacen más bonita la vida en familia. Gracias por el cariño con que los acompañan cada día."</p><p><b>Su Excelencia Ventura Vega Osorio</b><br>Ministro de Educación</p>`],
['Objetivo',`<p>Fomentar la gratitud como valor y hábito familiar para fortalecer los vínculos afectivos, la autoestima de los hijos y la convivencia en el hogar. La actividad invita a reconocer lo que cada persona aporta y a valorar las experiencias que comparten en familia.</p>`],
['Reflexión inicial (para leer en voz alta)',`<p>Diciembre nos invita a compartir. El tiempo, los cuidados y el apoyo de quienes tenemos cerca son regalos que podemos reconocer con palabras y gestos. Cuando expresamos cuánto significan para nosotros, crecen el cariño, la confianza y la cercanía en el hogar. Hoy tendremos la oportunidad de decirnos algo sencillo y valioso: Gracias por existir.</p>`],
['Actividad 1: La palabra mágica (15 min)',`<p><b>Gracias escondidas.</b> Tengan a mano pequeñas tiras de papel y lápices o marcadores.</p><ol><li>Busquen un lugar cómodo. Pregunten a sus hijos: ¿Cuál es la palabra mágica que puede hacer sonreír a una persona? Escuchen sus ideas y lleguen juntos a la palabra gracias.</li><li>Expliquen que agradecer es reconocer algo bueno que recibimos y expresárselo a quien lo hizo posible. Recuerden un gesto de esta semana por el que hoy quieran dar las gracias.</li><li>Por turnos, miren a la persona, si les resulta cómodo, y agradézcanle un gesto concreto, como preparar la comida, ayudar con una tarea, escuchar o acompañar. También pueden escribirlo o dibujarlo.</li></ol>`],
['Preguntas para conversar (10 min)',`<ul><li>¿Cómo te sentiste al dar y al recibir las gracias?</li><li>¿Qué nos ayudaría a recordar dar las gracias a las personas que tenemos cerca?</li><li>¿Qué gesto de alguien de tu familia valoras y te gustaría reconocer hoy?</li></ul><p>Den tiempo para responder, escuchen con atención e inviten a participar a quienes lo deseen.</p><h2>Cierre de la actividad</h2><p>Agradecer nos ayuda a valorar a las personas y los pequeños gestos que hacen más bonita nuestra vida familiar. Cualquier día es bueno para dar las gracias. Cuando expresamos lo que valoramos, ayudamos a que cada integrante se sienta visto, querido y apreciado.</p>`],
['Actividad 2: Gracias por existir (15 min)',`<p><b>Propósito:</b> expresar gratitud con cariño, reconocer las cualidades y los aportes de cada persona, fortalecer la autoestima y afianzar los vínculos afectivos.</p><p><b>Materiales:</b> hojas blancas o de colores, papelitos, lápices o marcadores y cinta adhesiva.</p><ol><li>Entregue una hoja a cada integrante para que escriba su nombre y se la pase a otra persona de la familia.</li><li>Quien recibe la hoja escribe una cualidad que valora y un gesto concreto que agradece. Puede empezar con "Gracias por…". Pasen las hojas de mano en mano hasta que cada una regrese a su dueño. Si son pocos, pueden intercambiarlas por turnos.</li><li>Cada persona puede leer sus mensajes en silencio y, si lo desea, contar cuál le hizo sentirse más valorada. Para cerrar, el padre, la madre o el acudiente llama a cada hijo o hija por su nombre y le dice: "Gracias por existir. Me alegra compartir mi vida contigo." Luego menciona una cualidad que aprecia o un momento que disfruta a su lado.</li></ol><p>Cada quien participa a su manera: los niños más pequeños pueden dibujar o dictar sus mensajes a un adulto. Los adolescentes que se sientan más cómodos escribiendo pueden compartir sus palabras por escrito.</p>`],
['Reflexión (10 min)',`<ul><li>¿Cómo nos sentimos al escuchar o leer lo que nuestra familia valora de nosotros?</li><li>¿Qué podemos hacer para expresar agradecimiento con más frecuencia en casa?</li><li>¿A quién fuera de nuestra familia podríamos agradecer por su apoyo durante este año?</li></ul><p>Para empezar a escribir: "Algo que valoro de ti es…" "Gracias por…"</p>`]
];
const G=`<ol><li>Coloquen un frasco o una caja en un lugar visible de la casa.</li><li>Cada noche, cada integrante escribe o dibuja en un papelito algo que agradece de ese día y lo guarda en el frasco.</li><li>Acuerden cuándo abrirán el frasco para leer juntos los mensajes. Puede ser en Nochebuena o el 31 de diciembre.</li></ol><p><b>La gratitud nos ayuda a mirar con aprecio lo que vivimos en familia. Sentirse valorados les da confianza a nuestros hijos, y aprender a agradecer les ayuda a ser generosos. Este diciembre, encuentren cada día una ocasión para decirse: Gracias por existir. ¡Feliz Navidad y próspero Año Nuevo!</b></p><p>Si desean, publiquen una foto en Instagram con #escuelaparapadres y #graciasporexistir.</p>`;

// ---------- Utilidades de pantalla ----------
const S={};let T;
const RX=/^(PE|E|N|[0-9]{1,2}(AV|PI)?)-[0-9]{1,4}-[0-9]{1,6}$/;
const normCed=v=>v.toUpperCase().replace(/[\s–—_]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
$('#ayuda').href='https://wa.me/'+C.WHATSAPP_AYUDA+'?text='+encodeURIComponent('Hola, necesito ayuda con el taller Gracias por existir');
function pantalla(n,h){clearTimeout(T);if(window.speechSynthesis)speechSynthesis.cancel();
  $('#progtxt').textContent='Paso '+n+' de 6';$('#progfill').style.width=(n/6*100)+'%';
  $('#app').innerHTML=h;window.scrollTo(0,0);const e=$('#app h1');if(e){e.tabIndex=-1;e.focus()}}
const MSG='No pudimos conectar. Revise su internet e intente de nuevo.';
function falla(m){const e=$('#msg');if(e)e.textContent=m||MSG}
async function avanzar(n,sig){try{await rpc('avanzar_paso',{p_cedula:S.ced,p_paso:n});sig()}catch(e){falla()}}

// ---------- 1. Bienvenida ----------
const LIMITE=Date.parse('2026-12-04T11:50:00-05:00');
let cerradoServidor=false;
const cerrado=()=>cerradoServidor||Date.now()>=LIMITE;
function cierre(){
 pantalla(1,`<div class="hero">🔒</div><h1 class="c">Inscripciones cerradas</h1><div class="card"><p>El plazo para iniciar el taller Escuela para Padres finalizó el viernes 4 de diciembre de 2026 a las 11:50 a. m. (hora de Panamá).</p><p>Gracias por su comprensión. Si ya se registró, puede continuar o consultar su certificado.</p></div><button class="btn" id="b2">Ya empecé. Quiero continuar</button>`);
 $('#b2').onclick=reanudar;
}
function bienvenida(){
 if(cerrado())return cierre();
  pantalla(1,`<div class="hero" aria-hidden="true">🫙</div><h1 class="c">Gracias por existir – La gratitud como hábito familiar</h1>
  <div class="card palabras"><h2>Palabras del consejero</h2><p>Estimadas familias: los hijos aprenden más de lo que ven en casa que de lo que escuchan. Por eso los invito a dar el ejemplo.</p><p>Les pido que se tomen el tiempo de hacer este taller con calma y de forma real, no solo para cumplir ni para llenar un requisito. Siéntense con sus hijos, conversen, agradézcanse de verdad y vivan la actividad juntos.</p><p><b>Eso es educar:</b> estar presentes y enseñar con el ejemplo. Muchas gracias por su compromiso.</p><p class="ayuda-txt" id="pal-hint" hidden><b>👆 Toque cualquier parte vacía de la pantalla para escuchar este mensaje.</b></p><button class="btn sec" id="pal-oir" type="button">🔊 Escuchar</button></div>
  <div class="card"><p>Taller para familias de 9.º C. Es muy sencillo:</p><ol><li>Escriba sus datos.</li><li>Lea el taller.</li><li>Haga la actividad en familia.</li><li>Reciba su certificado.</li></ol><p>Tome unos 15 minutos. Puede hacerlo del 2 al 4 de diciembre.</p></div>
  <button class="btn" id="b1">Comenzar</button><button class="btn sec" id="b2">Ya empecé. Quiero continuar</button>`);
  $('#b1').onclick=registro;$('#b2').onclick=reanudar;
  // Palabras del consejero: se leen en voz alta de una vez
  const po=$('#pal-oir'),ok=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
  if(!ok){po.hidden=true;return}
  const T1='🔊 Escuchar',T2='⏹ Detener';let empezo=false,armado=false;
  const hablar=()=>{if(!$('#pal-oir'))return;speechSynthesis.cancel();empezo=false;
    const u=new SpeechSynthesisUtterance(Array.from(document.querySelectorAll('.palabras h2,.palabras p')).map(x=>x.innerText).join('. '));u.lang='es-PA';
    const vs=speechSynthesis.getVoices(),vz=vs.filter(v=>/^es-PA/i.test(v.lang))[0]||vs.filter(v=>/^es/i.test(v.lang))[0];
    if(vz)u.voice=vz;else u.lang='es-ES';
    u.onstart=()=>{empezo=true;po.textContent=T2;$('#pal-hint').hidden=true};u.onend=u.onerror=()=>{po.textContent=T1};
    po.textContent=T2;speechSynthesis.speak(u);
    setTimeout(()=>{if(!empezo&&!speechSynthesis.speaking){speechSynthesis.cancel();po.textContent=T1;armar()}},1200)};
  // Si el navegador bloquea el audio automático, arranca con el primer toque en la pantalla
  const armar=()=>{$('#pal-hint').hidden=false;if(armado)return;armado=true;
    const ev=['pointerdown','touchend','keydown','click'];
    const go=e=>{if(!$('#pal-oir')){ev.forEach(n=>document.removeEventListener(n,go,true));return}
      if(e.target&&e.target.closest&&e.target.closest('button,a,input'))return;
      ev.forEach(n=>document.removeEventListener(n,go,true));hablar()};
    ev.forEach(n=>document.addEventListener(n,go,true))};
  po.onclick=()=>{if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();po.textContent=T1}else hablar()};
  const ini=()=>{try{hablar()}catch(e){armar()}};
  if(speechSynthesis.getVoices().length)ini();else{let h=false;const g=()=>{if(h)return;h=true;ini()};speechSynthesis.onvoiceschanged=g;setTimeout(g,400)}
}
function reanudar(){
  pantalla(1,`<h1>Continuar donde me quedé</h1><div class="card"><label for="rc">Escriba su cédula</label><p class="ayuda-txt">Ejemplo: 8-123-456</p><input id="rc" type="text" autocomplete="off" value="${esc(localStorage.getItem('gpe_ced')||'')}"><p class="err" id="e-rc"></p></div><div class="msg" id="msg"></div><button class="btn" id="go">Continuar</button><button class="btn sec" id="at">Volver</button>`);
  $('#at').onclick=bienvenida;
  $('#go').onclick=async()=>{const c=normCed($('#rc').value);$('#e-rc').textContent='';
    if(!RX.test(c)){$('#e-rc').textContent='Revise su cédula. Ejemplo: 8-123-456';return}
    $('#go').disabled=true;try{if(!await entrar(c)){$('#e-rc').textContent='No encontramos esa cédula. Toque Volver y luego Comenzar.';$('#go').disabled=false}}catch(e){falla();$('#go').disabled=false}}
}
async function entrar(c){
  const r=await rpc('consultar_progreso',{p_cedula:c});if(!r||!r.existe)return false;
  S.ev=r.ev||{};Object.assign(S,{ced:c,nombre:r.nombre,apellido:r.apellido,estudiante:r.estudiante,codigo:r.codigo,completado_en:r.completado_en});
  localStorage.setItem('gpe_ced',c);
  if(r.completado_en)constancia();else if(r.paso>=5)compromiso();else if(r.paso===4)foto();else lectura(0);
  return true;
}

// ---------- 2. Registro ----------
function registro(corr){
  if(!corr&&cerrado())return cierre();
  let fced=null,sin=false;
  pantalla(2,`<h1>${corr?'Corregir mis datos':'Sus datos'}</h1>${corr?'<div class="card"><p>Escriba sus datos de nuevo. Use la misma cédula. Si no toma una foto nueva, se conserva la anterior.</p></div>':''}<form id="f" novalidate>
  <label for="nom">Nombre</label><input id="nom" type="text" autocomplete="given-name"><p class="err" id="e-nom"></p>
  <label for="ape">Apellido</label><input id="ape" type="text" autocomplete="family-name"><p class="err" id="e-ape"></p>
  <label for="wa">Número de WhatsApp</label><p class="ayuda-txt">Lo usaremos solo para contactarle si hace falta.</p><input id="wa" type="tel" inputmode="numeric" placeholder="6123 4567"><p class="err" id="e-wa"></p>
  <label for="ced">Su cédula</label><p class="ayuda-txt">Ejemplo: 8-123-456. También puede ser E-8-123, PE-1-123 o N-12-123.</p><input id="ced" type="text" autocomplete="off"><p class="err" id="e-ced"></p>
  <label for="fc">Foto de su cédula</label><p class="ayuda-txt">Ponga la cédula sobre una mesa, con buena luz. Que se vea completa y sin reflejos.</p>
  <svg class="guia" viewBox="0 0 320 190" role="img" aria-label="Ejemplo: la cédula centrada dentro del marco"><rect width="320" height="190" rx="12" fill="#12303B"/><rect x="40" y="35" width="240" height="120" rx="10" fill="none" stroke="#F5B335" stroke-width="5" stroke-dasharray="14 8"/><rect x="58" y="55" width="50" height="62" rx="4" fill="#fff"/><rect x="124" y="58" width="130" height="10" rx="3" fill="#fff"/><rect x="124" y="80" width="100" height="10" rx="3" fill="#fff"/><rect x="124" y="102" width="115" height="10" rx="3" fill="#fff"/><text x="160" y="178" fill="#fff" font-size="15" text-anchor="middle">Centre la cédula en el marco</text></svg>
  <div id="vista"></div><input class="vh" id="fc" type="file" accept="image/*" capture="environment"><label class="btn sec" for="fc" id="lfc">📷 Tomar foto de la cédula</label><p class="err" id="e-fc"></p>
  <label for="est">Nombre del estudiante o acudido</label><input id="est" type="text" autocomplete="off"><p class="err" id="e-est"></p>
  <div id="bc"><label for="ce">Cédula del estudiante</label><input id="ce" type="text" autocomplete="off"><p class="err" id="e-ce"></p><button type="button" class="btn sec" id="t1">El estudiante no tiene cédula</button></div>
  <div id="bf" hidden><label for="fn">Fecha de nacimiento del estudiante</label><input id="fn" type="date"><p class="err" id="e-fn"></p><button type="button" class="btn sec" id="t2">Mejor escribir la cédula</button></div>
  <label for="gr">Grupo</label><input id="gr" type="text" value="9.º C" readonly>
  <p class="ayuda-txt" style="margin-top:22px">Al continuar, usted autoriza el uso de estos datos (incluida su cédula y su número de WhatsApp) únicamente para comprobar que realizó el taller. Solo el docente podrá verlos.</p><div class="msg" id="msg"></div><button class="btn" type="submit" id="env">Continuar</button><button type="button" class="btn sec" id="vol">← Volver</button></form>`);
  $('#vol').onclick=()=>corr?lectura(0):bienvenida();
  $('#fc').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('#e-fc').textContent='';
    try{fced=await comprimir(f);$('#vista').innerHTML='<img class="vista" alt="Foto de su cédula" src="'+URL.createObjectURL(fced)+'">';$('#lfc').textContent='🔄 Repetir foto'}catch(x){$('#e-fc').textContent='No pudimos leer la foto. Intente de nuevo.'}};
  const tog=v=>{sin=v;$('#bc').hidden=v;$('#bf').hidden=!v};
  $('#t1').onclick=()=>tog(true);$('#t2').onclick=()=>tog(false);
  $('#f').onsubmit=async e=>{e.preventDefault();
    if(!corr&&cerrado())return cierre();
    document.querySelectorAll('.err').forEach(x=>x.textContent='');document.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
    const err={},v=id=>$('#'+id).value.trim();
    if(v('nom').length<2)err.nom='Escriba su nombre.';
    if(v('ape').length<2)err.ape='Escriba su apellido.';
    let w=v('wa').replace(/\D/g,'');if(w.length===11&&w.indexOf('507')===0)w=w.slice(3);
    if(w.length!==8)err.wa='El número debe tener 8 dígitos. Ejemplo: 6123 4567';
    const c=normCed(v('ced'));if(!RX.test(c))err.ced='Revise su cédula. Ejemplo: 8-123-456';
    if(!fced&&!corr)err.fc='Falta la foto de su cédula. Toque el botón para tomarla.';
    if(v('est').length<3)err.est='Escriba el nombre del estudiante.';
    let ce=null,alt=null;
    if(sin){alt=v('fn');if(!alt)err.fn='Escriba la fecha de nacimiento.'}
    else{ce=normCed(v('ce'));if(!RX.test(ce))err.ce='Revise la cédula del estudiante, o toque "El estudiante no tiene cédula".'}
    const ks=Object.keys(err);
    if(ks.length){ks.forEach(k=>{$('#e-'+k).textContent=err[k];const i=$('#'+k);if(i)i.setAttribute('aria-invalid','true')});const p=$('#e-'+ks[0]);p.scrollIntoView({block:'center'});return}
    const b=$('#env');b.disabled=true;b.textContent='Guardando…';
    try{const path=fced?await subir(fced):null;
      await rpc('guardar_registro',{p_nombre:v('nom'),p_apellido:v('ape'),p_whatsapp:'+507'+w,p_cedula:c,p_foto:path,p_est:v('est'),p_est_ced:ce,p_sin:sin,p_alt:alt,p_consent:true});
      if(!await entrar(c))throw 0}
    catch(x){if(String(x).includes('inscripciones_cerradas')){cerradoServidor=true;return cierre()}b.disabled=false;b.textContent='Continuar';falla('No pudimos guardar sus datos. Revise su internet e intente de nuevo. Si sigue igual, toque Ayuda.')}};
}

// ---------- 3. Lectura ----------
const L=[0,1,2,3,4,'e1',5,6,'e2'];
function lectura(k){
  const i=L[k];if(typeof i==='string')return evid(k,i);
  const x=R[i];
  pantalla(3,`<p class="sub">Lectura ${i+1} de ${R.length}</p><h1>${x[0]}</h1><div class="card" id="txt">${x[1]}</div><div id="fl"></div>
  <button class="btn sec" id="oir">🔊 Escuchar</button><div class="msg" id="msg"></div><button class="btn" id="sig" disabled></button><button class="btn sec" id="vol">← ${k?'Volver':'Corregir mis datos'}</button>`);
  $('#vol').onclick=()=>k?lectura(k-1):registro(true);
  const b=$('#sig'),d={t:false,s:!window.IntersectionObserver};let s=25;
  const ver=()=>{if(d.t&&d.s){b.disabled=false;b.textContent='Continuar'}else if(d.t)b.textContent='Lea hasta el final para continuar'};
  (function tick(){if(s>0){b.textContent='Continuar (espere '+s+' s)';s--;T=setTimeout(tick,1000)}else{d.t=true;ver()}})();
  if(!d.s){const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){d.s=true;io.disconnect();ver()}});io.observe($('#fl'))}
  const o=$('#oir'),ok=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
  if(!ok)o.hidden=true;
  const txt='🔊 Escuchar',det='⏹ Detener';
  let vivo=true,empezo=false;
  const oir=()=>{speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(x[0]+'. '+$('#txt').innerText);u.lang='es-PA';
    const vs=speechSynthesis.getVoices(),vz=vs.filter(v=>/^es-PA/i.test(v.lang))[0]||vs.filter(v=>/^es/i.test(v.lang))[0];
    if(vz)u.voice=vz;else u.lang='es-ES';
    u.onstart=()=>{empezo=true;if(vivo)o.textContent=det};
    u.onend=()=>{if(vivo)o.textContent=txt};
    u.onerror=()=>{if(vivo)o.textContent=txt};
    o.textContent=det;speechSynthesis.speak(u);
    // si el navegador bloqueó el audio automático, el botón vuelve a "Escuchar"
    setTimeout(()=>{if(vivo&&!empezo&&!speechSynthesis.speaking){speechSynthesis.cancel();o.textContent=txt}},1500)};
  o.onclick=()=>{if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();o.textContent=txt}else{empezo=false;oir()}};
  if(ok){
    // arranca solo; si las voces aún no cargaron, espera un instante y reintenta una vez
    const arrancar=()=>{try{oir()}catch(e){o.textContent=txt}};
    if(speechSynthesis.getVoices().length)arrancar();
    else{let hecho=false;const go=()=>{if(hecho)return;hecho=true;arrancar()};speechSynthesis.onvoiceschanged=go;setTimeout(go,400)}
    window.addEventListener('pagehide',()=>speechSynthesis.cancel(),{once:true});
  }
  b.onclick=()=>{b.disabled=true;if(k<L.length-1)lectura(k+1);else avanzar(4,foto)};
}

// ---------- 4. Foto en familia ----------
function foto(){
  let f=null;
  pantalla(4,`<h1>Foto en familia</h1><div class="card"><p><b>Este paso es obligatorio.</b> Tómense una foto <b>donde salga el cuerpo completo</b> de los padres y de los hijos, de pies a cabeza, <b>trabajando juntos en la actividad</b>.</p><ul><li>✔ Se ven completos, desde la cabeza hasta los pies.</li><li>✔ Se nota que están haciendo la actividad en familia.</li><li>✖ No sirve una foto a medio cuerpo, solo del rostro o sin los hijos.</li></ul><p>Pida a otra persona que tome la foto, o apoye el teléfono a cierta distancia. <b>El profesor revisará la foto.</b> Si no cumple, se le pedirá que la repita.</p><div id="vista"></div></div>
  <input class="vh" id="ff" type="file" accept="image/*" capture="environment"><label class="btn" for="ff" id="lff">📷 Tomar foto en familia</label>
  <div class="msg" id="msg"></div><button class="btn verde" id="ok" hidden>Continuar con esta foto</button><button class="btn sec" id="vol">← Volver</button>`);
  $('#vol').onclick=()=>lectura(L.length-1);
  $('#ff').onchange=async e=>{const x=e.target.files[0];if(!x)return;
    try{f=await comprimir(x);$('#vista').innerHTML='<img class="vista" alt="Foto en familia" src="'+URL.createObjectURL(f)+'">';$('#lff').textContent='🔄 Repetir foto';$('#ok').hidden=false}catch(z){falla('No pudimos leer la foto. Intente de nuevo.')}};
  $('#ok').onclick=async()=>{$('#ok').disabled=true;$('#ok').textContent='Guardando…';
    try{const p=await subir(f);await rpc('guardar_foto_familia',{p_cedula:S.ced,p_path:p});avanzar(5,compromiso)}
    catch(z){falla('No pudimos subir la foto. Revise su internet e intente otra vez.');$('#ok').disabled=false;$('#ok').textContent='Continuar con esta foto'}};
}

// ---------- Evidencias por actividad (foto + texto, obligatorias) ----------
const camHTML=(id,t)=>`<div id="v${id}"></div><input class="vh" id="${id}" type="file" accept="image/*" capture="environment"><label class="btn" for="${id}" id="l${id}">📷 ${t}</label>`;
function camBind(id,cb){$('#'+id).onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const b=await comprimir(f);$('#v'+id).innerHTML='<img class="vista" alt="Foto tomada" src="'+URL.createObjectURL(b)+'">';$('#l'+id).textContent='🔄 Repetir foto';cb(b)}catch(x){falla('No pudimos leer la foto. Intente de nuevo.')}}}
const EV={e1:['Evidencia: La palabra mágica','Tomen una foto de la familia haciendo la Actividad 1, o de los papelitos con las gracias.','act1','Escriba una frase de gracias que dijo su familia'],
  e2:['Evidencia: Gracias por existir','Tomen una foto de la familia haciendo la Actividad 2, o de las hojas con los mensajes.','act2','Escriba una de las frases "Gracias por…" que escribieron']};
function validar(f,ya){const tx=$('#tx').value.trim();$('#e-cf').textContent='';$('#e-tx').textContent='';let bad=0;
  if(!f&&!ya){$('#e-cf').textContent='Falta la foto. Toque el botón para tomarla.';bad=1}
  if(tx.length<10){$('#e-tx').textContent='Escriba una frase corta (mínimo 10 letras).';bad=1}
  if(bad){$('#e-cf').scrollIntoView({block:'center'});return null}return tx}
const evCampos=(t,ya)=>`${ya?'<p><b>✓ Ya guardó esta evidencia.</b> Puede continuar o cambiarla.</p>':''}${camHTML('cf','Tomar foto')}<p class="err" id="e-cf"></p><label for="tx">${t}</label><textarea id="tx" rows="4" maxlength="300"></textarea><p class="err" id="e-tx"></p>`;
function evid(k,t){
  const x=EV[t],ya=!!(S.ev&&S.ev[x[2]]);let f=null;
  pantalla(3,`<p class="sub">Evidencia de la actividad</p><h1>${x[0]}</h1><div class="card"><p>${x[1]}</p>${evCampos(x[3],ya)}</div><div class="msg" id="msg"></div><button class="btn verde" id="ok">Guardar y continuar</button><button class="btn sec" id="vol">← Volver</button>`);
  const sig=()=>k<L.length-1?lectura(k+1):avanzar(4,foto);
  camBind('cf',b=>{f=b;$('#e-cf').textContent=''});
  $('#vol').onclick=()=>lectura(k-1);
  $('#ok').onclick=async()=>{if(ya&&!f&&!$('#tx').value.trim())return sig();
    const tx=validar(f,ya);if(tx===null)return;
    if(!f){return falla('Para cambiar la evidencia, tome la foto de nuevo.')}
    $('#ok').disabled=true;$('#ok').textContent='Guardando…';
    try{const p=await subir(f);await rpc('guardar_evidencia',{p_cedula:S.ced,p_tipo:x[2],p_path:p,p_texto:tx});(S.ev=S.ev||{})[x[2]]=true;sig()}
    catch(e){falla('No pudimos guardar la evidencia. Revise su internet e intente otra vez.');$('#ok').disabled=false;$('#ok').textContent='Guardar y continuar'}};
}

// ---------- 5. Compromiso ----------
function compromiso(){
  const ya=!!(S.ev&&S.ev.frasco);let f=null;
  pantalla(5,`<h1>Compromiso familiar para diciembre: El frasco de la gratitud</h1><div class="card">${G}</div><div class="card"><h2>Evidencia del frasco</h2><p>Tome una foto del frasco o la caja de la gratitud, o del lugar donde lo pondrán.</p>${evCampos('Escriba cuándo abrirán el frasco (por ejemplo, Nochebuena)',ya)}</div><div class="msg" id="msg"></div><button class="btn verde" id="fin">He terminado el taller</button><button class="btn sec" id="vol">← Volver</button>`);
  camBind('cf',b=>{f=b;$('#e-cf').textContent=''});
  $('#vol').onclick=foto;
  $('#fin').onclick=async()=>{const tx=validar(f,ya);if(tx===null)return;
    $('#fin').disabled=true;
    try{if(f){const p=await subir(f);await rpc('guardar_evidencia',{p_cedula:S.ced,p_tipo:'frasco',p_path:p,p_texto:tx});S.ev=S.ev||{};S.ev.frasco=true}
      else{falla('Para cambiar la evidencia, tome la foto de nuevo.');$('#fin').disabled=false;return}
      const r=await rpc('completar',{p_cedula:S.ced});Object.assign(S,{nombre:r.nombre,apellido:r.apellido,estudiante:r.estudiante,codigo:r.codigo,completado_en:r.completado_en});constancia()}
    catch(e){falla('No pudimos terminar. Revise su internet e intente de nuevo. Si faltó alguna evidencia, vuelva y complétela.');$('#fin').disabled=false}};
}

// ---------- 6. Constancia ----------
async function constancia(){
  pantalla(6,'<h1>Preparando su certificado…</h1><p>Un momento, por favor.</p>');
  try{
    const ap=await rpc('consultar_aprobacion',{p_cedula:S.ced});if(!ap||!ap.aprobado)return revision();
    const blob=await crearPDF(S),file=new File([blob],'Certificado-'+S.codigo+'.pdf',{type:'application/pdf'});
    const share=!!(navigator.canShare&&navigator.canShare({files:[file]}));
    pantalla(6,`<div class="hero" aria-hidden="true">🎉</div><h1 class="c">¡Felicidades, ${esc(S.nombre)}!</h1><div class="card"><p>Su certificado de que completó el curso en línea de Escuela para Padres está listo. Gracias por existir, gracias por estar. Su código es <b>${esc(S.codigo)}</b>.</p>${share?'':'<p><b>Descargue el PDF y envíelo desde WhatsApp con el clip de adjuntar.</b></p>'}</div>
    ${share?'<button class="btn verde" id="sh">📲 Compartir por WhatsApp</button>':''}<a class="btn sec" id="dl" download="${esc(file.name)}">⬇️ Descargar PDF</a>`);
    $('#dl').href=URL.createObjectURL(blob);
    if(share)$('#sh').onclick=()=>navigator.share({files:[file],title:'Mi certificado'}).catch(()=>{});
  }catch(e){pantalla(6,'<h1>No pudimos crear el PDF</h1><div class="card"><p>Revise su internet e intente de nuevo.</p></div><button class="btn" id="re">Intentar de nuevo</button>');$('#re').onclick=constancia}
}

// ---------- 6b. En revisión (la constancia sale cuando el profesor aprueba) ----------
function revision(){
  pantalla(6,`<div class="hero" aria-hidden="true">📋</div><h1 class="c">¡Taller terminado, ${esc(S.nombre)}!</h1><div class="card"><p>Usted terminó todas las actividades. <b>El profesor ahora las revisará.</b></p><p>Si todo está bien, le llegará un <b>certificado de que completó el curso en línea de Escuela para Padres</b>. Podrá descargarlo aquí cuando el profesor lo apruebe.</p><p>Su código es <b>${esc(S.codigo)}</b>.</p><p>Para ver si ya fue aprobado, abra esta página, toque <b>"Ya empecé. Quiero continuar"</b> y escriba su cédula.</p></div><div class="msg" id="msg"></div><button class="btn" id="rv">Ver si ya fue aprobado</button>`);
  $('#rv').onclick=async()=>{const b=$('#rv');b.disabled=true;b.textContent='Revisando…';
    try{const a=await rpc('consultar_aprobacion',{p_cedula:S.ced});
      if(a&&a.aprobado)constancia();else{falla('Todavía está en revisión. Vuelva a intentarlo más tarde.');b.disabled=false;b.textContent='Ver si ya fue aprobado'}}
    catch(e){falla();b.disabled=false;b.textContent='Ver si ya fue aprobado'}};
}
bienvenida();
async function verificarCierre(){
 try{cerradoServidor=await rpc('inscripciones_cerradas',{})===true}catch(e){}
 if(cerrado()&&!S.ced&&($('#b1')||$('#f')))cierre();
}
verificarCierre();setInterval(verificarCierre,15000);
setInterval(()=>{if(cerrado()&&!S.ced&&($('#b1')||$('#f')))cierre()},1000);
})();
