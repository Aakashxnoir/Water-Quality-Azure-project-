# Antigravity: Water Quality Analytics Engine

## 1. Executive Summary
The Antigravity system is a predictive analytics engine designed to evaluate multi-parameter environmental data across 35 regions in Chennai. It provides real-time telemetry and safety diagnostics to classify aquifer water quality into three tiers: Good, Moderate, and Poor.

## 2. System Architecture
The platform operates on a decoupled, high-performance architecture:
*   **Machine Learning Pipeline:** Built using Python and Scikit-Learn to process environmental datasets and train the classification engine.
*   **Backend API:** A FastAPI microservice that ingests sensor payloads and returns probabilistic classifications alongside Gini impurity metrics.
*   **Frontend Dashboard:** A Next.js and React-based interface featuring a cinematic, brutalist aesthetic. It visualizes data streams via interactive Telemetry Bar Graphs mapping live inputs against safe threshold bounds.

## 3. Mathematical Foundations
The engine utilizes a **Random Forest Classifier** ($T=100$ estimators) to mitigate overfitting and accurately interpret environmental noise. 

At each node, the algorithm identifies optimal feature splits by minimizing the **Gini Impurity**, calculated as:
$$Gini = 1 - \sum_{i=1}^{C} (p_i)^2$$

The final classification relies on the ensemble mode aggregation:
$$\hat{Y} = \text{argmax}_{c \in C} \sum_{t=1}^{T} I(h_t(x) = c)$$

## 4. Feature Engineering & Importance
The model continuously evaluates five core parameters. The learned impact weights are:
*   **Turbidity (NTU):** 27.8% (Suspended particulates)
*   **Dissolved Salts (mg/L):** 21.3% (Derived correlation feature)
*   **pH:** 17.5% (Logarithmic scale of acidity)
*   **Temperature (°C):** 17.0% (Baseline thermal measurement)
*   **Total Dissolved Solids (TDS):** 16.4%

## 5. Model Performance Metrics
Evaluated on an 80/20 train-test split, the production model demonstrates high precision:
*   **Global Accuracy:** 85.7%
*   **Macro Precision:** 80.6%
*   **Macro Recall:** 83.3%
*   **F1-Score (Weighted):** 85.2%

## 6. Deployment Strategy
The module is packaged as a scalable API ready for immediate integration into the broader ecosystem, empowering platforms like Vnyl.in, Rityatra.in, and RMCHRI.in with automated environmental monitoring and empathetic data transparency.
