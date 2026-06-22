from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np
import pickle
import os

app = FastAPI(title="Antigravity Water Quality ML API")

# Enable CORS for Next.js app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model pickle
model_path = "model.pkl"
model_data = None

if os.path.exists(model_path):
    try:
        with open(model_path, "rb") as f:
            model_data = pickle.load(f)
    except Exception as e:
        print(f"Error loading model: {e}")
else:
    print("Warning: model.pkl not found. Please run train_model.py first.")

class PredictRequest(BaseModel):
    pH: float = Field(..., description="pH level of the water")
    turbidity: float = Field(..., description="Turbidity in NTU")
    tds: float = Field(..., description="Total Dissolved Solids in mg/L")
    temperature: float = Field(..., description="Temperature in °C")
    dissolved_salts: float = Field(..., description="Dissolved Salts in mg/L")

class PredictResponse(BaseModel):
    prediction: str
    probabilities: dict
    gini_impurity: float

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model_data is not None}

@app.get("/metrics")
def get_metrics():
    if not model_data:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {
        "accuracy": model_data["metrics"]["accuracy"],
        "precision": model_data["metrics"]["precision"],
        "recall": model_data["metrics"]["recall"],
        "f1": model_data["metrics"]["f1"],
        "importances": model_data["importances"]
    }

@app.get("/regions")
def get_regions():
    csv_path = "chennai_water_quality_dataset.csv"
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=404, detail="Dataset CSV file not found")
    
    try:
        df = pd.read_csv(csv_path)
        # Rename columns to standardized keys for easier JSON consumption
        df_renamed = df.rename(columns={
            "Region (Chennai)": "region",
            "pH": "pH",
            "Turbidity (NTU)": "turbidity",
            "TDS (mg/L)": "tds",
            "Temperature (°C)": "temperature",
            "Dissolved Salts (mg/L)": "dissolved_salts",
            "Water Quality": "water_quality"
        })
        
        # Replace NaN with None
        df_renamed = df_renamed.fillna(np.nan).replace([np.nan], [None])
        return df_renamed.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading dataset: {str(e)}")

@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest):
    if not model_data:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    clf = model_data["model"]
    feature_names = model_data["features"]
    classes = model_data["classes"]
    
    # Input data array aligned with model features
    # features: ['pH', 'Turbidity (NTU)', 'TDS (mg/L)', 'Temperature (°C)', 'Dissolved Salts (mg/L)']
    input_df = pd.DataFrame([{
        'pH': payload.pH,
        'Turbidity (NTU)': payload.turbidity,
        'TDS (mg/L)': payload.tds,
        'Temperature (°C)': payload.temperature,
        'Dissolved Salts (mg/L)': payload.dissolved_salts
    }])
    
    try:
        # Get class prediction
        pred_class = clf.predict(input_df)[0]
        
        # Get prediction probabilities
        probs = clf.predict_proba(input_df)[0]
        probs_dict = {classes[i]: float(probs[i]) for i in range(len(classes))}
        
        # Calculate Gini impurity of the prediction distribution
        # Gini = 1 - sum(p_i^2)
        gini = 1.0 - sum(p**2 for p in probs)
        
        return PredictResponse(
            prediction=str(pred_class),
            probabilities=probs_dict,
            gini_impurity=float(gini)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
