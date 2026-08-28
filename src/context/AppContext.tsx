"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Role = "donor" | "volunteer";

export type Urgency = "high" | "medium" | "low"; // high: <1 hr (Red), medium: <3 hrs (Orange), low: fresh/packaged (Green)

export interface FoodListing {
  id: string;
  donorName: string;
  location: [number, number];
  foodType: string;
  servings: number;
  isVeg: boolean;
  expiryTime: Date;
  urgency: Urgency;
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

const mockListings: FoodListing[] = [
  {
    id: "1",
    donorName: "Grand Banquet Hall",
    location: [28.6139, 77.2090], // Delhi center
    foodType: "Cooked Meals",
    servings: 150,
    isVeg: true,
    expiryTime: new Date(Date.now() + 45 * 60000), // 45 mins
    urgency: "high",
  },
  {
    id: "2",
    donorName: "Fresh Bakery",
    location: [28.6200, 77.2150],
    foodType: "Packaged Goods",
    servings: 30,
    isVeg: true,
    expiryTime: new Date(Date.now() + 5 * 3600 * 1000), // 5 hours
    urgency: "low",
  },
  {
    id: "3",
    donorName: "Downtown Diner",
    location: [28.6050, 77.2000],
    foodType: "Cooked Meals",
    servings: 60,
    isVeg: false,
    expiryTime: new Date(Date.now() + 2.5 * 3600 * 1000), // 2.5 hours
    urgency: "medium",
  },
  {
    id: "4",
    donorName: "Green Market Veggies",
    location: [28.6250, 77.2050],
    foodType: "Raw Veggies",
    servings: 200,
    isVeg: true,
    expiryTime: new Date(Date.now() + 10 * 3600 * 1000), // 10 hours
    urgency: "low",
  },
  {
    id: "5",
    donorName: "Spicy Catering Hub",
    location: [28.6100, 77.2200],
    foodType: "Cooked Meals",
    servings: 80,
    isVeg: false,
    expiryTime: new Date(Date.now() + 50 * 60000), // 50 mins
    urgency: "high",
  }
];

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("volunteer");
  const [listings, setListings] = useState<FoodListing[]>(mockListings);
  const [activeRoute, setActiveRoute] = useState<FoodListing | null>(null);
  const [metrics, setMetrics] = useState({
    mealsRescued: 12450,
    co2Prevented: 3500, // in kg
    donorsConnected: 45,
  });

  // Load from local storage if needed, omitted here for simplicity but could be added
  useEffect(() => {
    const saved = localStorage.getItem('resq_listings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fix dates
        parsed.forEach((p: any) => p.expiryTime = new Date(p.expiryTime));
        setListings(parsed);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  useEffect(() => {
    if (listings !== mockListings) {
      localStorage.setItem('resq_listings', JSON.stringify(listings));
    }
  }, [listings]);

  const addListing = (listing: Omit<FoodListing, "id">) => {
    const newListing = { ...listing, id: Math.random().toString(36).substring(7) };
    setListings((prev) => [...prev, newListing]);
    
    // Update metrics when new donor adds
    setMetrics(prev => ({ ...prev, donorsConnected: prev.donorsConnected + 1 }));
  };

  const claimListing = (id: string) => {
    const listing = listings.find((l) => l.id === id);
    if (listing) {
      setListings((prev) => prev.filter((l) => l.id !== id));
      setMetrics((prev) => ({
        ...prev,
        mealsRescued: prev.mealsRescued + listing.servings,
        co2Prevented: prev.co2Prevented + (listing.servings * 0.5), // mock calculation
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
