"use client";

import React from "react";

interface WaterVisualizerProps {
  prediction: string;
  giniImpurity: number;
  pH: number;
  turbidity: number;
  tds: number;
  temperature: number;
  dissolvedSalts: number;
}

export default function WaterVisualizer({
  prediction,
  giniImpurity,
  pH,
  turbidity,
  tds,
  temperature,
  dissolvedSalts,
}: WaterVisualizerProps) {

  const getStatus = (label: string, val: number) => {
    if (label === "pH" && (val < 6.5 || val > 8.5)) return { status: "DEV", color: "var(--color-poor)", isWarning: true };
    if (label === "TURB" && val > 5.0) return { status: "HIGH", color: "var(--color-poor)", isWarning: true };
    if (label === "TDS" && val > 500.0) return { status: "HIGH", color: "var(--color-poor)", isWarning: true };
    if (label === "SALTS" && val > 500.0) return { status: "HIGH", color: "var(--color-poor)", isWarning: true };
    if (label === "TEMP" && (val < 25.0 || val > 30.0)) return { status: "WARN", color: "var(--color-moderate)", isWarning: true };
    return { status: "SAFE", color: "var(--color-good)", isWarning: false };
  };

  const chartData = [
    { label: "pH", rawLabel: "pH", val: pH, min: 4, max: 10, safeMin: 6.5, safeMax: 8.5, unit: "" },
    { label: "TURB", rawLabel: "Turbidity", val: turbidity, min: 0, max: 16, safeMin: 0, safeMax: 5.0, unit: "NTU" },
    { label: "TDS", rawLabel: "TDS", val: tds, min: 0, max: 1500, safeMin: 0, safeMax: 500, unit: "mg/L" },
    { label: "SALTS", rawLabel: "Salts", val: dissolvedSalts, min: 0, max: 1500, safeMin: 0, safeMax: 500, unit: "mg/L" },
    { label: "TEMP", rawLabel: "Temp", val: temperature, min: 20, max: 36, safeMin: 25, safeMax: 30, unit: "°C" },
  ];

  const chartWidth = 460;
  const chartHeight = 320;
  const paddingX = 40;
  const paddingY = 50;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingY * 2;
  const barSpacing = usableWidth / chartData.length;
  const barWidth = 36;

  const colorGood = "var(--color-good)";
  const colorPoor = "var(--color-poor)";
  const colorMod = "#ffffff";
  const predictionColor = prediction === "Good" ? colorGood : prediction === "Poor" ? colorPoor : colorMod;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-black font-mono">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
        
        {/* BAR CHART PANEL */}
        <div className="relative w-full max-w-[500px] flex items-center justify-center shrink-0 border border-[var(--border-medium)] bg-[#050505] p-2">
          
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
              const y = paddingY + usableHeight * pct;
              return (
                <line
                  key={pct}
                  x1={paddingX - 10}
                  y1={y}
                  x2={chartWidth - paddingX + 10}
                  y2={y}
                  stroke="#1a1a1a"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />
              );
            })}

            {/* Bars */}
            {chartData.map((d, i) => {
              const { color } = getStatus(d.label, d.val);
              const xPos = paddingX + (i * barSpacing) + (barSpacing - barWidth) / 2;
              
              // Helper to map a value to Y coordinate
              const mapY = (val: number) => {
                const clamped = Math.max(d.min, Math.min(d.max, val));
                const pct = (clamped - d.min) / (d.max - d.min);
                return paddingY + usableHeight - (pct * usableHeight);
              };

              const ySafeMax = mapY(d.safeMax);
              const ySafeMin = mapY(d.safeMin);
              const safeHeight = Math.abs(ySafeMin - ySafeMax);
              
              const yVal = mapY(d.val);
              const valHeight = usableHeight - (yVal - paddingY);

              return (
                <g key={d.label} className="group transition-all">
                  {/* Safe Region Background */}
                  <rect
                    x={xPos - 6}
                    y={ySafeMax}
                    width={barWidth + 12}
                    height={safeHeight}
                    fill="#1a1a1a"
                    stroke="#444"
                    strokeWidth="1"
                    strokeDasharray="2,2"
                  />
                  
                  {/* Background Track for Bar */}
                  <rect
                    x={xPos}
                    y={paddingY}
                    width={barWidth}
                    height={usableHeight}
                    fill="#0a0a0a"
                  />
                  
                  {/* Actual Value Bar */}
                  <rect
                    x={xPos}
                    y={yVal}
                    width={barWidth}
                    height={valHeight}
                    fill={color}
                    className="transition-all duration-300"
                  />
                  
                  {/* Bar Value Label */}
                  <text
                    x={xPos + barWidth / 2}
                    y={yVal - 8}
                    fill="#fff"
                    fontSize="11"
                    textAnchor="middle"
                    className="font-bold pointer-events-none"
                  >
                    {d.val.toFixed(d.label === "pH" || d.label === "TURB" ? 2 : 0)}
                  </text>
                  
                  {/* X-axis Label */}
                  <text
                    x={xPos + barWidth / 2}
                    y={chartHeight - paddingY + 22}
                    fill="#8a8a8a"
                    fontSize="10"
                    textAnchor="middle"
                    className="font-bold uppercase tracking-widest pointer-events-none"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}

            {/* PREDICTION STATUS IN CHART */}
            <g transform={`translate(${chartWidth - 90}, ${paddingY - 20})`}>
              <text x="0" y="0" fill="#8a8a8a" fontSize="8" textAnchor="end" className="uppercase tracking-widest">
                CLASSIFICATION
              </text>
              <text x="0" y="14" fill={predictionColor} fontSize="14" textAnchor="end" className="font-black uppercase tracking-tighter">
                {prediction}
              </text>
            </g>
          </svg>
          
          {/* Legend */}
          <div className="absolute top-4 left-6 text-[9px] text-[var(--text-muted)] uppercase flex flex-col gap-1 pointer-events-none">
            <div className="text-xs text-white font-bold mb-1">Telemetry Bar Graph</div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 border border-[#444] border-dashed bg-[#1a1a1a]" /> Safe Threshold Zone
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[var(--color-good)] w-3 h-2 bg-[var(--color-good)]" /> Safe Value
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--color-poor)] w-3 h-2 bg-[var(--color-poor)]" /> Boundary Violation
            </div>
          </div>
        </div>

        {/* COMPARATIVE GAUGES PANEL */}
        <div className="flex-1 w-full flex flex-col gap-4 max-w-sm">
          <div className="text-[10px] text-[var(--text-secondary)] uppercase border-b border-[var(--border-medium)] pb-1 mb-1 tracking-wider">
            Diagnostic Profile Metrics
          </div>

          {chartData.map((d) => {
            const { status, color, isWarning } = getStatus(d.label, d.val);
            const statusColorClass = isWarning ? "text-[var(--color-poor)] font-bold" : status === "WARN" ? "text-[var(--color-moderate)]" : "text-[var(--color-good)] font-bold";

            // Normalized percentage for gauge bars (same as original math)
            let normVal = 0;
            if (d.label === "pH") normVal = Math.min(100, Math.max(0, ((d.val - 5.0) / 5.0) * 100));
            if (d.label === "TURB") normVal = Math.min(100, Math.max(0, ((d.val - 0.5) / 15.5) * 100));
            if (d.label === "TDS") normVal = Math.min(100, Math.max(0, ((d.val - 100) / 1400) * 100));
            if (d.label === "SALTS") normVal = Math.min(100, Math.max(0, ((d.val - 100) / 1400) * 100));
            if (d.label === "TEMP") normVal = Math.min(100, Math.max(0, ((d.val - 25.0) / 11.0) * 100));

            return (
              <div key={d.label} className="text-xs group hover:bg-[#0a0a0a] transition-colors p-1.5 -mx-1.5 rounded">
                <div className="flex justify-between items-baseline text-[11px] mb-1.5">
                  <span className="uppercase text-[var(--text-secondary)] flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                    {d.rawLabel}
                  </span>
                  <div className="flex gap-2 items-baseline">
                    <span className="text-white font-bold">{d.val.toFixed(d.label === "pH" || d.label === "TURB" ? 2 : 0)}{d.unit}</span>
                    <span className={`text-[9px] uppercase ${statusColorClass}`}>[{status}]</span>
                  </div>
                </div>
                {/* Horizontal scale representation */}
                <div className="w-full bg-[#111] h-2 relative border border-[var(--border-light)] overflow-hidden">
                  {/* Filled active value bar */}
                  <div
                    className="h-full transition-all duration-300 relative"
                    style={{ width: `${normVal}%`, backgroundColor: color }}
                  >
                    <div className="absolute top-0 right-0 bottom-0 w-4 bg-white/30 blur-[2px]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
