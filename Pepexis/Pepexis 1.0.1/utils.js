// ============================================================================
// UTILITÁRIOS
// ============================================================================
function esc(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}
function escA(s) { return esc(s); }

function showFB(msg) {
  const el = document.getElementById('fb');
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(showFB._t);
  showFB._t = setTimeout(() => el.style.display = 'none', 3000);
}

// ============================================================================
// FILTROS
// ============================================================================
function filtered() {
  const b = getBase(); if (!b) return [];
  const q = S.search.trim().toLowerCase();
  return b.items.filter(i => {
    if (q && !((i.descricao||'').toLowerCase().includes(q)||(i.local||'').toLowerCase().includes(q)||(i.notas||'').toLowerCase().includes(q))) return false;
    if (S.statusFilter !== 'all' && i.status !== S.statusFilter) return false;
    return true;
  });
}

function sorted(arr) {
  return [...arr].sort((a,b) => {
    if (S.sortBy==='urgency') {
      const o={[URGENCIA.alta]:0,[URGENCIA.media]:1,[URGENCIA.baixa]:2,[URGENCIA.nada]:3};
      return (o[a.urgencia]??4)-(o[b.urgencia]??4);
    }
    if (S.sortBy==='alpha') return (a.descricao||'').localeCompare(b.descricao||'');
    if (a.entrega && b.entrega) return a.entrega.localeCompare(b.entrega);
    if (a.entrega) return -1; if (b.entrega) return 1;
    return b.id - a.id;
  });
}

function isOverdue(i) {
  if (!i.entrega) return false;
  if (i.status==='✅ Concluído'||i.status==='❌ Cancelado') return false;
  return i.entrega < new Date().toISOString().split('T')[0];
}