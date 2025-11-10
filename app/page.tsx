"use client";
import { useState, useEffect } from "react";
import HumidityGauge from "@/app/components/HumidityGauge";

type Registro = {
  id: number;
  humedad: number;
  fecha: string;
  temperatura?: number;
  riego?: string;
};

function formatDate(dateStr: string | number | Date) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Fecha inválida";
  return d.toLocaleString();
}

export default function Dashboard() {
  const [humedad, setHumedad] = useState(0);
  const [bomba, setBomba] = useState(false);
  const [alerta, setAlerta] = useState("");
  const [loading, setLoading] = useState(true);
  const [historial, setHistorial] = useState<Registro[]>([]);  
  const [error, setError] = useState(null);
  
  
  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/historial");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // asegúrate que data sea un array
      setHistorial(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error("Error fetch historial:", err);
      //setError("No se pudieron obtener los datos");
    } finally {
      setLoading(false);
    }
  };
  
  const fetchDataEstado = async () => {
    const res = await fetch("http://localhost:4000/api/estado");
    const data = await res.json();
    setHumedad(data.humedad);
    if(data.humedad<35){
      setAlerta("El suelo esta seco, ¡necesita riego!");
    } else {
      setAlerta("");
    }
    setBomba(data.bomba);
    setLoading(false);
  };


  const toggleBomba = async () => {
    setBomba(!bomba);
    await fetch("http://localhost:4000/api/bomba", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activar: !bomba }),
    });
  };

  useEffect(() => {
    fetchDataEstado();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  

  if (loading) return <p className="text-gray-400">Cargando historial...</p>;
  if (error) return <p className="text-red-400">{error}</p>;
  return (
    <div className="max-w-xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-gray-100">
        🌱 Sistema de Riego
      </h1>

      {/* Card: Humedad */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-2xl p-6 flex flex-col items-center gap-2">
        <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
          Humedad del suelo
        </p>
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-2xl p-6 flex flex-col items-center gap-2">
          <HumidityGauge value={humedad} />
          {alerta && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 rounded-lg">
              {alerta}
            </div>
          )}
        </div>
      </div>

      {/* Card: Bomba */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-2xl p-6">
        <p className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-4">
          Bomba de agua
        </p>
        <button
          onClick={toggleBomba}
          className={`w-full px-6 py-3 rounded-xl text-white font-semibold transition 
            ${bomba ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"}`}
        >
          {bomba ? "Apagar 🛑" : "Encender 💧"}
        </button>
        <p className="text-center mt-3 text-gray-600 dark:text-gray-300">
          Estado:{" "}
          <span className={`font-bold ${bomba ? "text-red-500" : "text-green-500"}`}>
            {bomba ? "Encendida" : "Apagada"}
          </span>
        </p>
      </div>

      {/* Historial */}
      <div className="p-6">
          <h1 className="text-2xl font-bold mb-4 text-white">Historial de Riego</h1>
          <table>
            <thead>
              <tr className="text-left text-gray-300 border-b border-gray-700">
                <th className="py-2 px-4">Fecha</th>
                <th className="py-2 px-4">Humedad</th>
                <th className="py-2 px-4">Temperatura</th>
                <th className="py-2 px-4">Estado Riego</th>
              </tr>
            </thead>
            <tbody>
            {historial.map((item) => (
              <tr key={item.id ?? Math.random()} className="border-b border-gray-700">
                <td className="py-2 px-4">{formatDate(item.fecha)}</td>
                {/* Humedad: backend devuelve 'humedad' como número */}
                <td className="py-2 px-4">
                  {item.humedad ?? "—"}{item.humedad !== undefined ? " %" : ""}
                </td>
                {/* Temperatura: puede no venir, mostramos placeholder */}
                <td className="py-2 px-4">
                  {item.temperatura ?? "—"}{item.temperatura !== undefined ? " °C" : ""}
                </td>
                {/* Riego: campo opcional, si viene muéstralo, si no, N/A */}
                <td className="py-2 px-4">
                  {item.riego ?? "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
    </div>
  );
}
