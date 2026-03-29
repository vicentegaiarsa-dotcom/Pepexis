// ============================================================================
// DRAG & DROP
// ============================================================================
function handleDS(e) {
  const card = e.target.closest('.kc'); if (!card) return;
  dragId = parseInt(card.dataset.itemId);
  e.dataTransfer.setData('text/plain', String(dragId));
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
}
function handleDE() {
  document.querySelectorAll('.kc').forEach(c=>c.classList.remove('dragging'));
  document.querySelectorAll('.kdrop').forEach(d=>d.classList.remove('drag-over'));
  dragId = null;
}
function handleDO(e) { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }
function handleDL(e) { e.currentTarget.classList.remove('drag-over'); }
function handleDrop(e) {
  e.preventDefault();
  document.querySelectorAll('.kdrop').forEach(d=>d.classList.remove('drag-over'));
  document.querySelectorAll('.kc').forEach(c=>c.classList.remove('dragging'));
  const drop = e.target.closest('.kdrop'); if (!drop) { dragId=null; return; }
  const id = parseInt(e.dataTransfer.getData('text/plain')); dragId = null;
  if (!id) return;
  const item = getBase().items.find(i=>i.id===id); if (!item) return;
  const key = drop.dataset.urgency;
  if (!key) return;
  if (['✅ Concluído','❌ Cancelado','⏸️ Pausado'].includes(item.status)) {
    showFB('Restaure a atividade antes de mover.'); return;
  }
  if (URGENCIA[key] && item.urgencia !== URGENCIA[key]) {
    item.urgencia = URGENCIA[key]; save(); render();
    showFB(`Urgência → ${URGENCIA[key]}`);
  }
}