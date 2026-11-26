import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const SEVERITY_COLORS = {
  Low: "#16a34a",
  Moderate: "#f59e0b",
  High: "#ea580c",
  Critical: "#dc2626"
};

/** Zooms the map to fit every hotspot (the map was previously fixed on India, hiding US data). */
function FitToHotspots({ hotspots }) {
  const map = useMap();
  useEffect(() => {
    if (hotspots.length === 0) return;
    const bounds = hotspots.map((h) => [h.latitude, h.longitude]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 8 });
  }, [hotspots, map]);
  return null;
}

export default function PollutionMapPage() {
  const { data, error, reload } = useApi(() => api("/api/government/pollution-map"));

  if (!data) return <LoadState error={error} onRetry={reload} label="pollution map" />;
  const hotspots = data.hotspots || [];

  return (
    <section className="surface-card">
      <h3>Pollution Hotspots Map</h3>
      <p className="page-note">
        Click a marker for details. Colour shows severity:{" "}
        {Object.entries(SEVERITY_COLORS).map(([label, color]) => (
          <span key={label} style={{ color, fontWeight: 600, marginRight: 10 }}>
            ● {label}
          </span>
        ))}
      </p>

      <div className="map-wrap">
        <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <FitToHotspots hotspots={hotspots} />
          {hotspots.map((spot) => (
            <CircleMarker
              key={spot._id}
              center={[spot.latitude, spot.longitude]}
              radius={8 + Math.round((spot.level || 0) / 10)}
              pathOptions={{ color: SEVERITY_COLORS[spot.severity] || "#64748b", fillOpacity: 0.55 }}
            >
              <Popup>
                <strong>{spot.locationName}</strong> ({spot.region})
                <br />
                Severity: {spot.severity} · Level {spot.level}
                <br />
                {spot.summary}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
