// SisTraM-ML · registro.js

const tramiteData = {
  licencia: {
    label: 'Licencia de Funcionamiento',
    area: 'Desarrollo Económico',
    tiempo: '5-7 días hábiles',
    score: 78,
    info: 'Para licencias de funcionamiento necesitás: DNI del titular, RUC activo, plano de ubicación, declaración jurada de compatibilidad de uso y comprobante de pago de tasas municipales.',
    docs: [
      'DNI del titular o representante legal',
      'Ficha RUC (vigente)',
      'Plano de ubicación y distribución del local',
      'Declaración jurada de compatibilidad de uso',
      'Comprobante de pago de tasas (S/ 128.00)',
      'Contrato de arrendamiento o título de propiedad'
    ]
  },
  construccion: {
    label: 'Permiso de Construcción',
    area: 'Obras y Urbanismo',
    tiempo: '10-15 días hábiles',
    score: 91,
    info: 'Trámite de alta complejidad técnica. Requiere planos firmados por ingeniero o arquitecto habilitado y aprobación de INDECI cuando aplique.',
    docs: [
      'Título de propiedad o contrato de posesión',
      'Planos arquitectónicos (3 juegos firmados)',
      'Memoria descriptiva del proyecto',
      'Estudio de impacto vial (si aplica)',
      'Comprobante de pago de tasas municipales',
      'Certificado de parámetros urbanísticos'
    ]
  },
  residencia: {
    label: 'Certificado de Residencia',
    area: 'Registro Civil',
    tiempo: '1 día hábil',
    score: 35,
    info: 'Trámite de baja complejidad. Solo necesitás presentar tu DNI con domicilio en la jurisdicción municipal.',
    docs: [
      'DNI vigente con domicilio en Yau',
      'Recibo de agua, luz o teléfono (último mes)',
      'Comprobante de pago de tasa (S/ 5.00)'
    ]
  },
  reclamo: {
    label: 'Reclamo Ciudadano',
    area: 'Defensoría del Ciudadano',
    tiempo: '3-5 días hábiles',
    score: 62,
    info: 'Tu reclamo será derivado al área correspondiente. Describí con detalle el problema, la fecha en que ocurrió y los datos del funcionario o servicio involucrado.',
    docs: [
      'DNI del reclamante',
      'Descripción detallada del reclamo',
      'Medios probatorios (fotos, documentos, etc.)',
      'Resoluciones o documentos previos relacionados (si existen)'
    ]
  },
  tributario: {
    label: 'Trámite Tributario',
    area: 'Rentas Municipales',
    tiempo: '1-2 días hábiles',
    score: 45,
    info: 'Para fraccionamientos, rectificación de autoevalúo, devolución de pagos o consultas de deuda. Tené a mano tu código de contribuyente.',
    docs: [
      'DNI del contribuyente',
      'Código de contribuyente municipal',
      'Declaración de autoevalúo anterior (si aplica)',
      'Comprobantes de pago previos'
    ]
  },
  posesion: {
    label: 'Certificado de Posesión',
    area: 'Titulación y Catastro',
    tiempo: '3-5 días hábiles',
    score: 55,
    info: 'Para predios sin título formal. El área de catastro realizará una visita de verificación antes de emitir el certificado.',
    docs: [
      'DNI del solicitante',
      'Declaración jurada de posesión',
      'Plano croquis del predio (si existe)',
      'Testimonios de vecinos (2 mínimo)',
      'Comprobante de pago de tasa (S/ 25.00)'
    ]
  }
};

function actualizarInfo(tipo) {
  const box = document.getElementById('tramite-info');
  const text = document.getElementById('tramite-info-text');
  const docsEl = document.getElementById('docs-required');

  const mlClasif = document.getElementById('ml-clasificacion');
  const mlArea = document.getElementById('ml-area');
  const mlTiempo = document.getElementById('ml-tiempo');
  const mlScoreFill = document.getElementById('ml-score-fill');
  const mlScoreVal = document.getElementById('ml-score-val');

  if (!tipo || !tramiteData[tipo]) {
    box.classList.add('hidden');
    mlClasif.textContent = '—';
    mlArea.textContent = '—';
    mlTiempo.textContent = '—';
    mlScoreFill.style.width = '0%';
    mlScoreVal.textContent = '0%';
    docsEl.innerHTML = '<li>Seleccioná un tipo de trámite para ver los documentos necesarios.</li>';
    return;
  }

  const d = tramiteData[tipo];

  box.classList.remove('hidden');
  text.textContent = d.info;

  // ML preview animado
  mlClasif.textContent = '⏳ Analizando...';
  mlArea.textContent = '⏳ Calculando...';
  mlTiempo.textContent = '⏳ Estimando...';

  setTimeout(() => {
    mlClasif.textContent = d.label;
    mlArea.textContent = d.area;
    mlTiempo.textContent = d.tiempo;
    mlScoreFill.style.width = d.score + '%';
    mlScoreVal.textContent = d.score + '%';
  }, 700);

  docsEl.innerHTML = d.docs.map(doc => `<li>${doc}</li>`).join('');
}

function buscarCiudadano(dni) {
  // Simulación de autocompletado por DNI (modo demo)
  const demos = {
    '12345678': 'Juan Pérez García',
    '87654321': 'María López Ríos',
    '11223344': 'Carlos Mendoza Flores'
  };
  if (demos[dni]) {
    document.getElementById('nombre').value = demos[dni];
  }
}

// Upload de archivos
let archivos = [];

function handleFiles(files) {
  Array.from(files).forEach(file => {
    if (file.size > 5 * 1024 * 1024) {
      alert(`El archivo "${file.name}" supera el límite de 5 MB.`);
      return;
    }
    archivos.push(file);
    renderFileList();
  });
}

function renderFileList() {
  const list = document.getElementById('fileList');
  list.innerHTML = archivos.map((f, i) => `
    <div class="file-item">
      <span>📎 ${f.name} <span style="color:var(--text3)">(${(f.size/1024).toFixed(0)} KB)</span></span>
      <span class="file-remove" onclick="removeFile(${i})">✕</span>
    </div>
  `).join('');
}

function removeFile(idx) {
  archivos.splice(idx, 1);
  renderFileList();
}

function dragOver(e) {
  e.preventDefault();
  document.getElementById('uploadZone').style.borderColor = 'var(--primary)';
}

function dropFile(e) {
  e.preventDefault();
  document.getElementById('uploadZone').style.borderColor = '';
  handleFiles(e.dataTransfer.files);
}

function generarCodigo() {
  const year = new Date().getFullYear();
  const num = String(Math.floor(Math.random() * 99999)).padStart(5, '0');
  return `EXP-${year}-${num}`;
}

function registrarTramite() {
  const nombre = document.getElementById('nombre').value.trim();
  const dni = document.getElementById('dni').value.trim();
  const email = document.getElementById('email').value.trim();
  const telefono = document.getElementById('telefono').value.trim();
  const tipo = document.getElementById('tipo_tramite').value;
  const descripcion = document.getElementById('descripcion').value.trim();

  if (!nombre || !dni || !email || !tipo || !descripcion) {
    alert('Por favor completá todos los campos obligatorios (*).');
    return;
  }

  const btn = document.getElementById('btn-text');
  btn.textContent = '🤖 Procesando con IA...';

  setTimeout(() => {
    const codigo = generarCodigo();
    document.getElementById('modal-expediente').textContent = codigo;

    // Guardar en localStorage para demo de seguimiento
    const tramites = JSON.parse(localStorage.getItem('tramites') || '[]');
    const d = tramiteData[tipo];
    tramites.push({
      codigo,
      tipo: d.label,
      nombre,
      dni,
      email,
      telefono,
      descripcion,
      area: d.area,
      score: d.score,
      fecha: new Date().toLocaleString('es-PE'),
      estado: 'Recibido',
      historial: [
        { estado: 'Recibido', fecha: new Date().toLocaleString('es-PE'), obs: 'Solicitud ingresada al sistema. Motor ML asignó prioridad automáticamente.' }
      ],
      notificaciones: [
        { canal: 'email', msg: 'Tu trámite fue recibido con el código ' + codigo, fecha: new Date().toLocaleString('es-PE'), ok: true }
      ]
    });
    localStorage.setItem('tramites', JSON.stringify(tramites));

    document.getElementById('modal-success').classList.remove('hidden');
    btn.textContent = '🚀 Registrar Trámite con IA';
  }, 2000);
}

function closeModal() {
  document.getElementById('modal-success').classList.add('hidden');
  // Reset form
  document.querySelectorAll('.form-input').forEach(el => el.value = '');
  archivos = [];
  renderFileList();
  actualizarInfo('');
}
