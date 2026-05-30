"""
SisTraM-ML · Motor de Machine Learning
Municipalidad Provincial de Yau
SENATI PIAD-528 · Jose Fernando Jefferson Baldera Zapata

Algoritmo principal: Random Forest Classifier
Librería: scikit-learn
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, classification_report, confusion_matrix
)
import pickle
import warnings
warnings.filterwarnings('ignore')

# ─────────────────────────────────────────────────────────
# 1. GENERACIÓN DE DATOS HISTÓRICOS SIMULADOS
# ─────────────────────────────────────────────────────────

np.random.seed(42)
N = 2000  # Dataset mínimo viable

tipos = [
    'Licencia de Funcionamiento',
    'Permiso de Construcción',
    'Certificado de Residencia',
    'Reclamo Ciudadano',
    'Trámite Tributario',
    'Certificado de Posesión'
]

areas = {
    'Licencia de Funcionamiento': 'Desarrollo Económico',
    'Permiso de Construcción':    'Obras y Urbanismo',
    'Certificado de Residencia':  'Registro Civil',
    'Reclamo Ciudadano':          'Defensoría del Ciudadano',
    'Trámite Tributario':         'Rentas Municipales',
    'Certificado de Posesión':    'Titulación y Catastro'
}

# Parámetros de tiempo de atención por tipo (días, media, std)
tiempos_base = {
    'Licencia de Funcionamiento': (15, 6),
    'Permiso de Construcción':    (35, 12),
    'Certificado de Residencia':  (2,  1),
    'Reclamo Ciudadano':          (10, 4),
    'Trámite Tributario':         (4,  2),
    'Certificado de Posesión':    (10, 4)
}

data = []
for i in range(N):
    tipo = np.random.choice(tipos, p=[0.25, 0.15, 0.30, 0.10, 0.12, 0.08])
    mu, sigma = tiempos_base[tipo]
    tiempo_atencion = max(1, int(np.random.normal(mu, sigma)))
    num_observaciones = np.random.poisson(1.5 if tipo in ['Licencia de Funcionamiento', 'Permiso de Construcción'] else 0.5)
    docs_completos = np.random.choice([0, 1], p=[0.25, 0.75])
    urgencia_ciudadano = np.random.choice([0, 1, 2], p=[0.55, 0.30, 0.15])  # 0=normal, 1=urgente, 2=crítico
    
    # Calcular nivel de prioridad (etiqueta target)
    # Lógica basada en: tipo, tiempo, observaciones, urgencia
    score = 0
    if tipo == 'Permiso de Construcción': score += 3
    elif tipo == 'Licencia de Funcionamiento': score += 2
    elif tipo == 'Reclamo Ciudadano': score += 2
    elif tipo == 'Certificado de Posesión': score += 1
    
    score += urgencia_ciudadano * 2
    score += num_observaciones
    if not docs_completos: score += 1
    if tiempo_atencion > 20: score += 2
    elif tiempo_atencion > 10: score += 1
    
    if score >= 7:   prioridad = 'Critica'
    elif score >= 4: prioridad = 'Alta'
    elif score >= 2: prioridad = 'Media'
    else:            prioridad = 'Baja'

    data.append({
        'tipo_tramite':       tipo,
        'tiempo_atencion':    tiempo_atencion,
        'num_observaciones':  num_observaciones,
        'docs_completos':     docs_completos,
        'urgencia_ciudadano': urgencia_ciudadano,
        'area_responsable':   areas[tipo],
        'prioridad':          prioridad  # ← variable target
    })

df = pd.DataFrame(data)

print("=" * 60)
print("SisTraM-ML · Dataset de entrenamiento")
print("=" * 60)
print(f"Total de registros: {len(df)}")
print(f"\nDistribución por tipo de trámite:")
print(df['tipo_tramite'].value_counts())
print(f"\nDistribución de prioridades (target):")
print(df['prioridad'].value_counts())

# ─────────────────────────────────────────────────────────
# 2. PREPROCESAMIENTO
# ─────────────────────────────────────────────────────────

le_tipo  = LabelEncoder()
le_area  = LabelEncoder()
le_prior = LabelEncoder()

df['tipo_encoded'] = le_tipo.fit_transform(df['tipo_tramite'])
df['area_encoded'] = le_area.fit_transform(df['area_responsable'])
df['prioridad_encoded'] = le_prior.fit_transform(df['prioridad'])

features = ['tipo_encoded', 'tiempo_atencion', 'num_observaciones',
            'docs_completos', 'urgencia_ciudadano', 'area_encoded']

X = df[features]
y = df['prioridad_encoded']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\nDatos de entrenamiento: {len(X_train)} registros")
print(f"Datos de prueba:        {len(X_test)} registros")

# ─────────────────────────────────────────────────────────
# 3. ENTRENAMIENTO – RANDOM FOREST
# ─────────────────────────────────────────────────────────

print("\n" + "=" * 60)
print("Entrenando modelo Random Forest...")
print("=" * 60)

rf_model = RandomForestClassifier(
    n_estimators=200,      # 200 árboles para mayor precisión
    max_depth=15,
    min_samples_split=5,
    min_samples_leaf=2,
    max_features='sqrt',
    class_weight='balanced',
    random_state=42,
    n_jobs=-1              # Usar todos los núcleos disponibles
)

rf_model.fit(X_train, y_train)
y_pred = rf_model.predict(X_test)

# ─────────────────────────────────────────────────────────
# 4. EVALUACIÓN DE MÉTRICAS
# ─────────────────────────────────────────────────────────

accuracy   = accuracy_score(y_test, y_pred)
precision  = precision_score(y_test, y_pred, average='weighted', zero_division=0)
recall_val = recall_score(y_test, y_pred, average='weighted', zero_division=0)
f1         = f1_score(y_test, y_pred, average='weighted', zero_division=0)

cv_scores = cross_val_score(rf_model, X, y, cv=5, scoring='accuracy')

print(f"\n{'Métrica':<25} {'Valor':>10} {'Objetivo':>12}")
print("-" * 50)
print(f"{'Accuracy':<25} {accuracy:>10.2%} {'≥ 85%':>12}")
print(f"{'Precision (weighted)':<25} {precision:>10.2%} {'≥ 80%':>12}")
print(f"{'Recall (weighted)':<25} {recall_val:>10.2%} {'≥ 80%':>12}")
print(f"{'F1-Score (weighted)':<25} {f1:>10.2%} {'≥ 82%':>12}")
print(f"{'CV Accuracy (5-fold)':<25} {cv_scores.mean():>10.2%} {'± ' + f'{cv_scores.std():.2%}':>12}")

print(f"\nReporte completo por clase:")
print(classification_report(
    y_test, y_pred,
    target_names=le_prior.classes_,
    zero_division=0
))

# ─────────────────────────────────────────────────────────
# 5. IMPORTANCIA DE VARIABLES
# ─────────────────────────────────────────────────────────

importancias = pd.Series(
    rf_model.feature_importances_,
    index=features
).sort_values(ascending=False)

print("Importancia de variables:")
for feat, imp in importancias.items():
    bar = '█' * int(imp * 40)
    print(f"  {feat:<25} {bar} {imp:.3f}")

# ─────────────────────────────────────────────────────────
# 6. FUNCIÓN DE PREDICCIÓN
# ─────────────────────────────────────────────────────────

def predecir_prioridad(tipo_tramite, tiempo_estimado, num_obs, docs_ok, urgencia):
    """
    Predice la prioridad de un trámite dado.
    
    Args:
        tipo_tramite (str):      Tipo de trámite (ej. 'Licencia de Funcionamiento')
        tiempo_estimado (int):   Tiempo estimado de atención en días
        num_obs (int):           Número de observaciones previas
        docs_ok (int):           1 si documentación completa, 0 si no
        urgencia (int):          0=normal, 1=urgente, 2=crítico
    
    Returns:
        dict: prioridad, score de confianza, probabilidades
    """
    try:
        tipo_enc  = le_tipo.transform([tipo_tramite])[0]
        area_name = areas.get(tipo_tramite, 'General')
        area_enc  = le_area.transform([area_name])[0]
    except ValueError:
        return {'error': f'Tipo de trámite no reconocido: {tipo_tramite}'}

    X_new = pd.DataFrame([{
        'tipo_encoded':       tipo_enc,
        'tiempo_atencion':    tiempo_estimado,
        'num_observaciones':  num_obs,
        'docs_completos':     docs_ok,
        'urgencia_ciudadano': urgencia,
        'area_encoded':       area_enc
    }])

    pred_encoded = rf_model.predict(X_new)[0]
    probs = rf_model.predict_proba(X_new)[0]
    prioridad = le_prior.inverse_transform([pred_encoded])[0]

    return {
        'prioridad': prioridad,
        'confianza': f"{max(probs):.1%}",
        'score': round(max(probs) * 100, 2),
        'probabilidades': {
            cls: f"{prob:.1%}"
            for cls, prob in zip(le_prior.classes_, probs)
        },
        'area_asignada': areas.get(tipo_tramite, 'General')
    }

# ─────────────────────────────────────────────────────────
# 7. EJEMPLOS DE PREDICCIÓN
# ─────────────────────────────────────────────────────────

print("\n" + "=" * 60)
print("Ejemplos de predicción en tiempo real")
print("=" * 60)

casos_prueba = [
    ("Licencia de Funcionamiento", 20, 2, 1, 1),
    ("Permiso de Construcción",    35, 3, 0, 2),
    ("Certificado de Residencia",   2, 0, 1, 0),
    ("Reclamo Ciudadano",          10, 1, 1, 2),
    ("Trámite Tributario",          4, 0, 1, 0),
]

for caso in casos_prueba:
    resultado = predecir_prioridad(*caso)
    print(f"\nTrámite: {caso[0]}")
    print(f"  Urgencia declarada: {['Normal', 'Urgente', 'Crítico'][caso[4]]}")
    print(f"  Prioridad ML:       {resultado['prioridad']}")
    print(f"  Confianza:          {resultado['confianza']}")
    print(f"  Área asignada:      {resultado['area_asignada']}")

# ─────────────────────────────────────────────────────────
# 8. GUARDAR MODELO
# ─────────────────────────────────────────────────────────

modelo_data = {
    'model':    rf_model,
    'le_tipo':  le_tipo,
    'le_area':  le_area,
    'le_prior': le_prior,
    'features': features,
    'areas':    areas,
    'metricas': {
        'accuracy':  round(accuracy, 4),
        'precision': round(precision, 4),
        'recall':    round(recall_val, 4),
        'f1':        round(f1, 4)
    }
}

with open('modelo_rf.pkl', 'wb') as f:
    pickle.dump(modelo_data, f)

print("\n" + "=" * 60)
print("✅ Modelo guardado exitosamente en: modelo_rf.pkl")
print(f"   Accuracy final: {accuracy:.2%}")
print(f"   F1-Score final: {f1:.2%}")
print("=" * 60)
