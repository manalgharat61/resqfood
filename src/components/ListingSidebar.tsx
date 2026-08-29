"use client";

import { useState, useEffect } from "react";
import { useAppContext, FoodListing } from "@/context/AppContext";
import { Clock, MapPin, Navigation, Tag, Filter, X, Phone, UtensilsCrossed } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function ListingSidebar() {
  const { listings, setActiveRoute } = useAppContext();
  const [filterType, setFilterType] = useState<string>("All");
  const [selectedListing, setSelectedListing] = useState<FoodListing | null>(null);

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
            <ListingCard 
              key={listing.id} 
              listing={listing} 
              onClaim={() => setActiveRoute(listing)} 
              onViewDetails={() => setSelectedListing(listing)}
            />
          ))
        )}
      </div>

      {selectedListing && (
        <DetailModal 
          listing={selectedListing} 
          onClose={() => setSelectedListing(null)} 
          onClaim={() => {
            setActiveRoute(selectedListing);
            setSelectedListing(null);
          }} 
        />
      )}
    </div>
  );
}

function DetailModal({ listing, onClose, onClaim }: { listing: any, onClose: () => void, onClaim: () => void }) {
  const getExpiryDisplay = (item: any) => {
    try {
      const createdAt = item.created_at ? new Date(item.created_at).getTime() : Date.now();
      const hours = Number(item.expiry_hours || item.expiryHours) || 4;
      const expiryTimestamp = createdAt + hours * 60 * 60 * 1000;
      const diffMs = expiryTimestamp - Date.now();
      if (diffMs <= 0) return "Expired";
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      if (diffHours > 0) return `Expires in ~${diffHours}h ${diffMins}m`;
      return `Expires in ~${diffMins} mins`;
    } catch (e) {
      return `Expires in ~${item.expiry_hours || item.expiryHours || 4} hours`;
    }
  };

  const foodTitle = listing.foodTitle || listing.title || listing.food_title || listing.donorName || listing.donor_name;
  const donorName = listing.donorName || listing.donor_name;
  const donorPhone = listing.donorPhone || listing.donor_phone;
  const imageUrl = listing.imageUrl || listing.image_url;
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative" onClick={e => e.stopPropagation()}>
        
        {imageUrl ? (
          <div className="w-full h-56 bg-slate-100 relative">
            <img src={imageUrl} alt={foodTitle} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <button onClick={onClose} className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 backdrop-blur-md transition-colors"><X size={20} /></button>
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
              <h2 className="text-2xl font-bold text-white drop-shadow-md leading-tight">{foodTitle}</h2>
              <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">
                {listing.isVeg ? 'Veg' : 'Non-Veg'}
              </span>
            </div>
          </div>
        ) : (
          <div className="w-full h-40 bg-gradient-to-br from-emerald-500 to-teal-600 relative flex items-center justify-center">
            <button onClick={onClose} className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 backdrop-blur-md transition-colors"><X size={20} /></button>
            <UtensilsCrossed size={48} className="text-white/30" />
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
              <h2 className="text-2xl font-bold text-white drop-shadow-md leading-tight">{foodTitle}</h2>
              <span className="bg-white/20 text-white backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {listing.isVeg ? 'Veg' : 'Non-Veg'}
              </span>
            </div>
          </div>
        )}

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 flex items-center space-x-3">
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600"><Tag size={20} /></div>
              <div>
                <div className="text-xs font-semibold text-emerald-800/60 uppercase">Servings</div>
                <div className="text-lg font-bold text-emerald-900">{listing.servings}</div>
              </div>
            </div>
            <div className="bg-orange-50 rounded-xl p-3 border border-orange-100 flex items-center space-x-3">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Clock size={20} /></div>
              <div>
                <div className="text-xs font-semibold text-orange-800/60 uppercase">Time Left</div>
                <div className="text-sm font-bold text-orange-900 leading-tight">{getExpiryDisplay(listing)}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Donor Details</h4>
              <div className="font-bold text-slate-800 text-lg">{donorName}</div>
            </div>
            
            <div className="flex items-start space-x-3">
              <MapPin className="text-slate-400 mt-0.5 shrink-0" size={18} />
              <div className="text-slate-600 font-medium">{listing.address || 'Address not provided'}</div>
            </div>

            {donorPhone && (
              <a href={`tel:${donorPhone}`} className="flex items-center space-x-3 text-emerald-600 hover:text-emerald-700 transition-colors group w-fit">
                <div className="bg-emerald-100 group-hover:bg-emerald-200 p-1.5 rounded-lg transition-colors"><Phone size={16} /></div>
                <span className="font-bold">{donorPhone}</span>
              </a>
            )}
          </div>

          <div className="pt-2">
            <button 
              onClick={onClaim}
              className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
            >
              <Navigation size={20} />
              <span>Claim & Route Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ListingCard({ listing, onClaim, onViewDetails }: { listing: FoodListing, onClaim: () => void, onViewDetails: () => void }) {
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

  const getExpiryDisplay = (item: any) => {
    try {
      // In AppContext, we parse created_at into expiryTime, but we can also use created_at from raw if available
      const createdAt = item.created_at ? new Date(item.created_at).getTime() : Date.now();
      const hours = Number(item.expiry_hours || item.expiryHours) || 4;
      const expiryTimestamp = createdAt + hours * 60 * 60 * 1000;
      const diffMs = expiryTimestamp - Date.now();

      if (diffMs <= 0) {
        return "Expired";
      }

      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (diffHours > 0) {
        return `Expires in ~${diffHours}h ${diffMins}m`;
      }
      return `Expires in ~${diffMins} mins`;
    } catch (e) {
      return `Expires in ~${item.expiry_hours || item.expiryHours || 4} hours`;
    }
  };

  return (
    <div className={`p-4 rounded-xl border ${getUrgencyColor()} transition-shadow hover:shadow-md relative overflow-hidden group`}>
      {listing.imageUrl && (
        <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer" onClick={onViewDetails}>
          <img src={listing.imageUrl} alt={listing.foodTitle || "Food"} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex justify-between items-start mb-2 cursor-pointer" onClick={onViewDetails}>
        <div>
          <h3 className="font-bold text-slate-800 text-lg leading-tight">{listing.foodTitle || listing.title || listing.food_title || listing.donorName || listing.donor_name}</h3>
          {(listing.foodTitle || listing.title || listing.food_title) && <p className="text-xs text-slate-500 font-medium">{listing.donorName || listing.donor_name}</p>}
        </div>
        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ml-2 shrink-0 ${getUrgencyBadge()}`}>
          {listing.urgency}
        </span>
      </div>
      
      <div className="space-y-1.5 mb-4 cursor-pointer" onClick={onViewDetails}>
        <div className="flex items-center text-sm font-medium text-slate-600">
          <Tag size={14} className="mr-2 opacity-70" />
          {listing.servings} Servings • {listing.foodType}
          {listing.isVeg && <span className="ml-2 w-3 h-3 border border-green-600 flex items-center justify-center rounded-sm"><span className="w-1.5 h-1.5 bg-green-600 rounded-full"></span></span>}
        </div>
        
        <div className="flex items-center text-sm font-medium text-slate-600 min-h-[20px]">
          <MapPin size={14} className="mr-2 opacity-70 shrink-0" />
          <span className="truncate">{listing.address || (mounted ? `${distance} km away` : "Calculating...")}</span>
        </div>

        <div className="flex items-center text-sm mt-2 min-h-[20px]">
          <Clock size={14} className="mr-2 shrink-0" />
          {mounted ? <span className="font-semibold">{getExpiryDisplay(listing)}</span> : "Calculating expiry..."}
        </div>
      </div>

      <div className="flex space-x-2">
        <button 
          onClick={onViewDetails}
          className="flex-1 py-2.5 bg-white border border-current rounded-lg font-bold text-sm flex items-center justify-center opacity-90 hover:opacity-100 hover:bg-slate-50 transition-colors"
        >
          View Details
        </button>
        <button 
          onClick={onClaim}
          className="flex-1 py-2.5 bg-emerald-600 border border-emerald-600 text-white rounded-lg font-bold text-sm flex items-center justify-center space-x-1 hover:bg-emerald-700 transition-colors"
        >
          <Navigation size={16} />
          <span>Route</span>
        </button>
      </div>
    </div>
  );
}
