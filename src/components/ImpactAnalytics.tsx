"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, TrendingUp, Users, Leaf, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ImpactAnalytics({ onClose }: { onClose: () => void }) {
  const [stats, setStats] = useState({
    totalMeals: 0,
    co2Prevented: 0,
    activeDonors: 0,
    loading: true,
  });

  useEffect(() => {
    async function calculateRealImpact() {
      try {
        const { data, error } = await supabase
          .from('donations')
          .select('servings, donor_name, status');

        if (error) throw error;

        if (data && data.length > 0) {
          // 1. Total meals = Sum of all servings recorded in the database
          const totalMeals = data.reduce((acc, curr) => acc + (Number(curr.servings) || 0), 0);
          
          // 2. CO2 Prevented = 0.28 kg per meal rescued (UN FAO food waste emission standard)
          const co2 = Number((totalMeals * 0.28).toFixed(1));

          // 3. Unique active donors in the database
          const uniqueDonors = new Set(data.map((d) => d.donor_name?.trim().toLowerCase()).filter(Boolean)).size;

          setStats({
            totalMeals,
            co2Prevented: co2,
            activeDonors: uniqueDonors,
            loading: false,
          });
        } else {
          setStats({
            totalMeals: 0,
            co2Prevented: 0,
            activeDonors: 0,
            loading: false,
          });
        }
      } catch (err) {
        console.error('Failed to calculate impact stats:', err);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }

    calculateRealImpact();

    const channel = supabase.channel('realtime_impact_stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'donations' }, () => {
        calculateRealImpact();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel) };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 p-6 flex justify-between items-start text-white">
          <div>
            <h2 className="text-2xl font-bold">Community Impact Dashboard</h2>
            <p className="text-emerald-100 mt-1">See the real-time difference we're making together.</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute -right-4 -top-4 text-emerald-200 opacity-50 group-hover:scale-110 transition-transform">
                <TrendingUp size={100} />
              </div>
              <div className="relative z-10">
                <div className="text-emerald-600 mb-2 flex justify-center"><TrendingUp size={32} /></div>
                <div className="text-4xl font-black text-emerald-900 mb-1">
                  {stats.loading ? <Loader2 className="animate-spin inline" size={24} /> : stats.totalMeals.toLocaleString()}
                </div>
                <div className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">Total Meals Rescued</div>
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-100 rounded-xl p-6 text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
               <div className="absolute -right-4 -top-4 text-teal-200 opacity-50 group-hover:scale-110 transition-transform">
                <Leaf size={100} />
              </div>
              <div className="relative z-10">
                <div className="text-teal-600 mb-2 flex justify-center"><Leaf size={32} /></div>
                <div className="text-4xl font-black text-teal-900 mb-1">
                  {stats.loading ? <Loader2 className="animate-spin inline" size={24} /> : stats.co2Prevented.toLocaleString()}
                </div>
                <div className="text-sm font-semibold text-teal-700 uppercase tracking-wide">KG CO₂ Prevented</div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-center shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
               <div className="absolute -right-4 -top-4 text-blue-200 opacity-50 group-hover:scale-110 transition-transform">
                <Users size={100} />
              </div>
              <div className="relative z-10">
                <div className="text-blue-600 mb-2 flex justify-center"><Users size={32} /></div>
                <div className="text-4xl font-black text-blue-900 mb-1">
                  {stats.loading ? <Loader2 className="animate-spin inline" size={24} /> : stats.activeDonors.toLocaleString()}
                </div>
                <div className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Active Donors</div>
              </div>
            </div>

          </div>

          <div className="mt-8 flex justify-center">
            <button onClick={onClose} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg flex items-center space-x-2 transition-colors">
              <span>Back to Portal</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
