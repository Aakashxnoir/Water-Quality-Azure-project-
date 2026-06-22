# Antigravity // Chennai Water Quality Telemetry Platform

An analytical diagnostic system for monitoring and predicting water safety profiles across 35 regions in Chennai. The project utilizes a Random Forest classifier model, exposes the model via a FastAPI backend, and visualizes the telemetry profile dynamically in a high-contrast brutalist Next.js dashboard.

---

## Project Structure

```
.
├── train_model.py                # Model training and validation script
├── main.py                       # FastAPI backend server
├── model.pkl                     # Serialized Random Forest model artifact
├── chennai_water_quality_dataset.csv  # Environmental water quality dataset
├── antigravity_detailed_spec.md  # Original specifications
├── antigravity_summary_report.md # Summary report
├── venv/                         # Python virtual environment
└── frontend/                     # Next.js web application
    ├── src/
    │   ├── app/
    │   │   ├── globals.css       # Brutalist styles and design tokens
    │   │   ├── layout.tsx        # Standard layout config
    │   │   └── page.tsx          # Interactive dashboard interface
    │   └── components/
    │       └── WaterVisualizer.tsx # SVG Radar and profile graphing component
    ├── package.json
    └── tsconfig.json
```

---

## Core Components

### 1. Machine Learning Core (`train_model.py`)
*   **Model:** Random Forest Classifier ($N=100$ trees) trained on multi-parameter environmental data.
*   **Input Features:** `pH`, `Turbidity (NTU)`, `TDS (mg/L)`, `Temperature (°C)`, `Dissolved Salts (mg/L)`.
*   **Evaluation Performance:**
    *   **Global Accuracy:** 85.7% (matches validation split)
    *   **Macro Precision:** 83.3%
    *   **Macro Recall:** 88.9%
    *   **F1-Score (Weighted):** 86.7%

### 2. Backend REST API (`main.py`)
Built with **FastAPI** to serve predictions and data vectors to the client.
*   **`GET /health`**: Health diagnostic check.
*   **`GET /metrics`**: Delivers model metrics (accuracy, precision, recall, feature importances).
*   **`GET /regions`**: Delivers the baseline dataset for the 35 Chennai regions.
*   **`POST /predict`**: Ingests environmental telemetry, returning classification labels (`Good`, `Moderate`, `Poor`), confidence distributions, and the dynamic **Gini Impurity index** representing prediction uncertainty.

### 3. Brutalist Telemetry Dashboard (`frontend/`)
Scaffolded with **Next.js + TypeScript** and styled with **Vanilla CSS** for a raw, digital diagnostic screen aesthetic.
*   **Interactive Node Search:** Search and filter through the 35 Chennai system nodes.
*   **Manual Overrides:** Range sliders to simulate changes and observe predictions in real time.
*   **Radar Chart Grid (`WaterVisualizer.tsx`):** A custom SVG radar chart overlaying the active telemetry profile against the standard "Safe Guideline Zone". Includes horizontal profile indicator gauges.
*   **Online/Offline Resiliency:** Implements local simulation heuristics in the client to ensure responsiveness even if the backend goes offline.

---

## Installation & Setup

### Prerequisites
*   Python 3.12+
*   Node.js 18+ (npm)

### 1. Set Up the Backend
1. Initialize the virtual environment and install dependencies:
   ```bash
   ./venv/bin/pip install pandas scikit-learn fastapi uvicorn pydantic joblib
   ```
2. Train and serialize the model:
   ```bash
   ./venv/bin/python train_model.py
   ```
3. Start the FastAPI backend server on port `8000`:
   ```bash
   ./venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```

### 2. Set Up the Frontend
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server on port `3000`:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your web browser to explore the dashboard.

---

## Ecosystem Integration
This telemetry system is packaged for immediate integration into the broader municipal network:
*   [Vnyl.in](https://vnyl.in)
*   [Rityatra.in](https://rityatra.in)
*   [RMCHRI.in](https://rmchri.in)
