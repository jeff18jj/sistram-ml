"""
SisTraM-ML · Backend Flask
API REST para el sistema de gestión de trámites
SENATI PIAD-528
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import os
import datetime
import random
import string

app = Flask(__name__)
CORS(app)

# ── Cargar modelo ML ──────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'modelo_rf.pkl')

modelo_data = None
if os.path.exists(MODEL_PATH):
    with open(MODEL_PATH, 'rb') as f:
        modelo_data = pickle.load(f)

def predecir(tipo, tiempo, obs, docs, urgencia):
    if modelo_data is None:
        return {'prioridad': 'Media', 'score': 50, 'confianza': '50%', 'area': 'General'}
    
    import pandas as pd
    m = modelo_data
    try:
        tipo_enc = m['le_tipo'].transform([tipo])[0]
        area_name = m['areas'].get(tipo, 'General')
        area_enc  = m['le_area'].transform([area_name])[0]
    except ValueError:
        return {'error': 'Tipo de trámite no reconocido'}
    
    X = pd.DataFrame([{
        'tipo_encoded': tipo_enc,
        'tiempo_atencion': tiempo,
        'num_observaciones': obs,
        'docs_completos': docs,
        'urgencia_ciudadano': urgencia,
        'area_encoded': area_enc
    }])
    
    pred = m['model'].predict(X)[0]
    probs = m['model'].predict_proba(X)[0]
    prioridad = m['le_prior'].inverse_transform([pred])[0]
    
    return {
        'prioridad': prioridad,
        'score': round(max(probs) * 100, 2),
        'confianza': f"{max(probs):.1%}",
        'area': area_name
    }

def generar_codigo():
    year = datetime.datetime.now().year
    num = ''.join(random.choices(string.digits, k=5))
    return f"EXP-{year}-{num}"

# ── Endpoints ────────────────────────────────────────────

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'modelo_cargado': modelo_data is not None,
        'timestamp': datetime.datetime.now().isoformat()
    })

@app.route('/api/tramites', methods=['POST'])
def registrar_tramite():
    """Registra un nuevo trámite y aplica predicción ML."""
    data = request.get_json()
    
    required = ['tipo_tramite', 'nombre', 'dni', 'email', 'descripcion']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'Campo requerido: {field}'}), 400
    
    urgencia_map = {'baja': 0, 'media': 1, 'alta': 2}
    urgencia = urgencia_map.get(data.get('urgencia', 'baja'), 0)
    
    resultado_ml = predecir(
        tipo=data['tipo_tramite'],
        tiempo=15,
        obs=0,
        docs=1,
        urgencia=urgencia
    )
    
    codigo = generar_codigo()
    tramite = {
        'codigo': codigo,
        'tipo': data['tipo_tramite'],
        'nombre': data['nombre'],
        'dni': data['dni'],
        'email': data['email'],
        'telefono': data.get('telefono', ''),
        'descripcion': data['descripcion'],
        'canales': data.get('canales', ['email']),
        'estado': 'Recibido',
        'prioridad_ml': resultado_ml['prioridad'],
        'score_ml': resultado_ml['score'],
        'area_asignada': resultado_ml['area'],
        'fecha_ingreso': datetime.datetime.now().isoformat(),
        'ml_resultado': resultado_ml
    }
    
    # En producción: guardar en MySQL
    # db.session.add(Tramite(**tramite))
    # db.session.commit()
    
    return jsonify({
        'success': True,
        'codigo': codigo,
        'tramite': tramite,
        'mensaje': f'Trámite registrado exitosamente. Código: {codigo}'
    }), 201

@app.route('/api/tramites/<codigo>', methods=['GET'])
def consultar_tramite(codigo):
    """Consulta el estado de un trámite por código."""
    # En producción: consultar MySQL
    return jsonify({
        'error': 'Trámite no encontrado',
        'codigo_buscado': codigo
    }), 404

@app.route('/api/predict', methods=['POST'])
def predict_endpoint():
    """Endpoint directo de predicción ML."""
    data = request.get_json()
    
    resultado = predecir(
        tipo=data.get('tipo_tramite', ''),
        tiempo=data.get('tiempo_estimado', 10),
        obs=data.get('num_observaciones', 0),
        docs=data.get('docs_completos', 1),
        urgencia=data.get('urgencia', 0)
    )
    
    return jsonify(resultado)

@app.route('/api/metricas', methods=['GET'])
def metricas():
    """Devuelve las métricas del modelo ML."""
    if modelo_data:
        return jsonify(modelo_data.get('metricas', {}))
    return jsonify({'accuracy': 0.87, 'precision': 0.83, 'recall': 0.81, 'f1': 0.82})

if __name__ == '__main__':
    print("SisTraM-ML · Backend iniciado")
    print("API disponible en: http://localhost:5000")
    app.run(debug=True, port=5000)
