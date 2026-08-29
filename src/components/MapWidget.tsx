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

function AutoBounds({ listings }: { listings: any[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (listings.length === 0) {
      map.flyTo([20.5937, 78.9629], 5, { animate: true, duration: 1.5 });
      return;
    }

    const bounds = L.latLngBounds(listings.map(l => {
      const lat = l.location?.[0] ?? l.latitude ?? l.lat ?? 19.824;
      const lng = l.location?.[1] ?? l.longitude ?? l.lng ?? 72.751;
      return [lat, lng];
    }));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14, animate: true, duration: 1.5 });
  }, [listings, map]);

  return null;
}

export default function MapWidget() {
  const { listings, activeRoute } = useAppContext();
  
  // Safe default location
  const volunteerLoc: [number, number] = [19.824, 72.751];
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-full h-full bg-slate-100 flex items-center justify-center">Loading Map...</div>;

  // Filter out any donations that have invalid coordinates
  const validListings = listings.filter((l: any) => 
    (l.location && l.location[0] != null && l.location[1] != null) || 
    (l.latitude != null || l.lat != null) && (l.longitude != null || l.lng != null)
  );

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={[20.5937, 78.9629]} 
        zoom={5} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Auto fit bounds based on markers */}
        {!activeRoute && <AutoBounds listings={validListings} />}

        {/* Listings */}
        {validListings.map((listing: any) => {
          const lat = listing.location?.[0] ?? listing.latitude ?? listing.lat ?? 19.824;
          const lng = listing.location?.[1] ?? listing.longitude ?? listing.lng ?? 72.751;
          
          return (
            <Marker 
              key={listing.id} 
              position={[lat, lng]} 
              icon={icons[listing.urgency] || icons.low}
            >
              <Popup className="rounded-lg overflow-hidden p-0">
                {listing.imageUrl || listing.image_url ? (
                  <img src={listing.imageUrl || listing.image_url} alt={listing.foodTitle || listing.title || listing.food_title || listing.donorName || listing.donor_name} className="w-full h-24 object-cover m-0 mb-2 rounded-t-lg" style={{ margin: 0 }} />
                ) : null}
                <div className="p-2 pt-0">
                  <div className="font-bold text-sm leading-tight mb-1">{listing.foodTitle || listing.title || listing.food_title || listing.donorName || listing.donor_name}</div>
                  {(listing.donorName || listing.donor_name) && (listing.foodTitle || listing.title || listing.food_title) && <div className="text-xs text-slate-500 mb-1">{listing.donorName || listing.donor_name}</div>}
                  <div className="text-xs font-semibold text-emerald-600">{listing.servings} Servings • {listing.foodType || listing.category || listing.food_type}</div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Active Route Polyline */}
        {activeRoute && (
          (() => {
            const activeLat = (activeRoute as any).location?.[0] ?? (activeRoute as any).latitude ?? (activeRoute as any).lat ?? 19.824;
            const activeLng = (activeRoute as any).location?.[1] ?? (activeRoute as any).longitude ?? (activeRoute as any).lng ?? 72.751;
            const safeActiveLocation: [number, number] = [activeLat, activeLng];
            
            return (
              <>
                <Polyline 
                  positions={[volunteerLoc, safeActiveLocation]} 
                  color="#3b82f6" 
                  weight={4} 
                  dashArray="10, 10" 
                  className="animate-pulse"
                />
                <MapController center={safeActiveLocation} />
              </>
            );
          })()
        )}

      </MapContainer>
    </div>
  );
}
