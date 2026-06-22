# Antigravity: Water Quality Analytical Engine & Deployment Specification

## 1. Executive Summary
This document outlines the technical specifications, mathematical foundations, and deployment architecture for the Antigravity Water Quality model. The system evaluates multiparameter environmental data across 35 regions to classify water safety thresholds.

---

## 2. Mathematical Foundations

The classification engine relies on a Random Forest ensemble, utilizing multiple decision trees to mitigate overfitting and improve generalization on environmental noise.

### 2.1 Decision Criteria (Gini Impurity)
At each node, the algorithm determines the optimal feature split by minimizing the Gini Impurity, calculated as:
$$Gini = 1 - \sum_{i=1}^{C} (p_i)^2$$
Where $p_i$ represents the probability of a sample belonging to class $i$ (Good, Moderate, Poor) at a given node.

### 2.2 Ensemble Aggregation
The final classification is derived from the mode of all individual tree predictions:
$$\hat{Y} = rg\max_{c \in C} \sum_{t=1}^{T} I(h_t(x) = c)$$
Where $T$ is the total number of trees ($T=100$), $h_t(x)$ is the prediction of the $t$-th tree, and $I$ is the indicator function.

---

## 3. Data Dictionary & Feature Engineering

*   **pH:** Logarithmic scale of acidity/alkalinity. Standard operational bounds: 6.5 - 8.5.
*   **Turbidity (NTU):** Nephelometric Turbidity Units measuring suspended particulates.
*   **TDS (mg/L):** Total Dissolved Solids.
*   **Temperature (°C):** Baseline thermal measurement.
*   **Dissolved Salts (mg/L):** Derived feature highly correlated with TDS.

---

## 4. Model Performance & Metrics

Based on the 80/20 train-test split, the model demonstrates the following evaluation metrics on the validation set:

| Metric | Score |
| :--- | :--- |
| **Global Accuracy** | 85.7% |
| **Macro Precision** | 80.6% |
| **Macro Recall** | 83.3% |
| **F1-Score (Weighted)** | 85.2% |

---

## 5. Deployment & Integration Architecture

### Backend: Machine Learning API
*   **Framework:** FastAPI for high-performance, asynchronous endpoints serving the pickled Random Forest model.
*   **Routing:** Endpoints to ingest JSON payloads containing sensor data and return probabilistic classifications.

### Frontend: UI/UX & Visualization
*   **Framework:** Next.js integrated with TypeScript for a modular, scalable architecture.
*   **Design Language:** A brutalist, high-end cinematic aesthetic. The interface will feature a monochromatic black primary palette to reduce cognitive load, utilizing high-contrast red and green accents strictly to indicate hazardous (Poor) or optimal (Good) water quality anomalies.
*   **Interactive Elements:** Incorporate Three.js and GSAP for kinetic typography and physics-based UI elements, specifically for a 3D WebGL-powered data slider that visualizes the Gini impurity shifts in real-time as users manipulate parameters.

### Documentation & Portfolio
This module is packaged for immediate integration into the broader ecosystem alongside existing infrastructure like Vnyl.in, Rityatra.in, and RMCHRI.in.
