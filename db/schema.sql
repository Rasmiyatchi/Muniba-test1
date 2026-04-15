-- ArthroVision AI Database Schema
-- PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mrn VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    sex CHAR(1) CHECK (sex IN ('M', 'F', 'O')),
    disease_duration_years NUMERIC(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clinical_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    assessment_date DATE NOT NULL,
    pain_level INTEGER CHECK (pain_level BETWEEN 0 AND 10),
    morning_stiffness_minutes INTEGER,
    joint_swelling_count INTEGER,
    functional_limitations_score NUMERIC(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hand_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES clinical_assessments(id),
    capture_date TIMESTAMP WITH TIME ZONE NOT NULL,
    view_type VARCHAR(20) CHECK (view_type IN ('DORSAL', 'PALMAR', 'CLENCHED_FIST', 'LATERAL')),
    s3_key VARCHAR(255) NOT NULL,
    quality_score NUMERIC(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES clinical_assessments(id),
    prediction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    global_larsen_score NUMERIC(4, 2) NOT NULL,
    progression_probability NUMERIC(4, 3) NOT NULL,
    risk_classification VARCHAR(20) CHECK (risk_classification IN ('Low', 'Moderate', 'High')),
    model_version VARCHAR(50) NOT NULL,
    raw_output JSONB
);

CREATE TABLE joint_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_id UUID REFERENCES ai_predictions(id) ON DELETE CASCADE,
    joint_type VARCHAR(10) CHECK (joint_type IN ('MCP', 'PIP', 'DIP', 'WRIST')),
    digit_index INTEGER CHECK (digit_index BETWEEN 1 AND 5),
    larsen_score NUMERIC(4, 2) NOT NULL,
    subluxation_angle NUMERIC(5, 2),
    ulnar_deviation_angle NUMERIC(5, 2)
);

-- Indexes for performance
CREATE INDEX idx_patients_mrn ON patients(mrn);
CREATE INDEX idx_clinical_assessments_patient_id ON clinical_assessments(patient_id);
CREATE INDEX idx_hand_images_patient_id ON hand_images(patient_id);
CREATE INDEX idx_ai_predictions_patient_id ON ai_predictions(patient_id);
CREATE INDEX idx_joint_scores_prediction_id ON joint_scores(prediction_id);
