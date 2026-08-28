"use client";

import Header from "@/components/Header";
import VolunteerPortal from "@/components/VolunteerPortal";
import DonorPortal from "@/components/DonorPortal";
import { useAppContext } from "@/context/AppContext";

export default function Home() {
  const { role } = useAppContext();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 bg-emerald-50/30">
        {role === "volunteer" ? <VolunteerPortal /> : <DonorPortal />}
      </main>
    </div>
  );
}
