// ============================================================================
// IMPORTAÇÃO DO NOTION (CSV / JSON)
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('importNotion');
  if (input) input.addEventListener('change', handleNotionImport);
});

function handleNotionImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const text = reader.result;
      if (file.name.endsWith('.json')) {
        _importJSON(JSON.parse(text));
      } else {
        _importCSV(text);
      }
    } catch (err) {
      showFB('❌ Erro ao importar arquivo. Verifique o formato.');
      console.error('[notion-import] Erro:', err);
    }
    // Limpa o input para permitir reimportar o mesmo arquivo
    e.target.value = '';
  };
  reader.readAsText(file);
}

// Abre o seletor de arquivo (chamado por botão na UI)
function openNotionImport() {
  document.getElementById('importNotion').click();
}

// Converte um objeto do Notion para o formato de atividade do Pepexis
function _mapToAtividade(item) {
  // Tenta diferentes nomes de coluna comuns nas exportações do Notion
  const nome = item['Nome'] || item['Name'] || item['Título'] || item['Title'] || item['title'] || 'Sem título';
  const status = _mapStatus(item['Status'] || item['status'] || '');
  const urgencia = _mapUrgencia(item['Prioridade'] || item['Priority'] || item['Urgência'] || '');
  const entrega = _formatDate(item['Data'] || item['Date'] || item['Entrega'] || item['Due'] || '');
  const notas = item['Notas'] || item['Notes'] || item['Descrição'] || item['Description'] || '';

  return {
    id: nextId(),
    descricao: String(nome).trim(),
    detalhes: '',
    dataInicio: new Date().toISOString().split('T')[0],
    entrega,
    local: '',
    status,
    urgencia,
    notas: String(notas).trim(),
  };
}

function _mapStatus(raw) {
  const s = String(raw).toLowerCase();
  if (s.includes('conclu') || s.includes('done') || s.includes('complet')) return '✅ Concluído';
  if (s.includes('andamento') || s.includes('progress') || s.includes('doing')) return '🔄 Em andamento';
  if (s.includes('cancel')) return '❌ Cancelado';
  if (s.includes('paus') || s.includes('hold')) return '⏸️ Pausado';
  return '📝 Não iniciada';
}

function _mapUrgencia(raw) {
  const s = String(raw).toLowerCase();
  if (s.includes('alta') || s.includes('high') || s.includes('urgent')) return URGENCIA.alta;
  if (s.includes('baixa') || s.includes('low')) return URGENCIA.baixa;
  if (s.includes('nada') || s.includes('none') || s.includes('no')) return URGENCIA.nada;
  return URGENCIA.media;
}

function _formatDate(raw) {
  if (!raw) return '';
  // Notion exporta datas como YYYY-MM-DD ou MM/DD/YYYY
  const isoMatch = String(raw).match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const usMatch = String(raw).match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (usMatch) return `${usMatch[3]}-${usMatch[1]}-${usMatch[2]}`;
  return '';
}

function _importJSON(data) {
  if (!Array.isArray(data)) {
    showFB('❌ JSON inválido. Esperado um array de itens.');
    return;
  }
  const atividades = data.map(_mapToAtividade);
  getBase().items.push(...atividades);
  save(); render();
  showFB(`✅ ${atividades.length} atividade(s) importada(s) do Notion.`);
}

function _importCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) {
    showFB('❌ CSV vazio ou sem dados.');
    return;
  }

  // Suporta vírgula e ponto-e-vírgula como separador
  const sep = lines[0].includes(';') ? ';' : ',';
  const headers = _parseCSVLine(lines[0], sep);

  const atividades = lines.slice(1)
    .map(line => {
      const values = _parseCSVLine(line, sep);
      const obj = {};
      headers.forEach((h, i) => { obj[h.trim()] = (values[i] || '').trim(); });
      return _mapToAtividade(obj);
    });

  getBase().items.push(...atividades);
  save(); render();
  showFB(`✅ ${atividades.length} atividade(s) importada(s) do Notion.`);
}

// Parser CSV simples que respeita campos entre aspas
function _parseCSVLine(line, sep = ',') {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === sep && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}
