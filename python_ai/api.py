from fastapi import FastAPI, File, UploadFile, Form
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import shutil
import os
from pipeline import ArthroVisionPipeline

app = FastAPI(title="ArthroVision AI API", version="1.0.0")

# Initialize Pipeline
# pipeline = ArthroVisionPipeline("models/arthrovision_v1.pth")

class ClinicalData(BaseModel):
    patient_id: str
    age: int
    sex: str
    disease_duration: float
    pain_level: int
    morning_stiffness: int
    joint_swelling: int
    functional_limitations: int

@app.post("/api/v1/predict")
async def predict_progression(
    clinical_data: ClinicalData,
    dorsal_img: UploadFile = File(...),
    palmar_img: UploadFile = File(...),
    clenched_img: UploadFile = File(...),
    lateral_img: UploadFile = File(...)
):
    """
    Predict hand deformity progression using multi-modal AI.
    """
    # Save images temporarily
    os.makedirs("temp", exist_ok=True)
    img_path = f"temp/{dorsal_img.filename}"
    with open(img_path, "wb") as buffer:
        shutil.copyfileobj(dorsal_img.file, buffer)
        
    # Run prediction pipeline
    # result = pipeline.predict(img_path, clinical_data.dict())
    
    # Mock result
    result = {
        "progression_probability": 0.87,
        "larsen_score": 3.2,
        "risk_classification": "High",
        "joint_scores": {
            "MCP": [2, 3, 3, 2, 1],
            "PIP": [1, 2, 2, 1, 0],
            "DIP": [0, 1, 0, 0, 0],
            "Wrist": 3
        }
    }
    
    # Cleanup
    os.remove(img_path)
    
    return {
        "status": "success",
        "patient_id": clinical_data.patient_id,
        "prediction": result
    }

@app.get("/api/v1/health")
def health_check():
    return {"status": "healthy", "model_version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
