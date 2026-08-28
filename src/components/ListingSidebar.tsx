"use client";

import { useState, useEffect } from "react";
import { useAppContext, FoodListing } from "@/context/AppContext";
import { Clock, MapPin, Navigation, Tag, Filter } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function ListingSidebar() {
  const { listings, setActiveRoute } = useAppContext();
  const [filterType, setFilterType] = useState<string>("All");

  const filtered = filterType === "All" ? listings : listings.filter(l => l.foodType === filterType);

  return (
    <div className="w-full md:w-96 bg-white border-r border-emerald-100 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col h-[calc(100vh-64px)] z-20">
      
      <div className="p-4 border-b border-emerald-50 bg-slate-50/50">
        <h2 className="text-lg font-bold text-emerald-900 mb-3 flex items-center space-x-2">
          <Filter size={18} className="text-emerald-600" />
          <span>Active Rescues</span>
          <span className="bg-emerald-100 text-emerald-700 py-0.5 px-2 rounded-full text-xs">{listings.length}</span>
        </h2>
        
        <div className="flex space-x-2 overflow-x-auto pb-1 hide-scrollbar">
          {["All", "Cooked Meals", "Raw Veggies", "Packaged Goods"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filterType === type 
                ? "bg-emerald-600 text-white" 
                : "bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <p>No active listings found.</p>
          </div>
        ) : (
          filtered.map((listing) => (
            <ListingCard key={listing.id} listing={listing} onClaim={() => setActiveRoute(listing)} />
          ))
        )}
      </div>

    </div>
  );
}

function ListingCard({ listing, onClaim }: { listing: FoodListing, onClaim: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [distance, setDistance] = useState("0.0");

  useEffect(() => {
    setMounted(true);
    // Calculate random distance only on the client
    setDistance((Math.random() * 5 + 0.5).toFixed(1));
  }, []);
  
  const getUrgencyColor = () => {
    switch(listing.urgency) {
      case "high": return "bg-red-50 border-red-200 text-red-700";
      case "medium": return "bg-orange-50 border-orange-200 text-orange-700";
      case "low": return "bg-emerald-50 border-emerald-200 text-emerald-700";
      default: return "bg-slate-50 border-slate-200";
    }
  };

  const getUrgencyBadge = () => {
     switch(listing.urgency) {
      case "high": return "bg-red-100 text-red-700";
      case "medium": return "bg-orange-100 text-orange-700";
      case "low": return "bg-emerald-100 text-emerald-700";
      default: return "bg-slate-100 text-slate-700";
    }
  }

  return (
    <div className={`p-4 rounded-xl border ${getUrgencyColor()} transition-shadow hover:shadow-md relative overflow-hidden group`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-slate-800 text-lg leading-tight">{listing.donorName}</h3>
        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${getUrgencyBadge()}`}>
          {listing.urgency}
        </span>
      </div>
      
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center text-sm font-medium text-slate-600">
          <Tag size={14} className="mr-2 opacity-70" />
          {listing.servings} Servings • {listing.foodType}
          {listing.isVeg && <span className="ml-2 w-3 h-3 border border-green-600 flex items-center justify-center rounded-sm"><span className="w-1.5 h-1.5 bg-green-600 rounded-full"></span></span>}
        </div>
        
        <div className="flex items-center text-sm font-medium text-slate-600 min-h-[20px]">
          <MapPin size={14} className="mr-2 opacity-70" />
          {mounted ? `${distance} km away` : "Calculating..."}
        </div>

        <div className="flex items-center text-sm font-bold mt-2 min-h-[20px]">
          <Clock size={14} className="mr-2" />
          {mounted ? `Expires in ${formatDistanceToNow(listing.expiryTime)}` : "Calculating expiry..."}
        </div>
      </div>

      <button 
        onClick={onClaim}
        className="w-full py-2.5 bg-white border border-current rounded-lg font-bold flex items-center justify-center space-x-2 opacity-90 hover:opacity-100 hover:bg-slate-50 transition-colors"
      >
        <Navigation size={16} />
        <span>Claim & Route</span>
      </button>
    </div>
  );
}
