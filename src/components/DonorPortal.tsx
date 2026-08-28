"use client";

import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { MapPin, Clock, UtensilsCrossed, Camera, CheckCircle2, ChevronRight } from "lucide-react";
import { toast } from "react-hot-toast";

export default function DonorPortal() {
  const { addListing } = useAppContext();
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    donorName: "",
    foodType: "Cooked Meals",
    servings: 10,
    isVeg: true,
    expiryHours: 2,
  });

  const handleNext = () => setStep((s) => Math.min(s + 1, 3));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = () => {
    addListing({
      donorName: formData.donorName || "Generous Donor",
      location: [28.61 + (Math.random() * 0.04 - 0.02), 77.20 + (Math.random() * 0.04 - 0.02)], // Random nearby location
      foodType: formData.foodType,
      servings: formData.servings,
      isVeg: formData.isVeg,
      expiryTime: new Date(Date.now() + formData.expiryHours * 3600 * 1000),
      urgency: formData.expiryHours <= 1 ? "high" : formData.expiryHours <= 3 ? "medium" : "low"
    });
    
    toast.success("Surplus Food Alert Broadcasted!", {
      icon: '🚀',
      style: {
        borderRadius: '10px',
        background: '#10b981',
        color: '#fff',
      },
    });
    
    // Reset form
    setStep(1);
    setFormData({
      donorName: "",
      foodType: "Cooked Meals",
      servings: 10,
      isVeg: true,
      expiryHours: 2,
    });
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
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                  <MapPin className="text-emerald-500" />
                  <span>Where is the food?</span>
                </h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Donor / Restaurant Name</label>
                  <input 
                    type="text" 
                    value={formData.donorName}
                    onChange={(e) => setFormData({...formData, donorName: e.target.value})}
                    placeholder="e.g. Grand Banquet Hall"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <div>
                   <button className="w-full py-3 px-4 border-2 border-emerald-200 bg-emerald-50 text-emerald-700 rounded-xl font-medium flex items-center justify-center space-x-2 hover:bg-emerald-100 transition-colors">
                     <MapPin size={18} />
                     <span>Use Current Location</span>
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
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <select 
                      value={formData.foodType}
                      onChange={(e) => setFormData({...formData, foodType: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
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
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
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
                  <span>Expiry & Final Details</span>
                </h3>

                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Safe to consume within (Hours)</label>
                   <input 
                      type="number" 
                      min="1"
                      max="48"
                      value={formData.expiryHours}
                      onChange={(e) => setFormData({...formData, expiryHours: parseInt(e.target.value) || 1})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer group">
                  <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
                    <Camera size={24} />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Tap to upload a photo (Optional)</p>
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
                 <span>Broadcast Surplus Alert</span>
               </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
