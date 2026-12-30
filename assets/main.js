// Un mismo contenido alimenta la vista previa y el abstract ampliado.
const callsGrid = document.getElementById('calls-grid');
const abstractDialog = document.getElementById('abstract-dialog');
const calls = window.CILIS_CONVOCATORIAS || [];
let activeCallTrigger = null;
// Archivo de convocatorias: estado confirmado por la dirección de CILIS.
const closedResearch = new Set(['Inhibidores JAK en alopecia areata','Letrozol frente a citrato de clomifeno','Inositol y función gonadotrópica','CPAP y biomarcadores inflamatorios','Terapias de ARN y lipoproteína(a)']);
const isClosed = call => closedResearch.has(call.shortTitle);
const referenceContribution = 'USD 100–150';
const archiveStyle = document.createElement('style');
archiveStyle.textContent = '.call-archive-summary{margin:12px 0;padding:14px;background:#eef5f5;border-left:3px solid #12817b;border-radius:6px;color:#153b50}.call-archive-line{display:flex;justify-content:space-between;align-items:center;gap:9px;flex-wrap:wrap}.call-archive-status{font-size:.79rem;font-weight:700;color:#0f685e;background:#dcefe9;padding:4px 9px;border-radius:20px}.call-archive-money{display:block;font-size:1.22rem;font-weight:800;color:#0b3554;line-height:1.25;margin:5px 0}.call-archive-note{font-size:.78rem;color:#506c7b;line-height:1.45;margin:4px 0}.archive-cupos{padding:18px;margin:18px 0;border:1px solid #c9dedf;border-radius:12px;background:#f4f9f8;color:#17374c}.archive-cupos h3{margin:0 0 10px;font-size:1.15rem;color:#0b3554}.archive-cupos p{margin:6px 0}.archive-places{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:7px;margin:12px 0}.archive-place{border:1px solid #cfdfdf;background:white;border-radius:7px;padding:9px;font-size:.82rem;color:#496774;line-height:1.4}.archive-place strong{display:block;color:#0b3554}.archive-place small{display:block;font-size:.75rem}.call-card .closed-label{color:#0f685e;font-weight:700}.archive-followup{margin:20px 0;padding:15px;border-top:1px solid #cfdfdf;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}.archive-followup p{margin:0;color:#496774}.archive-followup a{color:#0b6e70;font-weight:700;text-decoration:underline}';
document.head.append(archiveStyle);
function closedSummary(call, detailed = false) {
  const box = element('div', detailed ? 'archive-cupos' : 'call-archive-summary');
  const top = element('div', 'call-archive-line');
  top.append(element('span', 'call-archive-status', 'Investigación finalizada'), element('strong', '', '0 cupos disponibles'));
  box.append(top, element('p', 'call-archive-note', 'Aporte referencial por participación científica'), element('strong', 'call-archive-money', referenceContribution), element('p', 'call-archive-note', call.slotsTotal + ' cupos previstos · convocatoria cerrada'));
  if (detailed) {
    const places = element('div', 'archive-places');
    places.setAttribute('aria-label', 'Cupos previstos de la convocatoria, todos cerrados');
    for (let i=0;i<call.slotsTotal;i++) {
      const place = element('div', 'archive-place');
      place.append(element('strong', '', 'Cupo '+String(i+1).padStart(2,'0')), element('small', '', 'Cerrado'), element('small', '', referenceContribution));
      places.append(place);
    }
    box.append(places, element('p','call-archive-note','Importes orientativos de formación, coordinación y acompañamiento; no constituyen pagos registrados ni garantizan autoría, orden de firma o publicación. No se aceptan nuevas incorporaciones en este proyecto.'));
  }
  return box;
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
  if (isClosed(call)) detailContent.prepend(closedSummary(call, true));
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
