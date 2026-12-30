// Un mismo contenido alimenta la vista previa y el abstract ampliado.
const callsGrid = document.getElementById('calls-grid');
const abstractDialog = document.getElementById('abstract-dialog');
const calls = window.CILIS_CONVOCATORIAS || [];
let activeCallTrigger = null;
// Archivo de convocatorias: estado confirmado por la dirección de CILIS.
const closedResearch = new Set(['Inhibidores JAK en alopecia areata','Letrozol frente a citrato de clomifeno','Inositol y función gonadotrópica','CPAP y biomarcadores inflamatorios','Terapias de ARN y lipoproteína(a)']);
const isClosed = call => closedResearch.has(call.shortTitle);
const promotionStart = Date.parse('2026-12-30T00:00:00-05:00');
const promotionEnd = Date.parse('2026-12-31T00:00:00-05:00');
const isPromo = () => Date.now() >= promotionStart && Date.now() < promotionEnd;
const referencePrice = (i,n) => Math.round((150-50*(i/Math.max(1,n-1)))/5)*5;
const money = n => 'USD '+n.toFixed(2);
const amountFor = (i,n) => referencePrice(i,n)+(isPromo()?0:20);
const archiveStyle = document.createElement('style');
archiveStyle.textContent = '.call-archive-summary{margin:12px 0;padding:14px;background:#eef5f5;border-left:3px solid #12817b;border-radius:6px;color:#153b50}.call-archive-line{display:flex;justify-content:space-between;align-items:center;gap:9px;flex-wrap:wrap}.call-archive-status{font-size:.79rem;font-weight:700;color:#0f685e;background:#dcefe9;padding:4px 9px;border-radius:20px}.call-archive-money{display:block;font-size:1.22rem;font-weight:800;color:#0b3554;line-height:1.25;margin:5px 0}.call-archive-note{font-size:.83rem;color:#506c7b;line-height:1.45;margin:4px 0}.archive-cupos{margin:18px 0;border-top:3px solid #0b3554;padding:16px 0;color:#17374c}.archive-cupos h3{margin:0 0 10px;font-size:1.2rem;color:#0b3554}.archive-cupos p{margin:6px 0}.archive-places{display:grid;gap:12px;margin:14px 0}.archive-place{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;background:#fff;border:1px solid #cadfe1;border-left:5px solid #0e8178;border-radius:5px;padding:15px;font-size:.9rem;color:#496774;line-height:1.4}.archive-place strong{display:block;color:#0b3554;font-size:1.05rem}.archive-place small{display:block;font-size:.78rem}.archive-place .price-now{font-size:1.35rem;margin-top:4px;color:#0b3554}.archive-place .old-price{color:#697e85;font-size:.85rem}.archive-place .slot-info{color:#0f685e;font-weight:700}.archive-place .slot-action{justify-self:end;align-self:center}.slot-button{border:0;background:#0d7777;color:white;border-radius:4px;padding:10px 13px;font:inherit;font-weight:700;cursor:pointer;text-align:center;line-height:1.4}.slot-button:hover{background:#095c65}.slot-button:focus-visible{outline:3px solid #0d7777;outline-offset:3px}.slot-alert{color:#a42525;background:#fff2f0;border-left:4px solid #bd3030;padding:13px 12px;font-weight:800;font-size:.86rem;line-height:1.5;margin:10px 0 14px}.slot-promo{background:#e1f3ec;color:#0f6559;padding:8px 10px;font-weight:700;font-size:.83rem;border-radius:4px;margin:8px 0}.slot-form{border:1px solid #a9cccb;background:#f4fbfa;padding:16px;margin:16px 0;border-radius:6px}.slot-form h4{font-size:1.1rem;color:#0b3554;margin:0 0 8px}.slot-field{display:grid;gap:5px;font-size:.9rem;font-weight:700;margin:10px 0}.slot-field input{width:100%;padding:10px;border:1px solid #a8bec4;border-radius:5px;background:#fff;font:inherit;color:#17374c}.slot-consent{display:flex;gap:9px;align-items:start;font-size:.83rem;margin:12px 0;color:#405b69}.slot-consent input{margin-top:4px}.slot-whatsapp{display:block;margin:12px 0 0;background:#156c47;color:#fff!important;padding:12px;text-decoration:none;text-align:center;font-weight:800;border-radius:5px}.slot-whatsapp[hidden]{display:none}.slot-message{font-size:.88rem;color:#1c5f48;margin:10px 0}.call-card .closed-label{color:#0f685e;font-weight:700}@media(max-width:600px){.archive-place{grid-template-columns:1fr;gap:9px;padding:13px}.archive-place .slot-action{justify-self:stretch;width:100%}.slot-form{padding:12px}}';
document.head.append(archiveStyle);
function leadForm(call, i, section) {
  const old = section.querySelector('.slot-form'); if (old) old.remove();
  const price = amountFor(i,call.slotsTotal);
  const form = element('form','slot-form');
  form.append(element('h4','','Solicitud de información · Cupo '+String(i+1).padStart(2,'0')),element('p','call-archive-note', 'Proyecto de referencia: '+call.shortTitle+'. Precio de prototipo: '+money(price)+'. Esta investigación finalizó. El formulario solicita información sobre futuras convocatorias, no reserva un cupo ni garantiza autoría.'));
  const makeField = (title,type,name,auto) => {const label=element('label','slot-field',title);const input=element('input');input.type=type;input.name=name;input.autocomplete=auto;input.required=true;input.maxLength=name==='phone'?25:150;if (name==='phone') {input.pattern='[+0-9 ]{7,25}';input.inputMode='tel'}label.append(input);form.append(label);return input};
  const name=makeField('Nombres y apellidos','text','name','name');
  const email=makeField('Correo electrónico','email','email','email');
  const phone=makeField('Celular','tel','phone','tel');
  const consent=element('label','slot-consent');const check=element('input');check.type='checkbox';check.required=true;consent.append(check,element('span','','He leído la información disponible y acepto compartir mis datos de contacto con CILIS mediante WhatsApp para recibir información. Entiendo que esta convocatoria está cerrada y que los precios son de demostración.'));form.append(consent);
  const submit=element('button','slot-button','Preparar solicitud');submit.type='submit';form.append(submit);
  const status=element('p','slot-message');status.setAttribute('role','status');form.append(status);
  const whatsapp=element('a','slot-whatsapp','Enviar solicitud por WhatsApp ↗');whatsapp.hidden=true;whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';form.append(whatsapp);
  form.addEventListener('input',()=>{whatsapp.hidden=true;whatsapp.removeAttribute('href');status.textContent=''});
  form.addEventListener('submit',event=>{event.preventDefault();if(!form.checkValidity())return;if(!name.value.trim()||phone.value.replace(/[^0-9]/g,'').length<7){status.textContent='Completa tu nombre y un número de celular válido.';return}const finalPrice=amountFor(i,call.slotsTotal);const lines=['Hola, CILIS Research. Deseo información sobre próximas convocatorias.','Nombre: '+name.value.trim(),'Correo: '+email.value.trim(),'Celular: '+phone.value.trim(),'Proyecto de referencia: '+call.shortTitle,'Cupo de interés: '+String(i+1).padStart(2,'0')+' (demostración de participación; sin reserva de autoría)','Precio de referencia: '+money(finalPrice),'Estado: proyecto finalizado; consulta para futura convocatoria.'];whatsapp.href='https://wa.me/593967701604?text='+encodeURIComponent(lines.join('\n'));whatsapp.hidden=false;status.textContent='Solicitud preparada. Al pulsar WhatsApp se abrirá el mensaje para que lo revises y envíes.';whatsapp.focus()});
  section.append(form);form.scrollIntoView({behavior:'smooth',block:'start'});name.focus({preventScroll:true});
}
function closedSummary(call, detailed = false) {
  const box = element('div', detailed ? 'archive-cupos' : 'call-archive-summary');
  const top = element('div','call-archive-line');top.append(element('span','call-archive-status','Investigación finalizada'),element('strong','','0 cupos disponibles'));box.append(top);
  if (!detailed) {box.append(element('p','call-archive-note','Aporte de participación · precio de prototipo desde'),element('strong','call-archive-money',money(amountFor(call.slotsTotal-1,call.slotsTotal))),element('p','call-archive-note',call.slotsTotal+' cupos previstos · convocatoria cerrada'));return box}
  box.append(element('div','slot-alert','ATENCIÓN: LEER EL RESUMEN ANTES DE CONFIRMAR SU PARTICIPACIÓN'));
  box.append(element('h3','','Cupos de participación científica'),element('p','call-archive-note','Precios simulados por cupo, no pagos históricos. Los proyectos cerrados solo permiten consultar futuras oportunidades. La autoría y el orden de firma dependen de contribuciones reales, nunca de un pago.'));
  box.append(element('div','slot-promo',isPromo()?'SOLO HOY · 30/12/2026 — Promoción de demostración (hasta las 23:59 de Ecuador)':'Promoción de demostración finalizada · 30/12/2026'));
  const places=element('div','archive-places');places.setAttribute('aria-label','Cupos de participación previstos, cerrados');
  for(let i=0;i<call.slotsTotal;i++){
    const place=element('div','archive-place'),detail=element('div','');detail.append(element('strong','','Cupo '+String(i+1).padStart(2,'0')),element('small','slot-info','CERRADO · CONSULTA DE DEMOSTRACIÓN'),element('small','','Participación científica y acompañamiento'));
    if(isPromo()){const old=element('del','old-price','Antes (simulado): '+money(referencePrice(i,call.slotsTotal)+20));detail.append(old)}
    detail.append(element('strong','price-now',money(amountFor(i,call.slotsTotal))));
    const button=element('button','slot-button slot-action','Elegir este cupo');button.type='button';button.setAttribute('aria-label','Elegir este cupo '+(i+1)+' (demostración; próxima convocatoria)');button.onclick=()=>leadForm(call,i,box);place.append(detail,button);places.append(place);
  }
  box.append(places);return box;
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function appendAbstract(container, call) {
  container.replaceChildren();
  if (!call.abstract) {
    container.append(element('h3', 'abstract-section-title', 'Abstract pendiente de publicación'));
    container.append(element('p', '', 'El texto completo todavía no está disponible en esta página. Puedes solicitar información al equipo de CILIS.'));
    return;
  }
  const parts = call.abstract.split(/(?=Introducción:|Métodos:|Metodología:|Resultados:|Conclusiones:)/).filter(Boolean);
  parts.forEach(part => {
    const separator = part.indexOf(':');
    if (separator !== -1) {
      container.append(element('h3', 'abstract-section-title', part.slice(0, separator)));
      container.append(element('p', '', part.slice(separator + 1).trim()));
    } else container.append(element('p', '', part));
  });
  if (call.keywords) {
    container.append(element('h3', 'abstract-section-title', 'Palabras clave'));
    container.append(element('p', 'abstract-keywords', call.keywords));
  }
}
function openAbstract(call, trigger) {
  activeCallTrigger = trigger;
  document.getElementById('abstract-area').textContent = call.area;
  document.getElementById('abstract-title').textContent = call.title;
  document.getElementById('abstract-kind').textContent = call.kind;
  const detailContent = document.getElementById('abstract-content');
  appendAbstract(detailContent, call);
  if (isClosed(call)) detailContent.append(closedSummary(call, true));
  const documents = document.getElementById('abstract-documents');
  documents.replaceChildren();
  const originals = [...(call.flyers || [])];
  if (call.abstractImage) originals.push({src:call.abstractImage,label:'Ver abstract original'});
  originals.forEach(original => {
    const link = element('a', 'abstract-document-link', original.label);
    link.href = original.src;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    documents.append(link);
  });
  const message = isClosed(call) ? `Hola, CILIS RESEARCH. Vi el proyecto finalizado «${call.title}». Me gustaría recibir información sobre próximas convocatorias.` : `Hola, CILIS RESEARCH. Me interesa la convocatoria «${call.title}». ¿Podrían enviarme el abstract y confirmar la disponibilidad y las condiciones para participar?`;
  const contact = document.getElementById('abstract-contact');
  contact.href = `https://wa.me/593967701604?text=${encodeURIComponent(message)}`;
  contact.textContent = isClosed(call) ? 'Consultar próximas convocatorias' : 'Consultar esta convocatoria';
  abstractDialog.showModal();
  document.body.classList.add('abstract-is-open');
  abstractDialog.scrollTop = 0;
  document.getElementById('abstract-title').focus({preventScroll:true});
}
if (callsGrid && abstractDialog) {
  if (calls.length && calls.every(isClosed)) {
    const title = document.getElementById('calls-title');
    if (title) title.textContent = 'Investigaciones completadas';
    const section = document.getElementById('convocatorias');
    if (section) {
      const intro = [...section.querySelectorAll('p')].find(p => p.textContent.includes('Explora los temas y sus abstracts'));
      if (intro) intro.textContent = 'Conoce los proyectos finalizados de CILIS, sus resúmenes y los aportes de referencia por participante. Estas convocatorias están cerradas; consulta al equipo por nuevas oportunidades.';
    }
  }
  calls.forEach((call, index) => {
    const card = element('article', 'call-card');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', `${call.shortTitle}. ${isClosed(call) ? 'Investigación finalizada. Ver ficha y cupos cerrados' : call.complete ? 'Leer abstract completo' : 'Ver convocatoria; abstract pendiente de publicación'}.`);
    const top = element('div', 'call-card-top');
    top.append(element('span', 'call-area', call.area), element('span', 'call-number', String(index + 1).padStart(2, '0')));
    card.append(top);
    if (call.flyers?.length) {
      const cover = element('img', 'call-flyer');
      cover.src = call.flyers[0].src;
      cover.alt = `Flyer de la convocatoria: ${call.shortTitle}`;
      cover.width = 1080;
      cover.height = 1350;
      cover.loading = 'lazy';
      cover.decoding = 'async';
      card.append(cover);
    }
    card.append(element('p', 'call-type', call.kind), element('h3', 'call-title', call.shortTitle));
    const filled = Math.min(call.slotsTotal, Math.max(0, call.slotsFilled));
    const remaining = call.slotsTotal - filled;
    const capacity = element('div', 'call-capacity');
    const capacityHeading = element('div', 'call-capacity-heading');
    capacityHeading.append(element('span', '', 'Cupos ocupados'), element('strong', '', `${filled}/${call.slotsTotal}`));
    const capacityTrack = element('div', 'call-capacity-track');
    capacityTrack.setAttribute('role', 'progressbar');
    capacityTrack.setAttribute('aria-label', `Cupos ocupados para ${call.shortTitle}`);
    capacityTrack.setAttribute('aria-valuemin', '0');
    capacityTrack.setAttribute('aria-valuemax', String(call.slotsTotal));
    capacityTrack.setAttribute('aria-valuenow', String(filled));
    const capacityFill = element('span', 'call-capacity-fill');
    capacityFill.style.width = `${filled / call.slotsTotal * 100}%`;
    capacityTrack.append(capacityFill);
    capacity.append(capacityHeading, capacityTrack);
    card.append(isClosed(call) ? closedSummary(call) : capacity);
    const preview = element('div', 'call-preview');
    const previewInner = element('div', 'call-preview-inner');
    const previewText = element('div', 'call-preview-text');
    appendAbstract(previewText, call);
    previewInner.append(previewText); preview.append(previewInner);card.append(preview);
    const footer = element('div', 'call-card-footer');
    footer.append(element('span', isClosed(call) ? 'closed-label' : 'call-availability', isClosed(call) ? 'Convocatoria cerrada' : remaining ? `${remaining} ${remaining === 1 ? 'cupo disponible' : 'cupos disponibles'}` : 'Sin cupos disponibles'), element('span', 'call-read', isClosed(call) ? 'Ver ficha y cupos →' : call.complete ? 'Leer abstract' : 'Ver información'));
    card.append(footer);
    card.addEventListener('click', () => {
      if (!window.getSelection().toString().trim()) openAbstract(call, card);
    });
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {event.preventDefault();openAbstract(call, card);}
    });
    callsGrid.append(card);
  });
  abstractDialog.querySelector('.abstract-close').addEventListener('click', () => abstractDialog.close());
  abstractDialog.addEventListener('click', event => {
    if (event.target !== abstractDialog) return;
    const rect = abstractDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) abstractDialog.close();
  });
  abstractDialog.addEventListener('close', () => {
    document.body.classList.remove('abstract-is-open');
    activeCallTrigger?.focus({preventScroll:true});
  });
}
