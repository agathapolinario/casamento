/* ==========================================================================
   components/card.js
   Pequenas funções utilitárias de UI compartilhadas entre módulos.
   ========================================================================== */

/** Escapa texto para uso seguro dentro de innerHTML. */
export function escapeHTML(str){
  if(str === null || str === undefined) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/** Envolve o(s) trecho(s) que casam com `query` em <mark>. */
export function highlight(text, query){
  const safe = escapeHTML(text || '');
  if(!query) return safe;
  try{
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(${escapedQuery})`, 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  }catch{
    return safe;
  }
}

/**
 * Monta o HTML de um campo "solte / escolha uma imagem", usado nos
 * formulários de Pin e de Diário. Retorna a string HTML pronta.
 */
export function imageDropFieldHTML(inputId, existingImage){
  return `
    <label class="field">
      <span>Imagem (opcional)</span>
      <div class="image-drop" id="${inputId}-drop">
        <input type="file" id="${inputId}" accept="image/*" class="hidden" />
        <div class="image-drop-label" id="${inputId}-label">📷 Clique para escolher uma imagem</div>
        <img id="${inputId}-preview" class="${existingImage ? '' : 'hidden'}" src="${existingImage || ''}" />
      </div>
    </label>
  `;
}

/**
 * Liga os eventos do campo de imagem criado por imageDropFieldHTML.
 * `onChange` recebe a imagem em base64 (ou null se removida).
 */
export function wireImageDropField(container, inputId, onChange){
  const dropZone = container.querySelector(`#${inputId}-drop`);
  const input = container.querySelector(`#${inputId}`);
  const label = container.querySelector(`#${inputId}-label`);
  const preview = container.querySelector(`#${inputId}-preview`);

  dropZone.addEventListener('click', () => input.click());

  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      preview.src = reader.result;
      preview.classList.remove('hidden');
      label.textContent = '📷 ' + file.name;
      onChange(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Formata um rótulo curto "há X" a partir de uma data ISO (yyyy-mm-dd). */
export function timeAgoLabel(isoDate){
  if(!isoDate) return '';
  const then = new Date(isoDate + 'T00:00:00');
  const now = new Date();
  const diffDays = Math.floor((now - then) / (1000*60*60*24));
  if(diffDays <= 0) return 'hoje';
  if(diffDays === 1) return 'ontem';
  if(diffDays < 30) return `há ${diffDays} dias`;
  if(diffDays < 365) return `há ${Math.floor(diffDays/30)} meses`;
  return `há ${Math.floor(diffDays/365)} anos`;
}
