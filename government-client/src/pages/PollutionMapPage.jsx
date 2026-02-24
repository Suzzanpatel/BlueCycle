import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5005";

export default function PollutionMapPage() {
  const [hotspots, setHotspots] = useState([]);

  useEffect(() => {
    async function fetchHotspots() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/government/pollution-map`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load pollution map data");
        setHotspots(data.hotspots || []);
      } catch (error) {
        console.error(error.message);
      }
    }

    fetchHotspots();
  }, []);

  return (
    <section className="surface-card">
      <h3>Pollution Hotspots Map</h3>
      <p className="page-note">Click markers to inspect pollution severity and location notes.</p>

      <div className="map-wrap">
        <MapContainer center={[20.59, 78.96]} zoom={4} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          {hotspots.map((spot) => (
            <Marker key={spot._id} position={[spot.latitude, spot.longitude]}>
              <Popup>
                <strong>{spot.region}</strong>
                <br />
                Severity: {spot.severity}
                <br />
                {spot.summary}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
