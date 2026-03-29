// ============================================================================
// Estado, persistência e migração
// ============================================================================
const STORAGE_KEY_V2 = 'autonotion_app_v2';
const URGENCIA = { alta: '🔴 Alta', media: '🟡 Média', baixa: '🟢 Baixa', nada: '⚪ Nada' };

// FIX 1: Adicionado ícone "pencil" que estava faltando e causava bug silencioso
const ACTION_ICONS = {
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    undo: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13"/></svg>',
    pencil: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>'
};

let appState = {
    darkMode: false,
    currentView: 'database',
    bases: [],
    currentBaseId: null,
    searchQuery: '',
    statusFilter: 'all'
};

let dragItemId = null;

function getCurrentBase() {
    return appState.bases.find((b) => b.id === appState.currentBaseId) || appState.bases[0] || null;
}

function loadState() {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
        try {
            const parsed = JSON.parse(rawV2);
            appState.bases = parsed.bases || [];
            appState.currentBaseId = parsed.currentBaseId || (appState.bases[0] && appState.bases[0].id);
            fixStateConsistency();
            return;
        } catch (e) {
            console.warn('autonotion: falha ao ler v2', e);
        }
    }

    const oldItems = localStorage.getItem('autonotion_items');
    const oldNext = parseInt(localStorage.getItem('autonotion_nextId'), 10) || 1;
    const items = oldItems ? JSON.parse(oldItems) : [];
    const baseId = 'base-' + Date.now();
    appState.bases = [
        {
            id: baseId,
            name: 'Atividades',
            icon: '📋',
            items,
            nextId: oldNext
        }
    ];
    appState.currentBaseId = baseId;
    localStorage.removeItem('autonotion_items');
    localStorage.removeItem('autonotion_nextId');
    saveState();
}

function saveState() {
    localStorage.setItem(
        STORAGE_KEY_V2,
        JSON.stringify({
            bases: appState.bases,
            currentBaseId: appState.currentBaseId
        })
    );
}

// FIX 2: getNextId agora salva o estado após incrementar para evitar IDs duplicados
function getNextId() {
    const b = getCurrentBase();
    if (!b) return 1;
    const id = b.nextId++;
    saveState();
    return id;
}

function createDefaultBaseFromLegacy() {
    const baseId = 'base-' + Date.now();
    appState.bases = [{ id: baseId, name: 'Atividades', icon: '📋', items: [], nextId: 1 }];
    appState.currentBaseId = baseId;
}

function fixStateConsistency() {
    let changed = false;
    if (!appState.bases.length) {
        createDefaultBaseFromLegacy();
        changed = true;
    } else if (!appState.bases.some((b) => b.id === appState.currentBaseId)) {
        appState.currentBaseId = appState.bases[0].id;
        changed = true;
    }
    if (changed) saveState();
}

// ============================================================================
// Filtros e itens
// ============================================================================
function matchesFilters(item) {
    const q = (appState.searchQuery || '').trim().toLowerCase();
    if (q) {
        const desc = (item.descricao || '').toLowerCase();
        const loc = (item.local || '').toLowerCase();
        if (!desc.includes(q) && !loc.includes(q)) return false;
    }
    if (appState.statusFilter && appState.statusFilter !== 'all') {
        if (item.status !== appState.statusFilter) return false;
    }
    return true;
}

function getFilteredItems() {
    const b = getCurrentBase();
    if (!b) return [];
    return b.items.filter(matchesFilters);
}

function setSearchQuery(value) {
    appState.searchQuery = value;
    renderContent();
}

function setStatusFilter(value) {
    appState.statusFilter = value;
    renderContent();
}

function selectBase(id) {
    appState.currentBaseId = id;
    saveState();
    renderChrome();
    renderContent();
}

// ============================================================================
// Chrome: sidebar, breadcrumbs
// ============================================================================
function renderBreadcrumbs() {
    const el = document.getElementById('breadcrumbs');
    if (!el) return;
    const b = getCurrentBase();
    const baseName = b ? escapeHtml(b.name) : '—';
    const viewLabel = appState.currentView === 'dashboard' ? 'Painel' : 'Quadro';
    el.innerHTML = `
        <span class="breadcrumbs__current">${baseName}</span>
        <span class="breadcrumbs__sep">/</span>
        <span>${viewLabel}</span>
    `;
}

function renderSidebar() {
    const wrap = document.getElementById('sidebar-bases');
    if (!wrap) return;
    wrap.innerHTML = appState.bases
        .map(
            (base) => `
        <div class="base-item ${base.id === appState.currentBaseId ? 'active' : ''}">
            <div class="base-name" onclick="selectBase('${base.id}')">
                <span>${base.icon || '📋'}</span>
                <span>${escapeHtml(base.name)}</span>
            </div>
            <button type="button" class="delete-base-btn" onclick="deleteBase('${base.id}')" title="Remover base">🗑️</button>
        </div>
    `
        )
        .join('');
}

function renderChrome() {
    renderSidebar();
    renderBreadcrumbs();
}

function deleteBase(baseId) {
    if (appState.bases.length === 1) {
        showFeedback('Não é possível remover a única base. Crie outra antes.');
        return;
    }
    const base = appState.bases.find(b => b.id === baseId);
    if (!base) return;
    if (!confirm(`Tem certeza que deseja excluir a base "${base.name}"? Todas as atividades serão perdidas.`)) return;

    appState.bases = appState.bases.filter(b => b.id !== baseId);
    if (appState.currentBaseId === baseId) {
        appState.currentBaseId = appState.bases[0].id;
    }
    saveState();
    renderChrome();
    renderContent();
    showFeedback(`Base "${base.name}" removida.`);
}

// ============================================================================
// Quadro (Kanban) + Painel
// ============================================================================
// FIX 4: Helper para verificar se uma atividade está atrasada
function isOverdue(item) {
    if (!item.entrega) return false;
    if (item.status === '✅ Concluído' || item.status === '❌ Cancelado') return false;
    const today = new Date().toISOString().split('T')[0];
    return item.entrega < today;
}

function renderDatabase() {
    const b = getCurrentBase();
    if (!b) {
        document.getElementById('content').innerHTML = '<p>Crie uma base na barra lateral.</p>';
        return;
    }

    const items = getFilteredItems();
    const alta = items.filter(
        (i) => i.urgencia === URGENCIA.alta && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado' && i.status !== '⏸️ Pausado'
    );
    const media = items.filter(
        (i) => i.urgencia === URGENCIA.media && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado' && i.status !== '⏸️ Pausado'
    );
    const baixa = items.filter(
        (i) => i.urgencia === URGENCIA.baixa && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado' && i.status !== '⏸️ Pausado'
    );
    const concluidas = items.filter((i) => i.status === '✅ Concluído');
    const canceladas = items.filter((i) => i.status === '❌ Cancelado');
    const pausadas = items.filter((i) => i.status === '⏸️ Pausado');
    const nada = items.filter(
        (i) => i.urgencia === URGENCIA.nada && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado' && i.status !== '⏸️ Pausado'
    );

    document.getElementById('content').innerHTML = `
        <div class="page-title-row">
            <h2>${b.icon || '📋'} ${escapeHtml(b.name)}</h2>
            <button type="button" class="btn" onclick="showAddModal()">+ Nova atividade</button>
        </div>

        ${renderToolbarFilters('')}

        <div class="kanban-grid">
            ${renderUrgencyColumn('alta', '🔴 Alta urgência', '#e03e3e', alta)}
            ${renderUrgencyColumn('media', '🟡 Média urgência', '#d9730d', media)}
            ${renderUrgencyColumn('baixa', '🟢 Baixa urgência', '#0f7b0f', baixa)}
        </div>

        <div class="archived-grid">
            <div class="card">
                <h3 class="kanban-column-header">✅ Concluídas <span class="kanban-count" style="background:#0f7b0f;">${concluidas.length}</span></h3>
                <div class="kanban-drop" data-urgency="none" style="background:transparent; min-height:auto;">
                    ${concluidas.length === 0 ? '<div class="empty-kanban">Nenhuma atividade</div>' : ''}
                    ${concluidas.map((item) => renderArchivedCard(item, true)).join('')}
                </div>
            </div>
            <div class="card">
                <h3 class="kanban-column-header">❌ Canceladas <span class="kanban-count" style="background:#787774;">${canceladas.length}</span></h3>
                <div class="kanban-drop" data-urgency="none" style="background:transparent; min-height:auto;">
                    ${canceladas.length === 0 ? '<div class="empty-kanban">Nenhuma atividade</div>' : ''}
                    ${canceladas.map((item) => renderArchivedCard(item, true)).join('')}
                </div>
            </div>
            <div class="card">
                <h3 class="kanban-column-header">⏸️ Pausadas <span class="kanban-count" style="background:#8b5cf6;">${pausadas.length}</span></h3>
                <div class="kanban-drop" data-urgency="none" style="background:transparent; min-height:auto;">
                    ${pausadas.length === 0 ? '<div class="empty-kanban">Nenhuma atividade</div>' : ''}
                    ${pausadas.map((item) => renderArchivedCard(item, true)).join('')}
                </div>
            </div>
            <div class="card" data-drop-urgency="nada">
                <h3 class="kanban-column-header">⚪ Nada <span class="kanban-count" style="background:#9ca3af;">${nada.length}</span></h3>
                <div class="kanban-drop" data-urgency="nada"
                    ondragover="handleDragOver(event)"
                    ondragleave="handleDragLeave(event)"
                    ondrop="handleDrop(event)">
                    ${nada.length === 0 ? '<div class="empty-kanban">Arraste cartões aqui para definir urgência "Nada"</div>' : ''}
                    ${nada.map((item) => renderArchivedCard(item, true)).join('')}
                </div>
            </div>
        </div>
    `;
}

function renderUrgencyColumn(key, title, color, list) {
    return `
        <div class="card" style="border-top:3px solid ${color};">
            <div class="kanban-column-header">
                <span>${title}</span>
                <span class="kanban-count" style="background:${color};">${list.length}</span>
            </div>
            <div class="kanban-drop"
                data-urgency="${key}"
                ondragover="handleDragOver(event)"
                ondragleave="handleDragLeave(event)"
                ondrop="handleDrop(event)">
                ${list.length === 0 ? '<div class="empty-kanban">Arraste cartões aqui ou crie uma atividade</div>' : ''}
                ${list.map((item) => renderCard(item, true)).join('')}
            </div>
        </div>
    `;
}

function renderCard(item, draggable = true) {
    const dragAttr = draggable ? 'draggable="true"' : 'draggable="false"';
    // FIX 4: Destaque visual para atividades com entrega vencida
    const overdue = isOverdue(item);
    const overdueStyle = overdue ? 'border-left: 3px solid var(--danger);' : '';
    const overdueTag = overdue ? `<span style="font-size:0.7rem;color:var(--danger);font-weight:600;">⚠️ Atrasada</span>` : '';
    return `
        <div class="kanban-card" data-item-id="${item.id}" ${dragAttr} style="${overdueStyle}"
            ondragstart="${draggable ? 'handleDragStart(event)' : ''}"
            ondragend="${draggable ? 'handleDragEnd(event)' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
                <div style="flex:1;min-width:0; cursor:pointer;" onclick="openEditModal(${item.id})">
                    <div style="font-weight:600;font-size:0.7rem;color:var(--text-muted);">#${item.id}</div>
                    <div style="font-weight:500;margin:0.2rem 0;font-size:0.8125rem;">${escapeHtml((item.descricao || 'Sem descrição').substring(0, 120))}</div>
                    ${item.local ? `<div style="font-size:0.75rem;color:var(--text-secondary);">📍 ${escapeHtml(item.local)}</div>` : ''}
                    ${item.dataInicio ? `<div style="font-size:0.75rem;color:var(--text-secondary);">📅 Início: ${item.dataInicio}</div>` : ''}
                    ${item.entrega ? `<div style="font-size:0.75rem;color:${overdue ? 'var(--danger)' : 'var(--text-secondary)'};">📅 Entrega: ${item.entrega}</div>` : ''}
                    ${overdueTag}
                </div>
                <div class="kanban-card__actions" role="group" aria-label="Ações da tarefa">
                    <button type="button" class="card-icon-btn card-icon-btn--done" draggable="false" onclick="event.stopPropagation();confirmCompleteItem(${item.id})" title="Concluir" aria-label="Concluir">${ACTION_ICONS.check}</button>
                    <button type="button" class="card-icon-btn card-icon-btn--cancel" draggable="false" onclick="event.stopPropagation();confirmCancelItem(${item.id})" title="Cancelar" aria-label="Cancelar">${ACTION_ICONS.x}</button>
                </div>
            </div>
        </div>
    `;
}

function renderArchivedCard(item, draggable = true) {
    const dragAttr = draggable ? 'draggable="true"' : 'draggable="false"';
    return `
        <div class="kanban-card" style="opacity:0.92;" data-item-id="${item.id}" ${dragAttr}
            ondragstart="${draggable ? 'handleDragStart(event)' : ''}"
            ondragend="${draggable ? 'handleDragEnd(event)' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                <div style="flex:1;min-width:0; cursor:pointer;" onclick="openEditModal(${item.id})">
                    <div style="font-weight:600;font-size:0.7rem;">#${item.id}</div>
                    <div style="font-size:0.8125rem;">${escapeHtml((item.descricao || 'Sem descrição').substring(0, 80))}</div>
                    <div style="font-size:0.7rem;color:var(--text-muted);">
                        ${item.status === '✅ Concluído' ? '✅ Concluída' : item.status === '❌ Cancelado' ? '❌ Cancelada' : item.status === '⏸️ Pausado' ? '⏸️ Pausada' : ''}
                    </div>
                </div>
                <button type="button" class="card-icon-btn card-icon-btn--restore" onclick="restoreItem(${item.id})" title="Restaurar" aria-label="Restaurar">${ACTION_ICONS.undo}</button>
            </div>
        </div>
    `;
}

// ============================================================================
// Drag and drop
// ============================================================================
function handleDragStart(e) {
    const card = e.target.closest('.kanban-card');
    if (!card || !card.dataset.itemId) return;
    dragItemId = parseInt(card.dataset.itemId, 10);
    e.dataTransfer.setData('text/plain', String(dragItemId));
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
}

// FIX 3: handleDragEnd agora limpa também o dragItemId em caso de drop fora de zona válida
function handleDragEnd(e) {
    document.querySelectorAll('.kanban-card').forEach((c) => c.classList.remove('dragging'));
    document.querySelectorAll('.kanban-drop').forEach((d) => d.classList.remove('drag-over'));
    dragItemId = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const drop = e.currentTarget;
    if (drop.classList.contains('kanban-drop')) drop.classList.add('drag-over');
}

function handleDragLeave(e) {
    const drop = e.currentTarget;
    if (drop.classList.contains('kanban-drop')) drop.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    // FIX 3: Limpa estado visual independente do resultado
    document.querySelectorAll('.kanban-drop').forEach((d) => d.classList.remove('drag-over'));
    document.querySelectorAll('.kanban-card').forEach((c) => c.classList.remove('dragging'));

    let drop = e.target.closest('.kanban-drop');
    if (!drop) {
        dragItemId = null;
        return;
    }

    const id = parseInt(e.dataTransfer.getData('text/plain'), 10);
    dragItemId = null;
    if (!id) return;

    const item = getCurrentBase().items.find((i) => i.id === id);
    if (!item) return;

    const urgencyKey = drop.getAttribute('data-urgency');
    if (urgencyKey && URGENCIA[urgencyKey]) {
        if (urgencyKey === 'nada') {
            if (item.urgencia !== URGENCIA.nada) {
                item.urgencia = URGENCIA.nada;
                saveState();
                renderContent();
                showFeedback(`Urgência atualizada para ${URGENCIA.nada}.`);
            } else {
                showFeedback(`Atividade já está com urgência ${URGENCIA.nada}.`);
            }
            return;
        }

        if (item.status === '✅ Concluído' || item.status === '❌ Cancelado' || item.status === '⏸️ Pausado') {
            showFeedback('Não é possível mover atividades concluídas, canceladas ou pausadas para colunas de urgência. Restaure-a primeiro.');
            return;
        }

        if (item.urgencia !== URGENCIA[urgencyKey]) {
            item.urgencia = URGENCIA[urgencyKey];
            saveState();
            renderContent();
            showFeedback(`Urgência atualizada para ${URGENCIA[urgencyKey]}.`);
        } else {
            showFeedback(`Atividade já está com urgência ${URGENCIA[urgencyKey]}.`);
        }
    }
}

// ============================================================================
// Modal de edição
// ============================================================================
function openEditModal(id) {
    const item = getCurrentBase().items.find(i => i.id == id);
    if (!item) return;

    const modalHtml = `
        <div id="modal" class="modal" onclick="handleModalBackdropClick(event)">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>✏️ Editar Atividade #${item.id}</h3>
                    <button type="button" class="close-modal" onclick="closeModal()">✕</button>
                </div>
                <form id="editFormModal">
                    <div class="form-group">
                        <label>Data de início</label>
                        <input type="date" id="modal-dataInicio" value="${item.dataInicio || ''}">
                    </div>
                    <div class="form-group">
                        <label>Descrição</label>
                        <textarea id="modal-descricao" rows="3">${escapeHtml(item.descricao || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Data de entrega</label>
                        <input type="date" id="modal-entrega" value="${item.entrega || ''}">
                    </div>
                    <div class="form-group">
                        <label>Local</label>
                        <input type="text" id="modal-local" value="${escapeHtml(item.local || '')}">
                    </div>
                    <!-- FIX 6: Campo de notas/observações adicionado -->
                    <div class="form-group">
                        <label>Notas / Observações</label>
                        <textarea id="modal-notas" rows="2" placeholder="Anotações adicionais, links, detalhes…">${escapeHtml(item.notas || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select id="modal-status">
                            <option ${item.status === '📝 Pendente' ? 'selected' : ''} value="📝 Pendente">📝 Pendente</option>
                            <option ${item.status === '🔄 Em Andamento' ? 'selected' : ''} value="🔄 Em Andamento">🔄 Em Andamento</option>
                            <option ${item.status === '✅ Concluído' ? 'selected' : ''} value="✅ Concluído">✅ Concluído</option>
                            <option ${item.status === '⏸️ Pausado' ? 'selected' : ''} value="⏸️ Pausado">⏸️ Pausado</option>
                            <option ${item.status === '❌ Cancelado' ? 'selected' : ''} value="❌ Cancelado">❌ Cancelado</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Urgência</label>
                        <select id="modal-urgencia">
                            <option ${item.urgencia === URGENCIA.alta ? 'selected' : ''} value="${URGENCIA.alta}">🔴 Alta</option>
                            <option ${item.urgencia === URGENCIA.media ? 'selected' : ''} value="${URGENCIA.media}">🟡 Média</option>
                            <option ${item.urgencia === URGENCIA.baixa ? 'selected' : ''} value="${URGENCIA.baixa}">🟢 Baixa</option>
                            <option ${item.urgencia === URGENCIA.nada ? 'selected' : ''} value="${URGENCIA.nada}">⚪ Nada</option>
                        </select>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn-secondary btn" onclick="closeModal()">Cancelar</button>
                        <button type="submit" class="btn">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const form = document.getElementById('editFormModal');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        item.dataInicio = document.getElementById('modal-dataInicio').value;
        item.descricao = document.getElementById('modal-descricao').value;
        item.entrega = document.getElementById('modal-entrega').value;
        item.local = document.getElementById('modal-local').value;
        item.notas = document.getElementById('modal-notas').value; // FIX 6
        item.status = document.getElementById('modal-status').value;
        item.urgencia = document.getElementById('modal-urgencia').value;
        saveState();
        closeModal();
        renderContent();
        showFeedback(`✅ Atividade #${item.id} atualizada.`);
    });
}

// FIX 10: Fechar modal ao clicar no backdrop
function handleModalBackdropClick(e) {
    if (e.target === e.currentTarget) {
        closeModal();
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.remove();
}

// ============================================================================
// Toolbar
// ============================================================================
function renderToolbarFilters(extraClass) {
    const statusOptions = [
        { value: 'all', label: 'Todos os status' },
        { value: '📝 Pendente', label: '📝 Pendente' },
        { value: '🔄 Em Andamento', label: '🔄 Em Andamento' },
        { value: '✅ Concluído', label: '✅ Concluído' },
        { value: '⏸️ Pausado', label: '⏸️ Pausado' },
        { value: '❌ Cancelado', label: '❌ Cancelado' }
    ];
    const filterSelect = statusOptions
        .map(
            (o) =>
                `<option value="${escapeAttr(o.value)}" ${appState.statusFilter === o.value ? 'selected' : ''}>${o.label}</option>`
        )
        .join('');
    return `
        <div class="toolbar ${extraClass || ''}">
            <div class="toolbar__grow">
                <input type="search" class="search-input" placeholder="Buscar por descrição ou local…"
                    value="${escapeAttr(appState.searchQuery)}"
                    oninput="setSearchQuery(this.value)" aria-label="Buscar">
            </div>
            <select class="filter-select" onchange="setStatusFilter(this.value)" aria-label="Filtrar por status">
                ${filterSelect}
            </select>
        </div>
    `;
}

// ============================================================================
// Dashboard
// ============================================================================
function renderDashboard() {
    const b = getCurrentBase();
    if (!b) {
        document.getElementById('content').innerHTML = '<p>Crie uma base na barra lateral.</p>';
        return;
    }

    const items = getFilteredItems();
    const total = items.length;
    const completed = items.filter((i) => i.status === '✅ Concluído').length;
    const inProgress = items.filter((i) => i.status === '🔄 Em Andamento').length;
    const pending = items.filter((i) => i.status === '📝 Pendente').length;
    const paused = items.filter((i) => i.status === '⏸️ Pausado').length;
    const highUrgency = items.filter((i) => i.urgencia === URGENCIA.alta).length;
    const mediumUrgency = items.filter((i) => i.urgencia === URGENCIA.media).length;
    const lowUrgency = items.filter((i) => i.urgencia === URGENCIA.baixa).length;
    const noUrgency = items.filter((i) => i.urgencia === URGENCIA.nada).length;

    const completionRate = total === 0 ? 0 : ((completed / total) * 100).toFixed(0);

    const today = new Date().toISOString().split('T')[0];
    const overdueItems = items.filter((i) => i.entrega && i.entrega < today && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado');
    const overdue = overdueItems.length;

    window.allItems = items;
    window.completedItems = items.filter((i) => i.status === '✅ Concluído');
    window.inProgressItems = items.filter((i) => i.status === '🔄 Em Andamento');
    window.pendingItems = items.filter((i) => i.status === '📝 Pendente');
    window.pausedItems = items.filter((i) => i.status === '⏸️ Pausado');
    window.overdueItems = overdueItems;
    window.highUrgencyItems = items.filter((i) => i.urgencia === URGENCIA.alta);
    window.mediumUrgencyItems = items.filter((i) => i.urgencia === URGENCIA.media);
    window.lowUrgencyItems = items.filter((i) => i.urgencia === URGENCIA.baixa);
    window.noUrgencyItems = items.filter((i) => i.urgencia === URGENCIA.nada);

    document.getElementById('content').innerHTML = `
        <div class="page-title-row">
            <h2>📈 Painel — ${escapeHtml(b.name)}</h2>
        </div>
        ${renderToolbarFilters('')}
        <p style="color:var(--text-secondary);font-size:0.875rem;margin-bottom:1rem;">Os números abaixo usam a busca e o filtro selecionados.</p>

        <div class="stats-grid">
            <div class="stat-card" onclick="showActivitiesModal('📊 Total', window.allItems)" style="cursor:pointer;">
                <div class="stat-value">${total}</div>
                <div>Total</div>
            </div>
            <div class="stat-card" onclick="showActivitiesModal('✅ Concluídas', window.completedItems)" style="cursor:pointer;">
                <div class="stat-value">${completed}</div>
                <div>✅ Concluídas</div>
            </div>
            <div class="stat-card" onclick="showActivitiesModal('🔄 Em andamento', window.inProgressItems)" style="cursor:pointer;">
                <div class="stat-value">${inProgress}</div>
                <div>🔄 Em andamento</div>
            </div>
            <div class="stat-card" onclick="showActivitiesModal('📝 Pendentes', window.pendingItems)" style="cursor:pointer;">
                <div class="stat-value">${pending}</div>
                <div>📝 Pendentes</div>
            </div>
            ${paused > 0 ? `
            <div class="stat-card" onclick="showActivitiesModal('⏸️ Pausadas', window.pausedItems)" style="cursor:pointer;">
                <div class="stat-value">${paused}</div>
                <div>⏸️ Pausadas</div>
            </div>` : ''}
            ${overdue > 0 ? `
            <div class="stat-card" style="border-color:var(--danger);cursor:pointer;" onclick="showActivitiesModal('⚠️ Atrasadas', window.overdueItems)">
                <div class="stat-value" style="color:var(--danger);">${overdue}</div>
                <div>⚠️ Atrasadas</div>
            </div>` : ''}
            ${noUrgency > 0 ? `
            <div class="stat-card" onclick="showActivitiesModal('⚪ Sem urgência', window.noUrgencyItems)" style="cursor:pointer;">
                <div class="stat-value">${noUrgency}</div>
                <div>⚪ Sem urgência</div>
            </div>` : ''}
        </div>

        <div class="card">
            <h3 style="margin-bottom:0.75rem;font-size:0.95rem;">Taxa de conclusão</h3>
            <div class="progress-bar">
                <div class="progress-fill" style="width:${completionRate}%"></div>
            </div>
            <p style="margin-top:0.5rem;text-align:center;font-size:0.875rem;">${completionRate}% completo</p>
        </div>

        <div class="card">
            <h3 style="margin-bottom:0.75rem;font-size:0.95rem;">🎯 Por urgência</h3>
            <div style="display:flex;gap:1rem;flex-wrap:wrap;">
                <div style="flex:1;text-align:center;cursor:pointer;min-width:100px;" onclick="showActivitiesModal('🔴 Alta', window.highUrgencyItems)">
                    <div style="font-size:1.4rem;color:#e03e3e;font-weight:700;">${highUrgency}</div>
                    <div style="font-size:0.8125rem;">Alta</div>
                </div>
                <div style="flex:1;text-align:center;cursor:pointer;min-width:100px;" onclick="showActivitiesModal('🟡 Média', window.mediumUrgencyItems)">
                    <div style="font-size:1.4rem;color:#d9730d;font-weight:700;">${mediumUrgency}</div>
                    <div style="font-size:0.8125rem;">Média</div>
                </div>
                <div style="flex:1;text-align:center;cursor:pointer;min-width:100px;" onclick="showActivitiesModal('🟢 Baixa', window.lowUrgencyItems)">
                    <div style="font-size:1.4rem;color:#0f7b0f;font-weight:700;">${lowUrgency}</div>
                    <div style="font-size:0.8125rem;">Baixa</div>
                </div>
                <div style="flex:1;text-align:center;cursor:pointer;min-width:100px;" onclick="showActivitiesModal('⚪ Nada', window.noUrgencyItems)">
                    <div style="font-size:1.4rem;color:#9ca3af;font-weight:700;">${noUrgency}</div>
                    <div style="font-size:0.8125rem;">Sem urgência</div>
                </div>
            </div>
        </div>

        <div class="card">
            <h3 style="margin-bottom:0.75rem;font-size:0.95rem;">📋 Últimas atividades (filtradas)</h3>
            <ul style="list-style:none;">
                ${items
                    .slice(0, 8)
                    .map(
                        (item) => `
                    <li style="padding:0.5rem 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="showActivityDetail(${item.id})">
                        <strong>#${item.id}</strong> — ${escapeHtml((item.descricao || '').substring(0, 56))}
                        <span style="float:right;font-size:0.8rem;">${item.status || '📝 Pendente'}</span>
                    </li>`
                    )
                    .join('')}
                ${items.length === 0 ? '<li style="color:var(--text-muted);">Nenhuma atividade com os filtros atuais.</li>' : ''}
            </ul>
        </div>
    `;
}

function renderContent() {
    renderBreadcrumbs();
    if (appState.currentView === 'database') renderDatabase();
    else if (appState.currentView === 'dashboard') renderDashboard();
    updateActiveNav();
}

// ============================================================================
// CRUD
// ============================================================================
function showAddModal() {
    if (!getCurrentBase()) {
        showFeedback('Crie uma base antes.');
        return;
    }

    const modalHtml = `
        <div id="modal" class="modal" onclick="handleModalBackdropClick(event)">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>➕ Nova atividade</h3>
                    <button type="button" class="close-modal" onclick="closeModal()">✕</button>
                </div>
                <form id="addForm">
                    <div class="form-group">
                        <label>Data de início *</label>
                        <input type="date" id="dataInicio" required>
                    </div>
                    <div class="form-group">
                        <label>Descrição *</label>
                        <textarea id="descricao" required placeholder="Descreva a atividade…"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Data de entrega</label>
                        <input type="date" id="entrega">
                    </div>
                    <div class="form-group">
                        <label>Local</label>
                        <input type="text" id="local" placeholder="Ex.: Casa, escritório…">
                    </div>
                    <!-- FIX 6: Campo de notas adicionado no modal de criação -->
                    <div class="form-group">
                        <label>Notas / Observações</label>
                        <textarea id="notas" rows="2" placeholder="Anotações adicionais, links, detalhes…"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select id="status">
                            <option value="📝 Pendente">📝 Pendente</option>
                            <option value="🔄 Em Andamento">🔄 Em Andamento</option>
                            <option value="✅ Concluído">✅ Concluído</option>
                            <option value="⏸️ Pausado">⏸️ Pausado</option>
                            <option value="❌ Cancelado">❌ Cancelado</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Urgência</label>
                        <select id="urgencia">
                            <option value="${URGENCIA.alta}">🔴 Alta</option>
                            <option value="${URGENCIA.media}" selected>🟡 Média</option>
                            <option value="${URGENCIA.baixa}">🟢 Baixa</option>
                            <option value="${URGENCIA.nada}">⚪ Nada</option>
                        </select>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn-secondary btn" onclick="closeModal()">Cancelar</button>
                        <button type="submit" class="btn">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.getElementById('dataInicio').value = new Date().toISOString().split('T')[0];

    document.getElementById('addForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const newItem = {
            id: getNextId(),
            dataInicio: document.getElementById('dataInicio').value,
            descricao: document.getElementById('descricao').value,
            entrega: document.getElementById('entrega').value,
            local: document.getElementById('local').value,
            notas: document.getElementById('notas').value, // FIX 6
            status: document.getElementById('status').value,
            urgencia: document.getElementById('urgencia').value
        };
        getCurrentBase().items.push(newItem);
        saveState();
        closeModal();
        renderContent();
        showFeedback(`✅ Atividade #${newItem.id} criada.`);
    });
}

// FIX 7: Confirmação antes de concluir/cancelar para evitar cliques acidentais
function confirmCompleteItem(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (!item) return;
    if (!confirm(`Marcar "#${id} — ${(item.descricao || '').substring(0, 40)}" como Concluída?`)) return;
    completeItem(id);
}

function confirmCancelItem(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (!item) return;
    if (!confirm(`Cancelar "#${id} — ${(item.descricao || '').substring(0, 40)}"?`)) return;
    cancelItem(id);
}

function completeItem(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (item) {
        item.status = '✅ Concluído';
        saveState();
        renderContent();
        showFeedback(`✅ #${id} concluída.`);
    }
}

function cancelItem(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (item) {
        item.status = '❌ Cancelado';
        saveState();
        renderContent();
        showFeedback(`❌ #${id} cancelada.`);
    }
}

function restoreItem(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (item) {
        item.status = '📝 Pendente';
        saveState();
        renderContent();
        showFeedback(`↩️ #${id} restaurada como pendente.`);
    }
}

// ============================================================================
// Nova base
// ============================================================================
function showNewBaseModal() {
    const modalHtml = `
        <div id="modal" class="modal" onclick="handleModalBackdropClick(event)">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>📁 Nova base</h3>
                    <button type="button" class="close-modal" onclick="closeModal()">✕</button>
                </div>
                <form id="newBaseForm">
                    <div class="form-group">
                        <label>Nome</label>
                        <input type="text" id="baseName" required placeholder="Ex.: Trabalho, Estudos…" maxlength="80">
                    </div>
                    <div class="form-group">
                        <label>Ícone (emoji opcional)</label>
                        <input type="text" id="baseIcon" placeholder="📋" maxlength="4">
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn-secondary btn" onclick="closeModal()">Cancelar</button>
                        <button type="submit" class="btn">Criar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.getElementById('newBaseForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('baseName').value.trim();
        let icon = (document.getElementById('baseIcon').value.trim() || '📋').slice(0, 4);
        const id = 'base-' + Date.now();
        appState.bases.push({ id, name, icon, items: [], nextId: 1 });
        appState.currentBaseId = id;
        saveState();
        closeModal();
        renderChrome();
        renderContent();
        showFeedback(`Base "${name}" criada.`);
    });
}

// ============================================================================
// Modais do painel
// ============================================================================
function showActivitiesModal(title, items) {
    if (!items || items.length === 0) {
        showFeedback(`📭 Nada para mostrar em "${title}".`);
        return;
    }

    const modalHtml = `
        <div id="modal" class="modal" onclick="handleModalBackdropClick(event)">
            <div class="modal-content" style="max-width:720px;">
                <div class="modal-header">
                    <h3>${escapeHtml(title)}</h3>
                    <button type="button" class="close-modal" onclick="closeModal()">✕</button>
                </div>
                <div style="max-height:60vh;overflow-y:auto;">
                    ${items
                        .map(
                            (item) => `
                        <div class="kanban-card" style="margin-bottom:0.5rem;">
                            <div style="display:flex;justify-content:space-between;gap:0.5rem;">
                                <div style="flex:1;">
                                    <div style="font-size:0.7rem;color:var(--text-muted);">#${item.id}</div>
                                    <div style="font-weight:500;">${escapeHtml(item.descricao || '—')}</div>
                                    ${item.local ? `<div style="font-size:0.75rem;color:var(--text-secondary);">📍 ${escapeHtml(item.local)}</div>` : ''}
                                    <div style="font-size:0.75rem;margin-top:0.25rem;">
                                        <span style="background:var(--bg-tertiary);padding:0.1rem 0.35rem;border-radius:4px;">${item.status}</span>
                                        <span style="background:var(--bg-tertiary);padding:0.1rem 0.35rem;border-radius:4px;margin-left:0.25rem;">${item.urgencia}</span>
                                    </div>
                                </div>
                                <!-- FIX 1: Usando ACTION_ICONS.pencil agora corretamente definido -->
                                <button type="button" class="card-icon-btn card-icon-btn--edit" onclick="closeModal();openEditModal(${item.id})" title="Editar" aria-label="Editar">${ACTION_ICONS.pencil}</button>
                            </div>
                        </div>
                    `
                        )
                        .join('')}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn-secondary btn" onclick="closeModal()">Fechar</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function showActivityDetail(id) {
    const item = getCurrentBase().items.find((i) => i.id == id);
    if (!item) return;

    const modalHtml = `
        <div id="modal" class="modal" onclick="handleModalBackdropClick(event)">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Atividade #${item.id}</h3>
                    <button type="button" class="close-modal" onclick="closeModal()">✕</button>
                </div>
                <div class="form-group">
                    <label>Descrição</label>
                    <div style="background:var(--bg-tertiary);padding:0.6rem;border-radius:var(--radius);font-size:0.9rem;">${escapeHtml(item.descricao || '')}</div>
                </div>
                <div class="form-group"><label>Início</label><div>${item.dataInicio || '—'}</div></div>
                <div class="form-group"><label>Entrega</label><div>${item.entrega || '—'}</div></div>
                <div class="form-group"><label>Local</label><div>${item.local || '—'}</div></div>
                ${item.notas ? `<div class="form-group"><label>Notas</label><div style="background:var(--bg-tertiary);padding:0.6rem;border-radius:var(--radius);font-size:0.875rem;white-space:pre-wrap;">${escapeHtml(item.notas)}</div></div>` : ''}
                <div class="form-group"><label>Status</label><div>${item.status}</div></div>
                <div class="form-group"><label>Urgência</label><div>${item.urgencia}</div></div>
                <div class="modal-footer">
                    <button type="button" class="btn-secondary btn" onclick="closeModal();openEditModal(${item.id})">Editar</button>
                    <button type="button" class="btn-secondary btn" onclick="closeModal()">Fechar</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// ============================================================================
// Utilitários e navegação
// ============================================================================
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
}

function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
}

function showFeedback(message) {
    const feedbackDiv = document.getElementById('feedback');
    feedbackDiv.textContent = message;
    feedbackDiv.style.display = 'block';
    clearTimeout(showFeedback._t);
    showFeedback._t = setTimeout(() => {
        feedbackDiv.style.display = 'none';
    }, 3200);
}

function setView(view) {
    appState.currentView = view;
    renderContent();
}

function updateActiveNav() {
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
        const v = btn.getAttribute('data-view');
        if (v === appState.currentView) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('closed');
}

function toggleTheme() {
    appState.darkMode = !appState.darkMode;
    if (appState.darkMode) {
        document.body.classList.add('dark');
        document.querySelector('.theme-toggle').textContent = '☀️';
    } else {
        document.body.classList.remove('dark');
        document.querySelector('.theme-toggle').textContent = '🌙';
    }
    localStorage.setItem('autonotion_theme', appState.darkMode ? 'dark' : 'light');
}

function loadTheme() {
    const saved = localStorage.getItem('autonotion_theme');
    if (saved === 'dark') {
        appState.darkMode = true;
        document.body.classList.add('dark');
        const t = document.querySelector('.theme-toggle');
        if (t) t.textContent = '☀️';
    }
}

// FIX 11: Atalho Esc para fechar modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

function init() {
    loadTheme();
    loadState();
    fixStateConsistency();

    const b = getCurrentBase();
    // FIX 8: Dados de exemplo genéricos — sem informações pessoais
    if (b && b.items.length === 0) {
        const sampleData = [
            { id: getNextId(), dataInicio: '2026-03-20', descricao: 'Exemplo: Revisar documento importante', entrega: '2026-03-28', local: 'Casa', status: '📝 Pendente', urgencia: URGENCIA.alta, notas: '' },
            { id: getNextId(), dataInicio: '2026-03-23', descricao: 'Exemplo: Organizar arquivos do projeto', entrega: '2026-03-30', local: 'Escritório', status: '📝 Pendente', urgencia: URGENCIA.media, notas: '' },
            { id: getNextId(), dataInicio: '2026-03-01', descricao: 'Exemplo: Ler livro indicado', entrega: '2026-03-10', local: 'Casa', status: '🔄 Em Andamento', urgencia: URGENCIA.media, notas: '' },
            { id: getNextId(), dataInicio: '2026-03-23', descricao: 'Exemplo: Preparar apresentação', entrega: '2026-03-25', local: 'Escola', status: '🔄 Em Andamento', urgencia: URGENCIA.media, notas: '' },
            { id: getNextId(), dataInicio: '2026-03-24', descricao: 'Exemplo: Tarefa concluída com sucesso', entrega: '2026-03-24', local: 'Casa', status: '✅ Concluído', urgencia: URGENCIA.alta, notas: '' },
            { id: getNextId(), dataInicio: '2026-03-21', descricao: 'Exemplo: Tarefa cancelada', entrega: '2026-03-21', local: 'Casa', status: '❌ Cancelado', urgencia: URGENCIA.baixa, notas: '' }
        ];
        b.items = sampleData;
        saveState();
    }

    renderChrome();
    renderContent();
}

init();

init();
