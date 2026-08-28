"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { useAppContext } from "@/context/AppContext";

// Custom icons
const createIcon = (color: string) => {
  return L.divIcon({
    className: "custom-pin",
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const icons = {
  high: createIcon("#ef4444"),   // Red
  medium: createIcon("#f97316"), // Orange
  low: createIcon("#10b981"),    // Emerald
  volunteer: createIcon("#3b82f6") // Blue
};

// Component to recenter map when active route changes
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 14, { animate: true, duration: 1.5 });
  }, [center, map]);
  return null;
}

export default function MapWidget() {
  const { listings, activeRoute } = useAppContext();
  
  // Volunteer mock location (Delhi Center)
  const volunteerLoc: [number, number] = [28.6130, 77.2095];
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-full h-full bg-slate-100 flex items-center justify-center">Loading Map...</div>;

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={volunteerLoc} 
        zoom={13} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {/* Volunteer Location */}
        <Marker position={volunteerLoc} icon={icons.volunteer}>
          <Popup>You are here</Popup>
        </Marker>

        {/* Listings */}
        {listings.map((listing) => (
          <Marker 
            key={listing.id} 
            position={listing.location} 
            icon={icons[listing.urgency]}
          >
            <Popup className="rounded-lg">
              <div className="font-bold text-sm">{listing.donorName}</div>
              <div className="text-xs text-slate-500">{listing.servings} Servings • {listing.foodType}</div>
            </Popup>
          </Marker>
        ))}

        {/* Active Route Polyline */}
        {activeRoute && (
          <>
            <Polyline 
              positions={[volunteerLoc, activeRoute.location]} 
              color="#3b82f6" 
              weight={4} 
              dashArray="10, 10" 
              className="animate-pulse"
            />
            <MapController center={activeRoute.location} />
          </>
        )}

      </MapContainer>
    </div>
  );
}
