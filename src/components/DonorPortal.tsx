"use client";

import { useState, useRef } from "react";
import { useAppContext } from "@/context/AppContext";
import { MapPin, Clock, UtensilsCrossed, Camera, CheckCircle2, ChevronRight, X, Phone, Type, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

export default function DonorPortal() {
  const { addListing, setRole } = useAppContext();
  
  const [step, setStep] = useState(1);
  const [loadingLoc, setLoadingLoc] = useState(false);
  
  const [formData, setFormData] = useState({
    donorName: "",
    donorPhone: "",
    address: "",
    latitude: "19.8245",
    longitude: "72.7512",
    foodTitle: "",
    foodType: "Cooked Meals",
    servings: 10,
    isVeg: true,
    expiryHours: 2,
    imageUrl: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNext = () => setStep((s) => Math.min(s + 1, 3));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));

  const getCurrentLocation = () => {
    setLoadingLoc(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          });
          setLoadingLoc(false);
          toast.success("Location acquired successfully!");
        },
        (error) => {
          setLoadingLoc(false);
          toast.error("Failed to get location. Please enter manually.");
        }
      );
    } else {
      setLoadingLoc(false);
      toast.error("Geolocation not supported by your browser.");
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    if (q.length > 2) {
      setIsSearching(true);
      searchTimeout.current = setTimeout(async () => {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&countrycodes=in`);
          const data = await res.json();
          setSearchResults(data);
        } catch (err) {
          console.error(err);
        }
        setIsSearching(false);
      }, 500);
    } else {
      setSearchResults([]);
    }
  };

  const selectLocation = (result: any) => {
    setFormData({
      ...formData,
      address: result.display_name,
      latitude: result.lat,
      longitude: result.lon
    });
    setSearchQuery(result.display_name);
    setSearchResults([]);
  };

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!formData.donorName || !formData.foodTitle) {
      toast.error("Please fill in required fields (Name & Food Title).");
      return;
    }

    const lat = parseFloat(formData.latitude) || 19.8245;
    const lng = parseFloat(formData.longitude) || 72.7512;

    try {
      const success = await addListing({
        donorName: formData.donorName,
        donorPhone: formData.donorPhone,
        location: [lat, lng],
        address: formData.address,
        foodTitle: formData.foodTitle,
        foodType: formData.foodType,
        servings: formData.servings,
        isVeg: formData.isVeg,
        expiryTime: new Date(Date.now() + formData.expiryHours * 3600 * 1000),
        expiryHours: formData.expiryHours,
        urgency: formData.expiryHours <= 1 ? "high" : formData.expiryHours <= 3 ? "medium" : "low",
        imageUrl: formData.imageUrl
      });
      
      if (success) {
        toast.success("Surplus Food Alert Broadcasted!", {
          icon: '🚀',
          style: {
            borderRadius: '10px',
            background: '#10b981',
            color: '#fff',
          },
        });
      } else {
        toast.error("Failed to submit food donation.");
        return;
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred.");
      return;
    }
    
    // Reset form
    setStep(1);
    setFormData({
      donorName: "",
      donorPhone: "",
      address: "",
      latitude: "19.8245",
      longitude: "72.7512",
      foodTitle: "",
      foodType: "Cooked Meals",
      servings: 10,
      isVeg: true,
      expiryHours: 2,
      imageUrl: ""
    });

    // Switch to volunteer view to see the map refresh
    setRole("volunteer");
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 mt-6">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-emerald-100">
        <div className="bg-emerald-600 p-6 text-white">
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <UtensilsCrossed size={28} />
            <span>Post Surplus Food</span>
          </h2>
          <p className="text-emerald-100 mt-1">Help us route your surplus to those in need, quickly.</p>
        </div>

        <div className="p-6 md:p-8">
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10"></div>
            <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 -z-10 transition-all duration-300`} style={{ width: `${(step - 1) * 50}%` }}></div>
            
            {[1, 2, 3].map((num) => (
              <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 transition-colors ${step >= num ? 'bg-emerald-500 border-emerald-100 text-white' : 'bg-white border-slate-200 text-slate-400'}`}>
                {num}
              </div>
            ))}
          </div>

          {/* Form Content */}
          <div className="min-h-[250px]">
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                  <MapPin className="text-emerald-500" />
                  <span>Contact & Location</span>
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Donor Name *</label>
                    <input 
                      type="text" 
                      value={formData.donorName}
                      onChange={(e) => setFormData({...formData, donorName: e.target.value})}
                      placeholder="e.g. Grand Banquet Hall"
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                    <input 
                      type="tel" 
                      value={formData.donorPhone}
                      onChange={(e) => setFormData({...formData, donorPhone: e.target.value})}
                      placeholder="e.g. +91 9876543210"
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pickup Street Address / Landmark</label>
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Search location (e.g. Andheri West, Mumbai)"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                  {isSearching && <Loader2 size={16} className="absolute right-3 top-9 animate-spin text-emerald-500" />}
                  
                  {searchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      {searchResults.map((res: any, idx) => (
                        <div 
                          key={idx}
                          onClick={() => selectLocation(res)}
                          className="px-4 py-2 hover:bg-emerald-50 cursor-pointer text-sm text-slate-700 border-b border-slate-100 last:border-0"
                        >
                          {res.display_name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Latitude</label>
                    <input 
                      type="text" 
                      value={formData.latitude}
                      readOnly
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Longitude</label>
                    <input 
                      type="text" 
                      value={formData.longitude}
                      readOnly
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                   <button 
                     onClick={getCurrentLocation}
                     disabled={loadingLoc}
                     className="w-full py-2.5 px-4 border-2 border-emerald-200 bg-emerald-50 text-emerald-700 rounded-xl font-medium flex items-center justify-center space-x-2 hover:bg-emerald-100 transition-colors disabled:opacity-70"
                   >
                     {loadingLoc ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
                     <span>{loadingLoc ? 'Acquiring GPS...' : 'Use Current Location'}</span>
                   </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                  <UtensilsCrossed className="text-emerald-500" />
                  <span>What are you donating?</span>
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Food Title / Description *</label>
                  <input 
                    type="text" 
                    value={formData.foodTitle}
                    onChange={(e) => setFormData({...formData, foodTitle: e.target.value})}
                    placeholder="e.g. Leftover Paneer Tikka & Roti"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <select 
                      value={formData.foodType}
                      onChange={(e) => setFormData({...formData, foodType: e.target.value})}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    >
                      <option>Cooked Meals</option>
                      <option>Raw Veggies</option>
                      <option>Packaged Goods</option>
                    </select>
                  </div>
                  
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Servings (Approx)</label>
                    <input 
                      type="number" 
                      min="1"
                      value={formData.servings}
                      onChange={(e) => setFormData({...formData, servings: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex space-x-4 pt-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" checked={formData.isVeg} onChange={() => setFormData({...formData, isVeg: true})} className="text-emerald-600 focus:ring-emerald-500 w-5 h-5" />
                    <span className="font-medium text-slate-700">Vegetarian</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" checked={!formData.isVeg} onChange={() => setFormData({...formData, isVeg: false})} className="text-emerald-600 focus:ring-emerald-500 w-5 h-5" />
                    <span className="font-medium text-slate-700">Non-Veg</span>
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                  <Clock className="text-emerald-500" />
                  <span>Expiry & Photo</span>
                </h3>

                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Safe to consume within (Hours)</label>
                   <input 
                      type="number" 
                      min="1"
                      max="48"
                      value={formData.expiryHours}
                      onChange={(e) => setFormData({...formData, expiryHours: parseInt(e.target.value) || 1})}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Photo of the Food</label>
                  
                  {formData.imageUrl ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 h-48 bg-slate-50">
                      <img src={formData.imageUrl} alt="Food Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setFormData({...formData, imageUrl: ""})}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors shadow-sm"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer group flex flex-col items-center justify-center h-48"
                    >
                      <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-3 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
                        <Camera size={24} />
                      </div>
                      <p className="text-sm font-medium text-slate-600">Tap to capture or upload photo</p>
                      <p className="text-xs text-slate-400 mt-1">Helps volunteers identify the package</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImageCapture}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
            {step > 1 ? (
              <button onClick={handlePrev} className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors">Back</button>
            ) : <div></div>}

            {step < 3 ? (
               <button onClick={handleNext} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors">
                 <span>Next</span>
                 <ChevronRight size={18} />
               </button>
            ) : (
               <button onClick={handleSubmit} className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5">
                 <CheckCircle2 size={20} />
                 <span>Submit Donation</span>
               </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
