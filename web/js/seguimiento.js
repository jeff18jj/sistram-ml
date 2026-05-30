// SisTraM-ML · seguimiento.js

const demoTramites = {
  'EXP-2026-00128': {
    codigo: 'EXP-2026-00128',
    tipo: 'Licencia de Funcionamiento',
    nombre: 'Carlos Mendoza Flores',
    area: 'Desarrollo Económico',
    score: 78,
    fecha: '12/05/2026 09:14',
    estado: 'En Evaluación',
    historial: [
      { estado: 'Recibido', fecha: '12/05/2026 09:14', obs: 'Solicitud ingresada. ML asignó score 0.78 — Alta prioridad.' },
      { estado: 'En Evaluación', fecha: '13/05/2026 08:30', obs: 'Expediente derivado al área de Desarrollo Económico. Revisor: Lic. Torres.' }
    ],
    notificaciones: [
      { canal: '📧', msg: 'Tu trámite EXP-2026-00128 fue recibido.', fecha: '12/05/2026 09:15', ok: true },
      { canal: '💬', msg: 'Tu trámite pasó a estado: En Evaluación.', fecha: '13/05/2026 08:31', ok: true }
    ]
  },
  'EXP-2026-00131': {
    codigo: 'EXP-2026-00131',
    tipo: 'Permiso de Construcción',
    nombre: 'Lucía Vargas Sánchez',
    area: 'Obras y Urbanismo',
    score: 91,
    fecha: '14/05/2026 11:02',
    estado: 'Observado',
    historial: [
      { estado: 'Recibido', fecha: '14/05/2026 11:02', obs: 'Solicitud recibida. ML detectó alta complejidad — score 0.91.' },
      { estado: 'En Evaluación', fecha: '15/05/2026 09:00', obs: 'Revisión técnica iniciada por Ing. Castillo.' },
      { estado: 'Observado', fecha: '16/05/2026 14:20', obs: 'Se requieren 3 juegos de planos firmados por arquitecto habilitado. Plazo: 5 días hábiles.' }
    ],
    notificaciones: [
      { canal: '📧', msg: 'Trámite EXP-2026-00131 recibido correctamente.', fecha: '14/05/2026 11:03', ok: true },
      { canal: '📱', msg: 'Tu trámite está en evaluación.', fecha: '15/05/2026 09:01', ok: true },
      { canal: '💬', msg: 'OBSERVADO: Se requieren planos adicionales. Ingresá para ver el detalle.', fecha: '16/05/2026 14:21', ok: true }
    ]
  },
  'EXP-2026-00135': {
    codigo: 'EXP-2026-00135',
    tipo: 'Certificado de Residencia',
    nombre: 'Pedro Alvarado Ríos',
    area: 'Registro Civil',
    score: 35,
    fecha: '20/05/2026 10:45',
    estado: 'Finalizado',
    historial: [
      { estado: 'Recibido', fecha: '20/05/2026 10:45', obs: 'Solicitud simple. ML asignó baja prioridad — procesamiento estándar.' },
      { estado: 'En Evaluación', fecha: '20/05/2026 11:30', obs: 'Verificación de datos en el padrón municipal.' },
      { estado: 'Aprobado', fecha: '20/05/2026 14:00', obs: 'Documentación verificada correctamente.' },
      { estado: 'Finalizado', fecha: '20/05/2026 15:10', obs: 'Certificado emitido y entregado al ciudadano. Número de documento: CERT-RC-2026-00892.' }
    ],
    notificaciones: [
      { canal: '📧', msg: 'Trámite EXP-2026-00135 recibido.', fecha: '20/05/2026 10:46', ok: true },
      { canal: '💬', msg: 'Tu trámite fue APROBADO.', fecha: '20/05/2026 14:01', ok: true },
      { canal: '📧', msg: 'Tu certificado de residencia está LISTO para retirar.', fecha: '20/05/2026 15:11', ok: true }
    ]
  }
};

const estadoConfig = {
  'Recibido':     { clase: 'recibido', icon: '📥', dot: '#3b82f6' },
  'En Evaluación':{ clase: 'evaluacion', icon: '⚙️', dot: '#f59e0b' },
  'Aprobado':     { clase: 'aprobado', icon: '✅', dot: '#10b981' },
  'Observado':    { clase: 'observado', icon: '⚠️', dot: '#f97316' },
  'Finalizado':   { clase: 'finalizado', icon: '🏁', dot: '#64748b' }
};

function buscarTramite() {
  const codigo = document.getElementById('codigo-input').value.trim().toUpperCase();
  if (!codigo) return;
  mostrarTramite(codigo);
}

function cargarDemo(codigo) {
  document.getElementById('codigo-input').value = codigo;
  mostrarTramite(codigo);
}

function mostrarTramite(codigo) {
  const resultado = document.getElementById('resultado');
  const noResult = document.getElementById('no-result');

  // Buscar en localStorage primero, luego en demo
  const guardados = JSON.parse(localStorage.getItem('tramites') || '[]');
  const guardado = guardados.find(t => t.codigo === codigo);
  const t = guardado || demoTramites[codigo];

  if (!t) {
    resultado.classList.add('hidden');
    noResult.classList.remove('hidden');
    return;
  }

  noResult.classList.add('hidden');

  const cfg = estadoConfig[t.estado] || estadoConfig['Recibido'];

  document.getElementById('r-tipo').textContent = t.tipo;
  document.getElementById('r-titulo').textContent = `Trámite: ${t.tipo}`;
  document.getElementById('r-codigo').textContent = t.codigo;
  document.getElementById('r-nombre').textContent = t.nombre;
  document.getElementById('r-area').textContent = t.area;
  document.getElementById('r-fecha').textContent = t.fecha;
  document.getElementById('r-score').textContent = (t.score || 0) + '%';

  // Calcular tiempo transcurrido
  const fechaInicio = new Date(t.fecha.split(' ')[0].split('/').reverse().join('-'));
  const hoy = new Date();
  const diff = Math.floor((hoy - fechaInicio) / (1000 * 60 * 60 * 24));
  document.getElementById('r-tiempo').textContent = diff >= 0 ? `${diff} día(s)` : 'Hoy';

  const estadoBadge = document.getElementById('r-estado-badge');
  estadoBadge.textContent = cfg.icon + ' ' + t.estado;
  estadoBadge.className = 'estado-badge ' + cfg.clase;

  // Timeline
  const timeline = document.getElementById('r-timeline');
  timeline.innerHTML = t.historial.map((h, i) => {
    const c = estadoConfig[h.estado] || estadoConfig['Recibido'];
    const esUltimo = i === t.historial.length - 1;
    return `
      <div class="timeline-item">
        <div class="timeline-dot" style="background:${c.dot}22;border:2px solid ${c.dot}">
          <span style="font-size:0.75rem">${c.icon}</span>
        </div>
        <div class="timeline-text">
          <div class="timeline-estado" style="color:${c.dot}">${h.estado}</div>
          <div class="timeline-fecha">${h.fecha}</div>
          <div class="timeline-obs">${h.obs}</div>
        </div>
      </div>
    `;
  }).join('');

  // Notificaciones
  const notifList = document.getElementById('r-notificaciones');
  notifList.innerHTML = t.notificaciones.map(n => `
    <div class="notif-item">
      <span class="notif-canal">${n.canal}</span>
      <div class="notif-info">
        <div class="notif-msg">${n.msg}</div>
        <div class="notif-fecha">${n.fecha}</div>
      </div>
      <span class="notif-status ${n.ok ? 'ok' : 'fail'}">${n.ok ? '✓ Enviado' : '✗ Fallido'}</span>
    </div>
  `).join('');

  resultado.classList.remove('hidden');
  resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
