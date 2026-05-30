# SisTraM-ML
## Sistema Inteligente de Gestión de Trámites con Machine Learning
### Municipalidad Provincial de Yau

**SENATI · PIAD-528 · Taller de Desarrollo de Aplicaciones con Machine Learning**  
**Estudiante:** Jose Fernando Jefferson Baldera Zapata  
**Carrera:** Tecnologías de la Información – Desarrollo de Software Fullstack  

---

## Estructura del proyecto

```
proyecto_piad528/
├── docs/
│   └── PIAD528_TF_Jefferson.docx   ← Documento de <Word>
│
├── web/                             ← Portal web del sistema
│   ├── index.html                   ← Página principal
│   ├── registro.html                ← Formulario de registro de trámite
│   ├── seguimiento.html             ← Consulta de estado
│   ├── dashboard.html               ← Panel ML con métricas
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── main.js
│       ├── registro.js
│       ├── seguimiento.js
│       └── dashboard.js
│
├── ml/
│   └── modelo_ml.py                 ← Entrenamiento Random Forest
│
├── backend/
│   └── app.py                       ← API REST Flask
│
└── database/
    └── sistram_ml.sql               ← Esquema MySQL + datos demo
```

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML5, CSS3, JavaScript, Bootstrap 5 |
| Backend | Python 3.11+, Flask |
| ML | Scikit-Learn (Random Forest), Pandas, NumPy |
| Base de datos | MySQL 8.x |
| Notificaciones | Twilio (SMS/WhatsApp), SMTP |

---

## Cómo usar el portal web

1. Abrir `web/index.html` en el navegador.
2. Navegar a **Registrar Trámite** y completar el formulario.
3. El sistema simula la predicción ML y genera un código de expediente.
4. En **Seguimiento**, usar los códigos demo:
   - `EXP-2026-00128` → En Evaluación
   - `EXP-2026-00131` → Observado
   - `EXP-2026-00135` → Finalizado
5. En **Panel ML** se visualizan métricas, gráficas y tabla de trámites.

---

## Cómo ejecutar el modelo ML

```bash
# Instalar dependencias
pip install scikit-learn pandas numpy flask flask-cors

# Entrenar el modelo
cd ml/
python modelo_ml.py

# Iniciar el backend
cd ../backend/
python app.py
```

---

## Cómo importar la base de datos

```sql
-- En MySQL Workbench o phpMyAdmin:
SOURCE database/sistram_ml.sql;
```

---

## Métricas del modelo (Random Forest)

| Métrica | Valor | Objetivo |
|---------|-------|----------|
| Accuracy | ≥ 87% | ≥ 85% |
| Precision | ≥ 83% | ≥ 80% |
| Recall | ≥ 81% | ≥ 80% |
| F1-Score | ≥ 82% | ≥ 82% |

---

*© 2026 · SisTraM-ML · Municipalidad Provincial de Yau*
