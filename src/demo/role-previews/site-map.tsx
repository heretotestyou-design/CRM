"use client";

import { divIcon, latLngBounds } from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { siteStart, type Position, type Visit } from "./data";

const tileUrl = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const attribution = process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';

function MapViewport({ points, center }: { points: Position[]; center?: Position }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, Math.max(map.getZoom(), 13));
    } else if (points.length > 1) {
      map.fitBounds(latLngBounds(points), { padding: [24, 24], maxZoom: 14 });
    } else {
      map.setView(points[0] ?? siteStart, 13);
    }
  }, [center, map, points]);
  return null;
}

export function SiteMap({ sites, selected, onSelect, route = true }: {
  sites: Visit[]; selected?: string; onSelect: (site: Visit) => void; route?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const points = sites.map((site) => site.point);
  return <div className="relative isolate overflow-hidden rounded-xl border" aria-label="Interactive sample site map" role="region">
    <MapContainer center={siteStart} zoom={13} scrollWheelZoom={false} className="h-[360px] bg-secondary">
      <TileLayer url={tileUrl} attribution={attribution} eventHandlers={{ tileerror: () => setFailed(true) }} />
      <MapViewport points={points} center={sites.find((site) => site.id === selected)?.point} />
      {route && points.length > 1 && <Polyline positions={points} pathOptions={{ color: "#2563eb", weight: 4, opacity: 0.9 }} />}
      {sites.map((site, index) => <Marker
        key={site.id} position={site.point} title={site.site} alt={site.site}
        icon={divIcon({
          className: "ceramica-site-pin",
          html: String(index + 1),
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -14],
        })}
        eventHandlers={{ click: () => onSelect(site) }}>
        <Popup><strong>{site.site}</strong><br />{site.stage} · {site.area}</Popup>
      </Marker>)}
    </MapContainer>
    {failed && <p role="status" className="border-t bg-card px-3 py-2 text-xs text-muted-foreground">Map tiles are temporarily unavailable. You can still open the sample sites below.</p>}
  </div>;
}
