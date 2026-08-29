"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export type Role = "donor" | "volunteer";

export type Urgency = "high" | "medium" | "low";

export interface FoodListing {
  id: string;
  donorName: string;
  donorPhone?: string;
  location: [number, number]; // Keep this for map rendering compatibility
  address?: string;
  foodTitle?: string;
  foodType: string;
  servings: number;
  isVeg: boolean;
  expiryTime: Date;
  expiryHours?: number;
  urgency: Urgency;
  imageUrl?: string;
}

export interface AppState {
  role: Role;
  setRole: (role: Role) => void;
  listings: FoodListing[];
  addListing: (listing: Omit<FoodListing, "id">) => void;
  claimListing: (id: string) => void;
  metrics: { mealsRescued: number; co2Prevented: number; donorsConnected: number };
  activeRoute: FoodListing | null;
  setActiveRoute: (listing: FoodListing | null) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("volunteer");
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [activeRoute, setActiveRoute] = useState<FoodListing | null>(null);
  const [metrics, setMetrics] = useState({
    mealsRescued: 12450,
    co2Prevented: 3500,
    donorsConnected: 45,
  });

  // Fetch active donations from Supabase
  const fetchDonations = async () => {
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('status', 'available')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Supabase fetch error:", error);
    } else if (data) {
      // Map database records to FoodListing format safely
      const fetchedListings: FoodListing[] = data.map((item: any) => ({
        id: item.id,
        donorName: item.donorName || item.donor_name || 'Anonymous Donor',
        donorPhone: item.donorPhone || item.donor_phone || '',
        location: [
          Number(item.latitude || item.lat || item.location?.[0] || 19.8245),
          Number(item.longitude || item.lng || item.location?.[1] || 72.7512)
        ],
        address: item.address || 'Local Area',
        foodTitle: item.foodTitle || item.title || item.food_title || 'Surplus Food',
        foodType: item.foodType || item.category || item.food_type || 'cooked',
        servings: Number(item.servings) || 10,
        isVeg: item.isVeg !== undefined ? item.isVeg : item.is_veg !== undefined ? item.is_veg : true,
        expiryTime: new Date(item.expiryTime || item.expiry_time || Date.now()),
        expiryHours: Number(item.expiryHours || item.expiry_hours || 4),
        urgency: item.urgency || "medium",
        imageUrl: item.imageUrl || item.image_url || null,
      }));
      setListings(fetchedListings);
    }
  };

  const fetchMetrics = async () => {
    const { data, error } = await supabase.from('donations').select('servings, status, donor_name, donorName');
    if (!error && data) {
      let claimedMeals = 0;
      let totalMeals = 0;
      const uniqueDonors = new Set();
      
      data.forEach((d: any) => {
        const servings = d.servings || 0;
        totalMeals += servings;
        if (d.status === 'claimed' || d.status === 'delivered') claimedMeals += servings;
        
        const donor = d.donor_name || d.donorName;
        if (donor) uniqueDonors.add(donor);
      });

      const mealsRescued = claimedMeals > 0 ? claimedMeals : totalMeals;
      
      setMetrics({
        mealsRescued,
        co2Prevented: parseFloat((mealsRescued * 0.28).toFixed(1)),
        donorsConnected: uniqueDonors.size
      });
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchMetrics();

    // Subscribe to realtime updates
    const channel = supabase.channel('realtime_donations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'donations' }, payload => {
        fetchDonations();
        fetchMetrics();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel) };
  }, []);

  const addListing = async (formData: any) => {
    // Insert into Supabase with robust fallbacks
    const { data, error } = await supabase
      .from('donations')
      .insert([
         {
           donor_name: formData.donorName || formData.donor_name || 'Anonymous Donor',
           donor_phone: formData.donorPhone || formData.donor_phone || '',
           food_title: formData.foodTitle || formData.title || formData.food_title || 'Surplus Food',
           food_type: formData.foodType || formData.category || 'cooked',
           servings: Number(formData.servings) || 10,
           latitude: Number(formData.latitude || formData.lat || (formData.location && formData.location[0]) || 19.8245),
           longitude: Number(formData.longitude || formData.lng || (formData.location && formData.location[1]) || 72.7512),
           address: formData.address || 'Local Area',
           image_url: formData.imageUrl || formData.image_url || null,
           expiry_hours: Number(formData.expiryHours || 4),
           status: 'available'
         }
      ])
      .select();

    if (error) {
      console.error("Supabase insert error:", error);
      alert("Error submitting donation: " + error.message);
      return false; // Indicating failure
    } else {
      fetchDonations(); // Manually trigger refetch to ensure it's up to date immediately
      fetchMetrics();
      return true; // Indicating success
    }
  };

  const claimListing = async (id: string) => {
    // Update status in Supabase
    const { error } = await supabase
      .from('donations')
      .update({ status: 'claimed' })
      .eq('id', id);

    if (error) {
      console.error("Error claiming donation:", error);
      return;
    }

    // Optimistic UI update
    const listing = listings.find((l) => l.id === id);
    if (listing) {
      setListings((prev) => prev.filter((l) => l.id !== id));
      setMetrics((prev) => ({
        ...prev,
        mealsRescued: prev.mealsRescued + listing.servings,
        co2Prevented: prev.co2Prevented + (listing.servings * 0.5),
      }));
    }
  };

  return (
    <AppContext.Provider value={{ role, setRole, listings, addListing, claimListing, metrics, activeRoute, setActiveRoute }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
