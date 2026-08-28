"use client";

import { useAppContext } from "@/context/AppContext";
import { HeartHandshake, Utensils, LayoutDashboard, Menu } from "lucide-react";
import { useState } from "react";
import ImpactAnalytics from "./ImpactAnalytics";

export default function Header() {
  const { role, setRole } = useAppContext();
  const [showAnalytics, setShowAnalytics] = useState(false);

  return (
    <>
      <header className="bg-white/70 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-emerald-500 p-2 rounded-lg text-white">
                <HeartHandshake size={24} />
              </div>
              <span className="font-bold text-xl text-emerald-900">ResQFood</span>
            </div>

            <div className="hidden md:flex items-center space-x-4 bg-emerald-100/50 p-1 rounded-full border border-emerald-200">
              <button
                onClick={() => setRole("volunteer")}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  role === "volunteer" ? "bg-emerald-600 text-white shadow-md" : "text-emerald-700 hover:bg-emerald-200"
                }`}
              >
                Volunteer Portal
              </button>
              <button
                onClick={() => setRole("donor")}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  role === "donor" ? "bg-emerald-600 text-white shadow-md" : "text-emerald-700 hover:bg-emerald-200"
                }`}
              >
                Donor Portal
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowAnalytics(true)}
                className="flex items-center space-x-1 text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
              >
                <LayoutDashboard size={18} />
                <span className="hidden sm:inline font-medium text-sm">Impact</span>
              </button>
              
              {/* Mobile Menu Button */}
              <button className="md:hidden p-2 text-emerald-700">
                <Menu size={24} />
              </button>
            </div>
          </div>
          
          {/* Mobile Role Switcher */}
          <div className="md:hidden flex pb-3 space-x-2">
             <button
                onClick={() => setRole("volunteer")}
                className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  role === "volunteer" ? "bg-emerald-600 text-white shadow-md" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                Volunteer
              </button>
              <button
                onClick={() => setRole("donor")}
                className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  role === "donor" ? "bg-emerald-600 text-white shadow-md" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                Donor
              </button>
          </div>
        </div>
      </header>

      {showAnalytics && <ImpactAnalytics onClose={() => setShowAnalytics(false)} />}
    </>
  );
}
