// SisTraM-ML · dashboard.js

// Cargar Chart.js desde CDN dinámicamente
const script = document.createElement('script');
script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
script.onload = initDashboard;
document.head.appendChild(script);

const tramitesMock = [
  { exp: 'EXP-2026-00128', tipo: 'Licencia de Funcionamiento', nombre: 'Carlos Mendoza Flores', area: 'Desarrollo Económico', score: 78, prioridad: 'Alta', estado: 'En Evaluación', fecha: '12/05/2026' },
  { exp: 'EXP-2026-00131', tipo: 'Permiso de Construcción', nombre: 'Lucía Vargas Sánchez', area: 'Obras y Urbanismo', score: 91, prioridad: 'Crítica', estado: 'Observado', fecha: '14/05/2026' },
  { exp: 'EXP-2026-00135', tipo: 'Certificado de Residencia', nombre: 'Pedro Alvarado Ríos', area: 'Registro Civil', score: 35, prioridad: 'Normal', estado: 'Finalizado', fecha: '20/05/2026' },
  { exp: 'EXP-2026-00140', tipo: 'Trámite Tributario', nombre: 'Ana Torres Calderón', area: 'Rentas Municipales', score: 45, prioridad: 'Normal', estado: 'Recibido', fecha: '22/05/2026' },
  { exp: 'EXP-2026-00143', tipo: 'Reclamo Ciudadano', nombre: 'José Ríos Palacios', area: 'Defensoría del Ciudadano', score: 62, prioridad: 'Media', estado: 'En Evaluación', fecha: '24/05/2026' },
  { exp: 'EXP-2026-00147', tipo: 'Certificado de Posesión', nombre: 'Rosa Díaz Huamán', area: 'Titulación y Catastro', score: 55, prioridad: 'Media', estado: 'Recibido', fecha: '25/05/2026' },
  { exp: 'EXP-2026-00150', tipo: 'Licencia de Funcionamiento', nombre: 'Miguel Castro Vera', area: 'Desarrollo Económico', score: 82, prioridad: 'Alta', estado: 'Aprobado', fecha: '26/05/2026' },
  { exp: 'EXP-2026-00153', tipo: 'Permiso de Construcción', nombre: 'Elena Flores Núñez', area: 'Obras y Urbanismo', score: 88, prioridad: 'Alta', estado: 'En Evaluación', fecha: '27/05/2026' },
  { exp: 'EXP-2026-00156', tipo: 'Reclamo Ciudadano', nombre: 'Roberto Soto Lima', area: 'Defensoría del Ciudadano', score: 70, prioridad: 'Alta', estado: 'Finalizado', fecha: '28/05/2026' },
  { exp: 'EXP-2026-00159', tipo: 'Certificado de Residencia', nombre: 'Carmen López Vega', area: 'Registro Civil', score: 30, prioridad: 'Normal', estado: 'Aprobado', fecha: '29/05/2026' },
];

// Unir con localStorage
function getTramites() {
  const guardados = JSON.parse(localStorage.getItem('tramites') || '[]').map(t => ({
    exp: t.codigo,
    tipo: t.tipo,
    nombre: t.nombre,
    area: t.area,
    score: t.score || 50,
    prioridad: t.score >= 80 ? 'Alta' : t.score >= 60 ? 'Media' : 'Normal',
    estado: t.estado,
    fecha: t.fecha ? t.fecha.split(' ')[0] : '—'
  }));
  return [...guardados, ...tramitesMock];
}

let todosLosTramites = [];
let chartTipos, chartEstados, chartTendencia;

function initDashboard() {
  todosLosTramites = getTramites();

  animarKPIs();
  renderTabla(todosLosTramites);
  renderCharts();
  animarRings();
}

function animarKPIs() {
  const total = todosLosTramites.length;
  const activos = todosLosTramites.filter(t => t.estado === 'En Evaluación' || t.estado === 'Recibido').length;
  const finalizados = todosLosTramites.filter(t => t.estado === 'Finalizado' || t.estado === 'Aprobado').length;

  animarContador('k-total', total);
  animarContador('k-activos', activos);
  animarContador('k-resueltos', finalizados);
  animarTexto('k-tiempo', '6d');
  animarTexto('k-accuracy', '87%');
  animarContador('k-nps', 64);
}

function animarContador(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 30);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 40);
}

function animarTexto(id, val) {
  const el = document.getElementById(id);
  if (!el) return;
  setTimeout(() => { el.textContent = val; }, 600);
}

function renderCharts() {
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = 'Sora, sans-serif';

  // Tipos de trámites
  const tiposCount = {};
  todosLosTramites.forEach(t => {
    tiposCount[t.tipo] = (tiposCount[t.tipo] || 0) + 1;
  });

  const ctxTipos = document.getElementById('chart-tipos');
  if (ctxTipos) {
    chartTipos = new Chart(ctxTipos, {
      type: 'bar',
      data: {
        labels: Object.keys(tiposCount).map(k => k.length > 20 ? k.substring(0, 20) + '…' : k),
        datasets: [{
          label: 'Trámites',
          data: Object.values(tiposCount),
          backgroundColor: ['#3b82f6','#06b6d4','#8b5cf6','#10b981','#f59e0b','#ef4444'],
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { stepSize: 1 } },
          x: { grid: { display: false } }
        }
      }
    });
    ctxTipos.parentElement.style.height = '220px';
  }

  // Estados (donut)
  const estadosCount = {};
  todosLosTramites.forEach(t => {
    estadosCount[t.estado] = (estadosCount[t.estado] || 0) + 1;
  });

  const estadoColors = {
    'Recibido': '#3b82f6',
    'En Evaluación': '#f59e0b',
    'Aprobado': '#10b981',
    'Observado': '#f97316',
    'Finalizado': '#64748b'
  };

  const ctxEstados = document.getElementById('chart-estados');
  if (ctxEstados) {
    chartEstados = new Chart(ctxEstados, {
      type: 'doughnut',
      data: {
        labels: Object.keys(estadosCount),
        datasets: [{
          data: Object.values(estadosCount),
          backgroundColor: Object.keys(estadosCount).map(k => estadoColors[k] || '#888'),
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        cutout: '70%',
        plugins: { legend: { display: false } }
      }
    });
    ctxEstados.style.maxWidth = '180px';

    // Leyenda manual
    const legend = document.getElementById('donut-legend');
    if (legend) {
      legend.innerHTML = Object.keys(estadosCount).map(k => `
        <div class="legend-item">
          <div class="legend-dot" style="background:${estadoColors[k] || '#888'}"></div>
          <span>${k}: <strong>${estadosCount[k]}</strong></span>
        </div>
      `).join('');
    }
  }

  // Tendencia (línea)
  const dias = ['17/05', '18/05', '19/05', '20/05', '21/05', '22/05', '23/05', '24/05', '25/05', '26/05', '27/05', '28/05', '29/05', '30/05'];
  const registros = [3, 5, 2, 7, 4, 6, 8, 5, 9, 11, 7, 8, 10, 12];
  const resueltos = [2, 3, 2, 5, 3, 5, 6, 4, 7, 8, 6, 7, 8, 9];

  const ctxTend = document.getElementById('chart-tendencia');
  if (ctxTend) {
    chartTendencia = new Chart(ctxTend, {
      type: 'line',
      data: {
        labels: dias,
        datasets: [
          {
            label: 'Registrados',
            data: registros,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            fill: true, tension: 0.4, pointRadius: 3
          },
          {
            label: 'Resueltos',
            data: resueltos,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.08)',
            fill: true, tension: 0.4, pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { usePointStyle: true, padding: 20, font: { size: 12 } }
          }
        },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { stepSize: 2 } },
          x: { grid: { display: false } }
        }
      }
    });
    ctxTend.parentElement.style.height = '220px';
  }
}

function animarRings() {
  const metricas = [
    { id: 'ring-fill-accuracy', val: 87, valId: 'val-accuracy' },
    { id: 'ring-fill-precision', val: 83, valId: 'val-precision' },
    { id: 'ring-fill-recall', val: 81, valId: 'val-recall' },
    { id: 'ring-fill-f1', val: 82, valId: 'val-f1' }
  ];

  metricas.forEach(m => {
    const ring = document.getElementById(m.id);
    if (!ring) return;
    const circunferencia = 201; // 2 * pi * r (r=32)
    const offset = circunferencia - (m.val / 100) * circunferencia;
    setTimeout(() => {
      ring.style.transition = 'stroke-dashoffset 1.2s ease';
      ring.style.strokeDashoffset = offset;
    }, 400);
  });
}

function filtrarTabla() {
  const estado = document.getElementById('filtro-estado').value;
  const filtrado = estado
    ? todosLosTramites.filter(t => t.estado === estado)
    : todosLosTramites;
  renderTabla(filtrado);
}

function renderTabla(data) {
  const tbody = document.getElementById('tabla-body');
  if (!tbody) return;

  const estadoClases = {
    'Recibido': 'recibido',
    'En Evaluación': 'evaluacion',
    'Aprobado': 'aprobado',
    'Observado': 'observado',
    'Finalizado': 'finalizado'
  };

  tbody.innerHTML = data.map(t => {
    const scoreClass = t.score >= 80 ? 'hi' : t.score >= 60 ? 'md' : 'lo';
    const estadoCls = estadoClases[t.estado] || '';
    const prioColor = t.prioridad === 'Crítica' || t.prioridad === 'Alta' ? '#ef4444' :
                      t.prioridad === 'Media' ? '#f59e0b' : '#10b981';
    return `
      <tr>
        <td><code style="color:var(--accent);font-size:0.78rem">${t.exp}</code></td>
        <td>${t.tipo}</td>
        <td>${t.nombre}</td>
        <td style="color:var(--text2)">${t.area}</td>
        <td><span class="score-pill ${scoreClass}">${t.score}%</span></td>
        <td><span class="prioridad-badge" style="background:${prioColor}22;color:${prioColor}">${t.prioridad}</span></td>
        <td><span class="estado-badge ${estadoCls}" style="font-size:0.75rem;padding:0.2rem 0.7rem">${t.estado}</span></td>
        <td style="color:var(--text3);font-size:0.78rem">${t.fecha}</td>
      </tr>
    `;
  }).join('');
}
