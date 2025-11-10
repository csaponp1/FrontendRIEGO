"use client";
import GaugeComponent from "react-gauge-component";

export default function HumidityGauge({ value }) {
  return (
    <div className="w-full flex justify-center">
      <GaugeComponent
        value={value}
        type="semicircle"
        arc={{
          colorArray: ["#ff4d4d", "#ffd633", "#4ade80"], 
          subArcs: [
            { limit: 30 }, 
            { limit: 60 }, 
            { limit: 100 }
          ],
        }}
        pointer={{ type: "arrow", color: "#2563eb" }}
        labels={{
          valueLabel: { formatTextValue: val => `${val}%` },
          tickLabels: {
            type: "inner",
          },
        }}
        style={{ width: "100%", maxWidth: "350px" }}
      />
    </div>
  );
}
