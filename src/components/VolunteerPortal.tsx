"use client";

import dynamic from "next/dynamic";
import ListingSidebar from "./ListingSidebar";
import { useAppContext } from "@/context/AppContext";
import { X, Navigation, CheckCircle } from "lucide-react";
import { toast } from "react-hot-toast";

// Dynamically import map to avoid SSR issues with Leaflet
const MapWidget = dynamic(() => import("./MapWidget"), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 font-medium">Loading Live Map...</div>
});

export default function VolunteerPortal() {
  const { activeRoute, setActiveRoute, claimListing } = useAppContext();

  const handleDelivered = () => {
    if (activeRoute) {
      claimListing(activeRoute.id);
      setActiveRoute(null);
      toast.success("Food Successfully Rescued & Delivered!", {
        icon: '🎉',
        style: {
          borderRadius: '10px',
          background: '#10b981',
          color: '#fff',
        },
      });
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] relative overflow-hidden">
      
      {/* Sidebar - hidden on mobile when routing */}
      <div className={`${activeRoute ? 'hidden md:block' : 'block'} h-full`}>
        <ListingSidebar />
      </div>

      {/* Map Area */}
      <div className="flex-1 relative h-full">
        <MapWidget />

        {/* Route Navigation Modal Overlay (Active Route) */}
        {activeRoute && (
          <div className="absolute bottom-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-96 bg-white rounded-2xl shadow-2xl border border-emerald-100 p-5 z-[1000] animate-in slide-in-from-bottom-8">
            <button 
              onClick={() => setActiveRoute(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-1"
            >
              <X size={16} />
            </button>
            
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-100 text-blue-600 p-2 rounded-xl">
                <Navigation size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Navigating to {activeRoute.donorName}</h3>
                <p className="text-sm text-slate-500 text-blue-600 font-semibold">ETA: 12 mins (3.2 km)</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 mb-4 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-slate-500">Pickup:</span>
                <span className="font-semibold text-slate-700">{activeRoute.foodType} ({activeRoute.servings} Servings)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Suggested Drop:</span>
                <span className="font-semibold text-emerald-700">Hope Shelter (1.5km away)</span>
              </div>
            </div>

            <button 
              onClick={handleDelivered}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transition-all"
            >
              <CheckCircle size={20} />
              <span>Mark as Delivered</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
