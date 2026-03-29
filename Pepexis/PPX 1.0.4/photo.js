// ============================================================================
// FOTO
// ============================================================================
let currentPhotoActivityId = null;
let photoDataUrl = null;

function attachPhotoToActivity(activityId) {
  currentPhotoActivityId = activityId;
  photoDataUrl = null;
  openModal(`<div class="modal">
    <div class="mhdr"><span class="mtitle">📸 Adicionar foto à atividade #${activityId}</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div>
      <div class="photo-actions">
        <button class="btn btn-g" onclick="openCameraInput()">📷 Tirar foto / Selecionar</button>
      </div>
      <input type="file" id="cameraInput" accept="image/*" capture="environment" style="display:none" onchange="previewPhotoImage(this)">
      <div id="photoPreview" class="photo-preview"></div>
      <div class="paste-hint">💡 Dica: Cole uma imagem aqui (Ctrl+V) ou use o botão acima.</div>
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="savePhotoToActivity()">Salvar foto</button>
    </div>
  </div>`);
  const modalEl = document.querySelector('.modal');
  if (modalEl) {
    modalEl.addEventListener('paste', handlePasteImage);
  }
}

function openCameraInput() {
  const input = document.getElementById('cameraInput');
  if (input) input.click();
}

function previewPhotoImage(input) {
  const preview = document.getElementById('photoPreview');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      photoDataUrl = e.target.result;
      preview.innerHTML = `<img src="${photoDataUrl}" alt="Pré-visualização">`;
    };
    reader.readAsDataURL(input.files[0]);
  } else {
    preview.innerHTML = '';
    photoDataUrl = null;
  }
}

function handlePasteImage(e) {
  const items = (e.clipboardData || e.originalEvent.clipboardData).items;
  for (const item of items) {
    if (item.type.indexOf('image') === 0) {
      const blob = item.getAsFile();
      const reader = new FileReader();
      reader.onload = function(ev) {
        photoDataUrl = ev.target.result;
        const preview = document.getElementById('photoPreview');
        if (preview) preview.innerHTML = `<img src="${photoDataUrl}" alt="Pré-visualização">`;
      };
      reader.readAsDataURL(blob);
      break;
    }
  }
}

function savePhotoToActivity() {
  if (!photoDataUrl) {
    showFB('Nenhuma imagem selecionada.');
    return;
  }
  const base = getBase();
  const activity = base.items.find(i => i.id == currentPhotoActivityId);
  if (!activity) {
    showFB('Atividade não encontrada.');
    closeModal();
    return;
  }
  const imgMarkdown = `\n\n![Foto](${photoDataUrl})`;
  activity.notas = (activity.notas || '') + imgMarkdown;
  activity.hasPhoto = true;
  save();
  closeModal();
  _refreshUI();
  showFB(`📸 Foto adicionada à atividade #${currentPhotoActivityId}.`);
}