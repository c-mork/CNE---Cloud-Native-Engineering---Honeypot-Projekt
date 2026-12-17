import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from "react-leaflet";

// Leaflet map styles and custom world map styling.
import "leaflet/dist/leaflet.css";
import "./WorldMap.css";
import usePolling from "../Services/datacheck.js";
import { getMap } from "../Services/api.js";

// Assign marker colors based on the severity of each attack.
const markerColors = {
  High: "#ff4560",
  Medium: "#f5a623",
  Low: "#35d49a",
};

// Generate marker positions for repeated copies of the world map.
const getWrappedPositions = ([lat, lng]) => [
  [lat, lng - 360],
  [lat, lng],
  [lat, lng + 360],
];

function WorldMap() {
  // Load the map points from the API and refresh every 30 seconds.
  const { data } = usePolling(getMap, 30000);
  const attacks = data ?? [];

  // Summary statistics, calculated from the loaded data.
  const totalAttacks = attacks.reduce((sum, a) => sum + a.count, 0);
  const sourceCountries = new Set(attacks.map((a) => a.country)).size;
  const highSeverityAttacks = attacks
    .filter((a) => a.severity === "High")
    .reduce((sum, a) => sum + a.count, 0);

  return (
    <div className="worldmap-page">
      {/* Page heading. */}
      <div className="worldmap-heading">
        <div>
          <span className="eyebrow">SECURITY / GLOBAL ACTIVITY</span>
          <h2>Global Attack Map</h2>
          <p>Geographic overview of observed honeypot activity.</p>
        </div>
      </div>

      {/* Summary cards displaying key attack statistics. */}
      <div className="map-stats">
        <div className="map-stat">
          <span>Observed attacks</span>
          <strong>{totalAttacks}</strong>
        </div>

        <div className="map-stat">
          <span>Source countries</span>
          <strong>{sourceCountries}</strong>
        </div>

        <div className="map-stat">
          <span>High severity</span>
          <strong>{highSeverityAttacks}</strong>
        </div>
      </div>

      {/* Interactive Leaflet map displaying geographic attack locations. */}
      <div className="worldmap-container">
        <MapContainer
          center={[25, 10]}
          zoom={2}
          minZoom={2}
          maxZoom={10}
          scrollWheelZoom={true}
          zoomControl={false}
          className="attack-map"
        >
          {/* OpenStreetMap provides the geographic map tiles. */}
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          <ZoomControl position="bottomright" />

          {/* One colored marker per source IP, repeated across wrapped world copies. */}
          {attacks.flatMap((attack) =>
            getWrappedPositions(attack.position).map((position, index) => (
              <CircleMarker
                key={`${attack.ip}-${index}`}
                center={position}
                radius={9}
                pathOptions={{
                  color: markerColors[attack.severity],
                  fillColor: markerColors[attack.severity],
                  fillOpacity: 0.8,
                  weight: 2,
                }}
              >
                <Popup>
                  <strong>{attack.city ?? "Unknown city"}, {attack.country}</strong>
                  <br />
                  IP: {attack.ip}
                  <br />
                  Attack: {attack.attack}
                  <br />
                  Attempts: {attack.count}
                  <br />
                  Severity: {attack.severity}
                </Popup>
              </CircleMarker>
            ))
          )}
        </MapContainer>
      </div>

      {/* Legend explaining the severity colors used on the map. */}
      <div className="map-legend">
        <span><i className="legend-dot high" /> High severity</span>
        <span><i className="legend-dot medium" /> Medium severity</span>
        <span><i className="legend-dot low" /> Low severity</span>
      </div>
    </div>
  );
}

export default WorldMap;