-- =====================================================
-- SisTraM-ML · Base de Datos MySQL
-- Municipalidad Provincial de Yau
-- SENATI PIAD-528
-- =====================================================

CREATE DATABASE IF NOT EXISTS sistram_ml
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sistram_ml;

-- ─── TABLA: usuarios ─────────────────────────────────
CREATE TABLE usuarios (
  id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
  dni             VARCHAR(12)  NOT NULL UNIQUE,
  nombre          VARCHAR(150) NOT NULL,
  email           VARCHAR(100) NOT NULL UNIQUE,
  telefono        VARCHAR(15),
  rol             ENUM('ciudadano','operador','admin') NOT NULL DEFAULT 'ciudadano',
  password_hash   VARCHAR(255),
  fecha_registro  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  activo          TINYINT(1)   NOT NULL DEFAULT 1,
  INDEX idx_dni   (dni),
  INDEX idx_email (email)
) ENGINE=InnoDB;

-- ─── TABLA: tramites ─────────────────────────────────
CREATE TABLE tramites (
  id_tramite        INT AUTO_INCREMENT PRIMARY KEY,
  codigo_expediente VARCHAR(20)  NOT NULL UNIQUE,
  id_usuario        INT          NOT NULL,
  tipo_tramite      VARCHAR(100) NOT NULL,
  descripcion       TEXT         NOT NULL,
  estado            ENUM('Recibido','En Evaluación','Aprobado','Observado','Finalizado')
                    NOT NULL DEFAULT 'Recibido',
  prioridad_ml      ENUM('Baja','Media','Alta','Critica') DEFAULT 'Media',
  score_ml          DECIMAL(5,4) COMMENT 'Score de confianza del modelo (0-1)',
  area_asignada     VARCHAR(100),
  id_operador       INT          COMMENT 'Operador responsable',
  urgencia          TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '0=Normal,1=Urgente,2=Critico',
  observaciones_cnt TINYINT      NOT NULL DEFAULT 0,
  docs_completos    TINYINT(1)   NOT NULL DEFAULT 0,
  canal_notif       VARCHAR(50)  COMMENT 'email,sms,whatsapp',
  fecha_ingreso     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_resolucion  DATETIME     NULL,
  FOREIGN KEY (id_usuario)  REFERENCES usuarios(id_usuario) ON DELETE RESTRICT,
  FOREIGN KEY (id_operador) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
  INDEX idx_codigo  (codigo_expediente),
  INDEX idx_estado  (estado),
  INDEX idx_prioridad (prioridad_ml),
  INDEX idx_fecha   (fecha_ingreso)
) ENGINE=InnoDB;

-- ─── TABLA: documentos ───────────────────────────────
CREATE TABLE documentos (
  id_documento  INT AUTO_INCREMENT PRIMARY KEY,
  id_tramite    INT          NOT NULL,
  nombre_archivo VARCHAR(255) NOT NULL,
  ruta_archivo  VARCHAR(500) NOT NULL,
  tipo_mime     VARCHAR(100),
  tamano_kb     INT,
  verificado    TINYINT(1)   NOT NULL DEFAULT 0,
  fecha_subida  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_tramite) REFERENCES tramites(id_tramite) ON DELETE CASCADE,
  INDEX idx_tramite (id_tramite)
) ENGINE=InnoDB;

-- ─── TABLA: predicciones_ml ──────────────────────────
CREATE TABLE predicciones_ml (
  id_prediccion   INT AUTO_INCREMENT PRIMARY KEY,
  id_tramite      INT          NOT NULL,
  algoritmo       VARCHAR(50)  NOT NULL DEFAULT 'RandomForest',
  version_modelo  VARCHAR(20)  DEFAULT '1.0',
  score_confianza DECIMAL(5,4) NOT NULL COMMENT 'Probabilidad máxima (0-1)',
  prioridad_pred  ENUM('Baja','Media','Alta','Critica') NOT NULL,
  tipo_pred       VARCHAR(100) COMMENT 'Tipo de trámite predicho',
  area_pred       VARCHAR(100) COMMENT 'Área predicha',
  features_json   JSON         COMMENT 'Features usados en la predicción',
  correcta        TINYINT(1)   NULL COMMENT 'NULL=sin feedback, 1=correcta, 0=incorrecta',
  fecha_pred      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_tramite) REFERENCES tramites(id_tramite) ON DELETE CASCADE,
  INDEX idx_tramite (id_tramite),
  INDEX idx_fecha   (fecha_pred)
) ENGINE=InnoDB;

-- ─── TABLA: notificaciones ───────────────────────────
CREATE TABLE notificaciones (
  id_notif      INT AUTO_INCREMENT PRIMARY KEY,
  id_tramite    INT          NOT NULL,
  canal         ENUM('email','sms','whatsapp') NOT NULL,
  destinatario  VARCHAR(200) NOT NULL COMMENT 'Email, teléfono o ID de WhatsApp',
  asunto        VARCHAR(255),
  mensaje       TEXT         NOT NULL,
  estado_envio  ENUM('pendiente','enviado','fallido') NOT NULL DEFAULT 'pendiente',
  proveedor     VARCHAR(50)  COMMENT 'SMTP, Twilio, WhatsApp Business API',
  id_externo    VARCHAR(100) COMMENT 'ID de mensaje del proveedor',
  intentos      TINYINT      NOT NULL DEFAULT 0,
  error_msg     TEXT         NULL,
  fecha_intento DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_envio   DATETIME     NULL,
  FOREIGN KEY (id_tramite) REFERENCES tramites(id_tramite) ON DELETE CASCADE,
  INDEX idx_tramite (id_tramite),
  INDEX idx_estado  (estado_envio)
) ENGINE=InnoDB;

-- ─── TABLA: historial_estados ────────────────────────
CREATE TABLE historial_estados (
  id_historial    INT AUTO_INCREMENT PRIMARY KEY,
  id_tramite      INT          NOT NULL,
  estado_anterior ENUM('Recibido','En Evaluación','Aprobado','Observado','Finalizado') NULL,
  estado_nuevo    ENUM('Recibido','En Evaluación','Aprobado','Observado','Finalizado') NOT NULL,
  id_usuario      INT          COMMENT 'Quien realizó el cambio',
  observacion     TEXT         COMMENT 'Motivo u observación del cambio',
  fecha_cambio    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_tramite)  REFERENCES tramites(id_tramite)  ON DELETE CASCADE,
  FOREIGN KEY (id_usuario)  REFERENCES usuarios(id_usuario)  ON DELETE SET NULL,
  INDEX idx_tramite (id_tramite),
  INDEX idx_fecha   (fecha_cambio)
) ENGINE=InnoDB;

-- ─── DATOS DEMO ──────────────────────────────────────

INSERT INTO usuarios (dni, nombre, email, telefono, rol) VALUES
('00000001', 'Administrador Sistema', 'admin@munyau.gob.pe', '074000001', 'admin'),
('00000002', 'Juan Operador Torres',  'operador@munyau.gob.pe', '074000002', 'operador'),
('12345678', 'Carlos Mendoza Flores', 'carlos@example.com', '999111222', 'ciudadano'),
('87654321', 'Lucía Vargas Sánchez',  'lucia@example.com',  '999333444', 'ciudadano'),
('11223344', 'Pedro Alvarado Ríos',   'pedro@example.com',  '999555666', 'ciudadano');

INSERT INTO tramites (codigo_expediente, id_usuario, tipo_tramite, descripcion, estado,
  prioridad_ml, score_ml, area_asignada, urgencia, docs_completos, canal_notif)
VALUES
('EXP-2026-00128', 3, 'Licencia de Funcionamiento',
  'Solicito licencia para bodega de abarrotes en Jr. Lima 245, Yau.',
  'En Evaluación', 'Alta', 0.7800, 'Desarrollo Económico', 1, 1, 'email,whatsapp'),
('EXP-2026-00131', 4, 'Permiso de Construcción',
  'Construcción de vivienda de 2 pisos en Av. Grau 123, Yau.',
  'Observado', 'Critica', 0.9100, 'Obras y Urbanismo', 2, 0, 'email,sms,whatsapp'),
('EXP-2026-00135', 5, 'Certificado de Residencia',
  'Solicito certificado de residencia para tramite bancario.',
  'Finalizado', 'Baja', 0.3500, 'Registro Civil', 0, 1, 'email');

INSERT INTO historial_estados (id_tramite, estado_anterior, estado_nuevo, id_usuario, observacion) VALUES
(1, NULL, 'Recibido', 3, 'Solicitud ingresada. ML asignó score 0.78 — Alta prioridad.'),
(1, 'Recibido', 'En Evaluación', 2, 'Derivado a Desarrollo Económico. Revisor: Lic. Torres.'),
(2, NULL, 'Recibido', 4, 'Solicitud recibida. ML detectó alta complejidad — score 0.91.'),
(2, 'Recibido', 'En Evaluación', 2, 'Revisión técnica iniciada.'),
(2, 'En Evaluación', 'Observado', 2, 'Se requieren 3 juegos de planos firmados. Plazo: 5 días.'),
(3, NULL, 'Recibido', 5, 'Trámite simple. Procesamiento estándar.'),
(3, 'Recibido', 'En Evaluación', 2, 'Verificación en padrón municipal.'),
(3, 'En Evaluación', 'Aprobado', 2, 'Datos verificados correctamente.'),
(3, 'Aprobado', 'Finalizado', 2, 'Certificado CERT-RC-2026-00892 emitido y entregado.');

-- ─── VISTA: resumen por estado ───────────────────────
CREATE VIEW v_resumen_estados AS
SELECT 
  estado,
  COUNT(*) AS total,
  AVG(DATEDIFF(IFNULL(fecha_resolucion, NOW()), fecha_ingreso)) AS dias_promedio,
  AVG(score_ml) AS score_promedio
FROM tramites
GROUP BY estado;

-- ─── VISTA: trámites con predicción ML ───────────────
CREATE VIEW v_tramites_ml AS
SELECT 
  t.codigo_expediente,
  t.tipo_tramite,
  u.nombre AS ciudadano,
  t.area_asignada,
  t.estado,
  t.prioridad_ml,
  ROUND(t.score_ml * 100, 1) AS score_pct,
  t.fecha_ingreso,
  DATEDIFF(NOW(), t.fecha_ingreso) AS dias_transcurridos
FROM tramites t
JOIN usuarios u ON t.id_usuario = u.id_usuario
ORDER BY t.score_ml DESC, t.fecha_ingreso ASC;
