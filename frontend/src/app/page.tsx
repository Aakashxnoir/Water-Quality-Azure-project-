"use client";

import React, { useState, useEffect, useCallback } from "react";
import WaterVisualizer from "../components/WaterVisualizer";

interface RegionData {
  region: string;
  pH: number;
  turbidity: number;
  tds: number;
  temperature: number;
  dissolved_salts: number;
  water_quality: string;
}

interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  importances: Record<string, number>;
}

const FALLBACK_REGIONS: RegionData[] = [
  { region: "Adyar", pH: 7.12, turbidity: 12.32, tds: 1203.92, temperature: 28.75, dissolved_salts: 1074.49, water_quality: "Poor" },
  { region: "Anna Nagar", pH: 8.85, turbidity: 5.26, tds: 458.33, temperature: 29.87, dissolved_salts: 343.91, water_quality: "Poor" },
  { region: "Velachery", pH: 8.20, turbidity: 2.37, tds: 207.18, temperature: 32.29, dissolved_salts: 165.63, water_quality: "Good" },
  { region: "Guindy", pH: 7.80, turbidity: 10.58, tds: 1260.10, temperature: 28.60, dissolved_salts: 957.90, water_quality: "Poor" },
  { region: "T. Nagar", pH: 6.47, turbidity: 7.16, tds: 1118.91, temperature: 27.54, dissolved_salts: 846.98, water_quality: "Poor" },
  { region: "Mylapore", pH: 6.47, turbidity: 2.71, tds: 1147.71, temperature: 29.03, dissolved_salts: 811.86, water_quality: "Poor" },
  { region: "Thiruvanmiyur", pH: 6.17, turbidity: 7.93, tds: 1202.65, temperature: 28.13, dissolved_salts: 988.47, water_quality: "Poor" },
  { region: "Besant Nagar", pH: 8.60, turbidity: 1.48, tds: 296.26, temperature: 33.51, dissolved_salts: 237.17, water_quality: "Poor" },
  { region: "Nungambakkam", pH: 7.80, turbidity: 13.73, tds: 666.01, temperature: 32.66, dissolved_salts: 473.06, water_quality: "Poor" },
  { region: "Alwarpet", pH: 8.12, turbidity: 4.62, tds: 350.63, temperature: 31.43, dissolved_salts: 264.98, water_quality: "Good" },
  { region: "Saidapet", pH: 6.06, turbidity: 10.28, tds: 1322.03, temperature: 33.10, dissolved_salts: 1165.57, water_quality: "Poor" },
  { region: "Tambaram", pH: 8.91, turbidity: 5.36, tds: 1010.29, temperature: 32.63, dissolved_salts: 755.61, water_quality: "Poor" },
  { region: "Chromepet", pH: 8.50, turbidity: 8.28, tds: 630.17, temperature: 28.31, dissolved_salts: 459.38, water_quality: "Moderate" },
  { region: "Pallavaram", pH: 6.64, turbidity: 8.65, tds: 282.63, temperature: 33.25, dissolved_salts: 225.51, water_quality: "Moderate" },
  { region: "Thandalam", pH: 6.55, turbidity: 3.59, tds: 604.28, temperature: 30.78, dissolved_salts: 542.12, water_quality: "Moderate" },
  { region: "Poonamallee", pH: 6.55, turbidity: 14.57, tds: 622.74, temperature: 32.65, dissolved_salts: 466.07, water_quality: "Poor" },
  { region: "Porur", pH: 6.91, turbidity: 11.85, tds: 1148.49, temperature: 33.27, dissolved_salts: 958.33, water_quality: "Poor" },
  { region: "Maduravoyal", pH: 7.57, turbidity: 14.15, tds: 1028.82, temperature: 29.23, dissolved_salts: 876.89, water_quality: "Poor" },
  { region: "Koyambedu", pH: 7.30, turbidity: 13.53, tds: 1353.38, temperature: 27.77, dissolved_salts: 1011.69, water_quality: "Poor" },
  { region: "Vadapalani", pH: 6.87, turbidity: 9.37, tds: 813.88, temperature: 28.60, dissolved_salts: 688.25, water_quality: "Moderate" },
  { region: "Ashok Nagar", pH: 7.84, turbidity: 13.91, tds: 355.47, temperature: 29.99, dissolved_salts: 274.98, water_quality: "Poor" },
  { region: "K.K. Nagar", pH: 6.42, turbidity: 2.24, tds: 1127.22, temperature: 32.73, dissolved_salts: 931.60, water_quality: "Poor" },
  { region: "Kodambakkam", pH: 6.88, turbidity: 3.74, tds: 1189.02, temperature: 33.03, dissolved_salts: 982.97, water_quality: "Moderate" },
  { region: "Egmore", pH: 7.10, turbidity: 1.63, tds: 929.66, temperature: 27.05, dissolved_salts: 750.38, water_quality: "Moderate" },
  { region: "Chetpet", pH: 7.37, turbidity: 5.55, tds: 1202.26, temperature: 30.58, dissolved_salts: 863.29, water_quality: "Moderate" },
  { region: "Kilpauk", pH: 8.36, turbidity: 6.44, tds: 841.93, temperature: 29.92, dissolved_salts: 730.00, water_quality: "Moderate" },
  { region: "Perambur", pH: 6.60, turbidity: 4.80, tds: 879.55, temperature: 28.55, dissolved_salts: 672.11, water_quality: "Moderate" },
  { region: "Kolathur", pH: 7.54, turbidity: 12.60, tds: 755.80, temperature: 27.84, dissolved_salts: 557.25, water_quality: "Poor" },
  { region: "Villivakkam", pH: 7.78, turbidity: 5.99, tds: 233.04, temperature: 29.36, dissolved_salts: 165.03, water_quality: "Moderate" },
  { region: "Ambattur", pH: 6.14, turbidity: 4.93, tds: 340.26, temperature: 33.60, dissolved_salts: 278.39, water_quality: "Poor" },
  { region: "Avadi", pH: 7.82, turbidity: 8.60, tds: 240.86, temperature: 29.26, dissolved_salts: 201.24, water_quality: "Moderate" },
  { region: "Red Hills", pH: 6.51, turbidity: 2.97, tds: 1027.33, temperature: 30.63, dissolved_salts: 722.54, water_quality: "Moderate" },
  { region: "Ennore", pH: 6.20, turbidity: 12.23, tds: 608.66, temperature: 31.92, dissolved_salts: 488.40, water_quality: "Poor" },
  { region: "Tiruvottiyur", pH: 8.85, turbidity: 2.04, tds: 861.14, temperature: 29.55, dissolved_salts: 641.81, water_quality: "Poor" },
  { region: "Royapuram", pH: 8.90, turbidity: 14.82, tds: 1379.84, temperature: 33.80, dissolved_salts: 1143.94, water_quality: "Poor" },
];

const DEFAULT_METRICS: ModelMetrics = {
  accuracy: 0.857,
  precision: 0.806,
  recall: 0.833,
  f1: 0.852,
  importances: {
    "TDS (mg/L)": 0.164,
    "Turbidity (NTU)": 0.278,
    "pH": 0.175,
    "Dissolved Salts (mg/L)": 0.213,
    "Temperature (°C)": 0.170,
  },
};

export default function Home() {
  const [regions, setRegions] = useState<RegionData[]>(FALLBACK_REGIONS);
  const [selectedRegionName, setSelectedRegionName] = useState<string>("Adyar");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Slider states
  const [pH, setPH] = useState<number>(7.12);
  const [turbidity, setTurbidity] = useState<number>(12.32);
  const [tds, setTds] = useState<number>(1203.92);
  const [temperature, setTemperature] = useState<number>(28.75);
  const [dissolvedSalts, setDissolvedSalts] = useState<number>(1074.49);

  // Prediction output states
  const [prediction, setPrediction] = useState<string>("Poor");
  const [probabilities, setProbabilities] = useState<Record<string, number>>({
    Good: 0.0,
    Moderate: 0.03,
    Poor: 0.97,
  });
  const [giniImpurity, setGiniImpurity] = useState<number>(0.058);

  const [metrics, setMetrics] = useState<ModelMetrics>(DEFAULT_METRICS);
  const [backendStatus, setBackendStatus] = useState<string>("INITIALIZING");

  // Load regions and metrics from backend
  useEffect(() => {
    const initData = async () => {
      try {
        const regionsRes = await fetch("http://localhost:8000/regions");
        if (regionsRes.ok) {
          const regionsData = await regionsRes.json();
          setRegions(regionsData);
        }

        const metricsRes = await fetch("http://localhost:8000/metrics");
        if (metricsRes.ok) {
          const metricsData = await metricsRes.json();
          setMetrics(metricsData);
        }
        setBackendStatus("ONLINE");
      } catch (err) {
        console.warn("Backend offline. Fallback resources loaded.");
        setBackendStatus("OFFLINE // USING CLIENT-SIDE SIMULATION");
      }
    };

    initData();
  }, []);

  // Set inputs when selected region changes
  const handleSelectRegion = (regionName: string) => {
    const found = regions.find((r) => r.region === regionName);
    if (found) {
      setSelectedRegionName(regionName);
      setPH(found.pH);
      setTurbidity(found.turbidity);
      setTds(found.tds);
      setTemperature(found.temperature);
      setDissolvedSalts(found.dissolved_salts);
    }
  };

  // Perform prediction request
  const runPrediction = useCallback(async (params: {
    pH: number;
    turbidity: number;
    tds: number;
    temperature: number;
    dissolved_salts: number;
  }) => {
    try {
      const res = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        setPrediction(data.prediction);
        setProbabilities(data.probabilities);
        setGiniImpurity(data.gini_impurity);
      } else {
        throw new Error("Prediction call failed");
      }
    } catch (_) {
      // Client-side fallback heuristics when server is offline
      let pred = "Poor";
      let pGood = 0.0;
      let pMod = 0.05;
      let pPoor = 0.95;

      const goodPH = params.pH >= 6.5 && params.pH <= 8.5;
      const goodTurb = params.turbidity <= 3.0;
      const goodTds = params.tds <= 350.0;

      const modPH = params.pH >= 6.0 && params.pH <= 9.0;
      const modTurb = params.turbidity <= 8.0;
      const modTds = params.tds <= 900.0;

      if (goodPH && goodTurb && goodTds) {
        pred = "Good";
        pGood = 0.88;
        pMod = 0.10;
        pPoor = 0.02;
      } else if (modPH && modTurb && modTds) {
        pred = "Moderate";
        pGood = 0.15;
        pMod = 0.70;
        pPoor = 0.15;
      } else {
        // High limits trigger Poor, calculate realistic probabilities
        const totalBadFactor = 
          (params.tds > 1000 ? 0.3 : 0) + 
          (params.turbidity > 10 ? 0.3 : 0) + 
          (params.pH < 6.5 || params.pH > 8.5 ? 0.2 : 0);
        
        pPoor = Math.min(0.98, 0.6 + totalBadFactor);
        pMod = Math.max(0.01, 1.0 - pPoor - 0.01);
        pGood = 0.01;
      }

      const gini = 1.0 - (pGood**2 + pMod**2 + pPoor**2);
      
      setPrediction(pred);
      setProbabilities({ Good: pGood, Moderate: pMod, Poor: pPoor });
      setGiniImpurity(gini);
    }
  }, []);

  // Update prediction on slider changes
  useEffect(() => {
    runPrediction({
      pH,
      turbidity,
      tds,
      temperature,
      dissolved_salts: dissolvedSalts,
    });
  }, [pH, turbidity, tds, temperature, dissolvedSalts, runPrediction]);

  // Reset parameters to active region defaults
  const handleReset = () => {
    handleSelectRegion(selectedRegionName);
  };

  // Filter regions based on search
  const filteredRegions = regions.filter((r) =>
    r.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col flex-1 h-screen overflow-hidden digital-grid">
      {/* HEADER SECTION */}
      <header className="border-b border-[var(--border-medium)] px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between bg-black z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-white animate-pulse" />
          <h1 className="text-xl font-bold tracking-widest text-white uppercase">
            Antigravity // Water Quality Engine
          </h1>
        </div>
        <div className="text-[10px] text-[var(--text-secondary)] font-mono flex flex-wrap gap-x-6 gap-y-1 mt-2 md:mt-0">
          <div>
            STATUS: <span className={backendStatus.includes("ONLINE") ? "text-good font-bold" : "text-amber-500 font-bold"}>{backendStatus}</span>
          </div>
          <div>MODEL: RANDOM FOREST [N=100]</div>
          <div>CHALLENGE: CHENNAI AQUIFERS</div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* COLUMN 1: SYSTEM NODES (REGIONS LIST) */}
        <section className="w-full md:w-80 border-r border-[var(--border-medium)] flex flex-col bg-black overflow-hidden">
          <div className="p-4 border-b border-[var(--border-medium)]">
            <div className="text-xs text-[var(--text-secondary)] mb-2 uppercase tracking-wider">
              System Nodes ({filteredRegions.length} / {regions.length})
            </div>
            <input
              type="text"
              placeholder="Search Region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-[var(--border-medium)] px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-white transition-colors placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredRegions.map((r) => {
              const isSelected = r.region === selectedRegionName;
              return (
                <button
                  key={r.region}
                  onClick={() => handleSelectRegion(r.region)}
                  className={`w-full text-left px-4 py-3 border-b border-[var(--border-light)] font-mono text-xs flex justify-between items-center transition-all ${
                    isSelected
                      ? "bg-white text-black font-bold"
                      : "hover:bg-[#070707] text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="uppercase">{r.region}</span>
                  <span
                    className={`text-[9px] uppercase ${
                      isSelected
                        ? "text-black"
                        : r.water_quality === "Good"
                        ? "text-good font-bold"
                        : r.water_quality === "Poor"
                        ? "text-poor font-bold"
                        : "text-white"
                    }`}
                  >
                    {r.water_quality}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* COLUMN 2: 3D VISUALIZER & RESULTS PANEL */}
        <section className="flex-1 border-r border-[var(--border-medium)] bg-black flex flex-col relative overflow-hidden">
          {/* WebGL Canvas Background */}
          <div className="flex-1 relative min-h-[300px]">
            <WaterVisualizer
              prediction={prediction}
              giniImpurity={giniImpurity}
              pH={pH}
              turbidity={turbidity}
              tds={tds}
              temperature={temperature}
              dissolvedSalts={dissolvedSalts}
            />

            {/* Diagnostic Diagnostic HUD Overlay */}
            <div className="absolute top-6 left-6 pointer-events-none font-mono">
              <div className="text-[10px] text-[var(--text-secondary)] uppercase">Telemetry Diagnostic Graph</div>
              <div className="text-xs text-[var(--text-muted)]">Radar & Profile Mesh</div>
            </div>

            {/* Impurity Shift Stats Overlay */}
            <div className="absolute bottom-6 left-6 pointer-events-none font-mono flex flex-col gap-1">
              <div className="text-[10px] text-[var(--text-secondary)] uppercase">Impurity Vector</div>
              <div className="text-xl font-bold flex items-baseline gap-2">
                {giniImpurity.toFixed(4)}
                <span className="text-[10px] text-[var(--text-muted)]">GINI INDEX</span>
              </div>
            </div>

            {/* Prediction HUD Center/Right */}
            <div className="absolute top-6 right-6 font-mono text-right p-4 bg-black/60 border border-[var(--border-light)] backdrop-blur-md min-w-[200px]">
              <div className="text-[10px] text-[var(--text-secondary)] uppercase">Ensemble Classification</div>
              <div
                className={`text-3xl font-black uppercase mt-1 tracking-tighter ${
                  prediction === "Good"
                    ? "text-good"
                    : prediction === "Poor"
                    ? "text-poor"
                    : "text-white"
                }`}
              >
                {prediction}
              </div>
              
              <div className="mt-4 pt-4 border-t border-[var(--border-light)] flex flex-col gap-2">
                {/* Confidence Bar chart */}
                {Object.entries(probabilities).map(([label, val]) => {
                  const percent = Math.round(val * 100);
                  const isPrediction = label === prediction;
                  return (
                    <div key={label} className="text-left">
                      <div className="flex justify-between text-[9px] text-[var(--text-secondary)]">
                        <span className={isPrediction ? "text-white font-bold" : ""}>{label}</span>
                        <span>{percent}%</span>
                      </div>
                      <div className="w-full bg-[#111] h-1.5 mt-0.5 relative">
                        <div
                          className={`h-full transition-all duration-300 ${
                            label === "Good"
                              ? "bg-[var(--color-good)]"
                              : label === "Poor"
                              ? "bg-[var(--color-poor)]"
                              : "bg-white"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* COLUMN 3: TELEMETRY CONTROLS */}
        <section className="w-full md:w-96 flex flex-col bg-[#050505] overflow-y-auto">
          <div className="p-6 border-b border-[var(--border-medium)] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-white">Telemetry Panel</h2>
              <p className="text-[9px] text-[var(--text-secondary)] font-mono uppercase mt-1">
                Node Input Override: <span className="text-white">{selectedRegionName}</span>
              </p>
            </div>
            <button
              onClick={handleReset}
              className="px-3 py-1 bg-[#1a1a1a] hover:bg-white hover:text-black border border-[var(--border-medium)] transition-all font-mono text-[9px] uppercase font-bold"
            >
              Reset
            </button>
          </div>

          <div className="p-6 flex flex-col gap-6 font-mono">
            {/* Slider: pH */}
            <div className="flex flex-col">
              <div className="flex justify-between text-[11px] uppercase text-[var(--text-secondary)]">
                <span>pH level</span>
                <span className="text-white font-bold">{pH.toFixed(2)}</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)] flex justify-between mt-0.5">
                <span>Bound: 0.00 - 14.00</span>
                <span>Weight: {(metrics.importances["pH"] * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="5.0"
                max="10.0"
                step="0.01"
                value={pH}
                onChange={(e) => setPH(parseFloat(e.target.value))}
                className="mt-3"
              />
            </div>

            {/* Slider: Turbidity */}
            <div className="flex flex-col">
              <div className="flex justify-between text-[11px] uppercase text-[var(--text-secondary)]">
                <span>Turbidity</span>
                <span className="text-white font-bold">{turbidity.toFixed(2)} NTU</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)] flex justify-between mt-0.5">
                <span>Bound: 0.00 - 20.00</span>
                <span>Weight: {(metrics.importances["Turbidity (NTU)"] * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="16.0"
                step="0.01"
                value={turbidity}
                onChange={(e) => setTurbidity(parseFloat(e.target.value))}
                className="mt-3"
              />
            </div>

            {/* Slider: TDS */}
            <div className="flex flex-col">
              <div className="flex justify-between text-[11px] uppercase text-[var(--text-secondary)]">
                <span>TDS</span>
                <span className="text-white font-bold">{Math.round(tds)} mg/L</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)] flex justify-between mt-0.5">
                <span>Bound: 100 - 1500</span>
                <span>Weight: {(metrics.importances["TDS (mg/L)"] * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="100"
                max="1500"
                step="1"
                value={tds}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setTds(val);
                  // Update dissolved salts proportionally (they are highly correlated)
                  setDissolvedSalts(Math.min(val, Math.round(val * 0.85)));
                }}
                className="mt-3"
              />
            </div>

            {/* Slider: Dissolved Salts */}
            <div className="flex flex-col">
              <div className="flex justify-between text-[11px] uppercase text-[var(--text-secondary)]">
                <span>Dissolved Salts</span>
                <span className="text-white font-bold">{Math.round(dissolvedSalts)} mg/L</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)] flex justify-between mt-0.5">
                <span>Bound: 100 - 1500</span>
                <span>Weight: {(metrics.importances["Dissolved Salts (mg/L)"] * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="100"
                max="1500"
                step="1"
                value={dissolvedSalts}
                onChange={(e) => setDissolvedSalts(parseFloat(e.target.value))}
                className="mt-3"
              />
            </div>

            {/* Slider: Temperature */}
            <div className="flex flex-col">
              <div className="flex justify-between text-[11px] uppercase text-[var(--text-secondary)]">
                <span>Temperature</span>
                <span className="text-white font-bold">{temperature.toFixed(1)} °C</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)] flex justify-between mt-0.5">
                <span>Bound: 20.0 - 40.0</span>
                <span>Weight: {(metrics.importances["Temperature (°C)"] * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="25.0"
                max="36.0"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="mt-3"
              />
            </div>
          </div>

          {/* SYSTEM STATS CARD */}
          <div className="p-6 border-t border-[var(--border-medium)] bg-black font-mono text-[9px] text-[var(--text-secondary)] flex flex-col gap-2 mt-auto">
            <div className="text-xs uppercase text-white font-bold mb-1 tracking-wider">Classification Analytics</div>
            <div className="flex justify-between">
              <span>GLOBAL ENGINE ACCURACY:</span>
              <span className="text-white font-bold">{(metrics.accuracy * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>MACRO PRECISION:</span>
              <span className="text-white font-bold">{(metrics.precision * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>MACRO RECALL:</span>
              <span className="text-white font-bold">{(metrics.recall * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>F1 WEIGHTED:</span>
              <span className="text-white font-bold">{(metrics.f1 * 100).toFixed(1)}%</span>
            </div>
            
            <div className="mt-4 pt-4 border-t border-[var(--border-light)] text-[8px] text-[var(--text-muted)] uppercase tracking-tight text-center">
              DEPLOYED COMPONENT // CODES:{" "}
              <a href="https://vnyl.in" target="_blank" rel="noreferrer" className="underline hover:text-white">VNYL.IN</a> //{" "}
              <a href="https://rityatra.in" target="_blank" rel="noreferrer" className="underline hover:text-white">RITYATRA.IN</a> //{" "}
              <a href="https://rmchri.in" target="_blank" rel="noreferrer" className="underline hover:text-white">RMCHRI.IN</a>
            </div>
          </div>
        </section>
        
      </main>
    </div>
  );
}
