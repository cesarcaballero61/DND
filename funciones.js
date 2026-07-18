(function () {
 const STATUS = [
  { key: 'saludable', label: 'Saludable', color: '#3f6b4a', light: '#5f9a6c' },
  { key: 'herido', label: 'Herido', color: '#a8762f', light: '#d19c4c' },
  { key: 'critico', label: 'Crítico', color: '#8a3131', light: '#b95050' },
  { key: 'inconsciente', label: 'Inconsciente', color: '#5c5344', light: '#847a64' },
  { key: 'muerto', label: 'Muerto', color: '#2b2119', light: '#4a3c2c' },
 ];
 const statusByKey = k => STATUS.find(s => s.key === k) || STATUS[0];

 let characters = [
  { id: cryptoId(), name: 'Sylvana Nocheclara', klass: 'Elfa, Exploradora nivel 4', hp: 24, hpMax: 32, ca: 15, str: 12, int: 14, con: 13, cha: 10, status: 'herido' },
  { id: cryptoId(), name: 'Bruno Piedraférrea', klass: 'Enano, Guerrero nivel 5', hp: 41, hpMax: 41, ca: 18, str: 17, int: 9, con: 16, cha: 8, status: 'saludable' },
  { id: cryptoId(), name: 'Vesper Grisombra', klass: 'Tiefling, Brujo nivel 3', hp: 0, hpMax: 22, ca: 12, str: 8, int: 15, con: 12, cha: 17, status: 'inconsciente' },
 ];

 function cryptoId() {
  return 'c_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
 }

 const grid = document.getElementById('cardsGrid');
 const modalOverlay = document.getElementById('modalOverlay');
 const modalTitle = document.getElementById('modalTitle');
 const form = document.getElementById('charForm');
 const fStatus = document.getElementById('fStatus');

 STATUS.forEach(s => {
  const opt = document.createElement('option');
  opt.value = s.key;
  opt.textContent = s.label;
  fStatus.appendChild(opt);
 });

 function render() {
  grid.innerHTML = '';
  if (characters.length === 0) {
   grid.innerHTML = '<div class="empty-state">La compañía está vacía. Añade un personaje o carga un archivo JSON.</div>';
   return;
  }
  characters.forEach(ch => {
   const st = statusByKey(ch.status);
   const hpPct = ch.hpMax > 0 ? Math.max(0, Math.min(100, Math.round((ch.hp / ch.hpMax) * 100))) : 0;
   const hpColor = hpPct > 55 ? '#3f6b4a' : hpPct > 25 ? '#a8762f' : '#8a3131';

   const card = document.createElement('div');
   card.className = 'card';
   card.innerHTML = `
        <div class="card-top">
          <div>
            <p class="card-name">${escapeHtml(ch.name)}</p>
            <p class="card-sub">${escapeHtml(ch.klass || '')}</p>
          </div>
          <div class="seal" style="--seal-color:${st.color}; --seal-color-light:${st.light}">${st.label}</div>
        </div>

        <div class="hp-row">
          <div class="hp-row-top"><span>Puntos de golpe</span><strong>${ch.hp} / ${ch.hpMax}</strong></div>
          <div class="hp-bar-track"><div class="hp-bar-fill" style="width:${hpPct}%; background:${hpColor}"></div></div>
        </div>

        <div class="stat-ledger">
          <div class="stat"><div class="stat-label">CA</div><div class="stat-value">${ch.ca}</div></div>
          <div class="stat"><div class="stat-label">Fuerza</div><div class="stat-value">${ch.str}</div></div>
          <div class="stat"><div class="stat-label">Inteligencia</div><div class="stat-value">${ch.int}</div></div>
          <div class="stat"><div class="stat-label">Constitución</div><div class="stat-value">${ch.con}</div></div>
          <div class="stat"><div class="stat-label">Carisma</div><div class="stat-value">${ch.cha}</div></div>
          <div class="stat"><div class="stat-label">Nivel HP</div><div class="stat-value">${hpPct}%</div></div>
        </div>

        <div class="status-row">
          <span class="status-dot" style="background:${st.color}"></span>
          <span class="status-text">${st.label}</span>
        </div>

        <div class="card-actions">
          <button class="icon-btn" data-action="edit" data-id="${ch.id}">Editar</button>
          <button class="icon-btn danger" data-action="delete" data-id="${ch.id}">Eliminar</button>
        </div>
      `;
   grid.appendChild(card);
  });
 }

 function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 }

 grid.addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === 'edit') {
   openModal(characters.find(c => c.id === id));
  } else if (btn.dataset.action === 'delete') {
   const ch = characters.find(c => c.id === id);
   if (ch && confirm(`¿Eliminar a ${ch.name} de la compañía?`)) {
    characters = characters.filter(c => c.id !== id);
    render();
   }
  }
 });

 function openModal(ch) {
  form.reset();
  document.getElementById('charId').value = ch ? ch.id : '';
  modalTitle.textContent = ch ? 'Editar personaje' : 'Nuevo personaje';
  document.getElementById('fName').value = ch ? ch.name : '';
  document.getElementById('fClass').value = ch ? ch.klass : '';
  document.getElementById('fHp').value = ch ? ch.hp : 10;
  document.getElementById('fHpMax').value = ch ? ch.hpMax : 10;
  document.getElementById('fCa').value = ch ? ch.ca : 10;
  document.getElementById('fStr').value = ch ? ch.str : 10;
  document.getElementById('fInt').value = ch ? ch.int : 10;
  document.getElementById('fCon').value = ch ? ch.con : 10;
  document.getElementById('fCha').value = ch ? ch.cha : 10;
  fStatus.value = ch ? ch.status : 'saludable';
  modalOverlay.classList.remove('hidden');
  document.getElementById('fName').focus();
 }

 function closeModal() {
  modalOverlay.classList.add('hidden');
 }

 document.getElementById('btnAdd').addEventListener('click', () => openModal(null));
 document.getElementById('btnCancel').addEventListener('click', closeModal);
 modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
 document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modalOverlay.classList.contains('hidden')) closeModal(); });

 form.addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('charId').value;
  const data = {
   name: document.getElementById('fName').value.trim() || 'Sin nombre',
   klass: document.getElementById('fClass').value.trim(),
   hp: Number(document.getElementById('fHp').value),
   hpMax: Number(document.getElementById('fHpMax').value),
   ca: Number(document.getElementById('fCa').value),
   str: Number(document.getElementById('fStr').value),
   int: Number(document.getElementById('fInt').value),
   con: Number(document.getElementById('fCon').value),
   cha: Number(document.getElementById('fCha').value),
   status: fStatus.value,
  };
  if (id) {
   const idx = characters.findIndex(c => c.id === id);
   if (idx > -1) characters[idx] = { ...characters[idx], ...data };
  } else {
   characters.push({ id: cryptoId(), ...data });
  }
  closeModal();
  render();
 });

 // ---- Guardar / cargar como archivo JSON ----
 document.getElementById('btnExport').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(characters, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'personajes-dnd.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
 });

 document.getElementById('fileImport').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
   try {
    const parsed = JSON.parse(evt.target.result);
    if (!Array.isArray(parsed)) throw new Error('El JSON debe contener una lista de personajes.');
    characters = parsed.map(c => ({
     id: c.id || cryptoId(),
     name: c.name || 'Sin nombre',
     klass: c.klass || '',
     hp: Number(c.hp) || 0,
     hpMax: Number(c.hpMax) || 1,
     ca: Number(c.ca) || 10,
     str: Number(c.str) || 10,
     int: Number(c.int) || 10,
     con: Number(c.con) || 10,
     cha: Number(c.cha) || 10,
     status: statusByKey(c.status).key,
    }));
    render();
   } catch (err) {
    alert('No se pudo leer el archivo: ' + err.message);
   }
   e.target.value = '';
  };
  reader.readAsText(file);
 });

 render();
})();
