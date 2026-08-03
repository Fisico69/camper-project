"use client";

import { useEffect, useState } from "react";

import HistoryCard from "@/components/history/HistoryCard";
import { loadCampers } from "@/storage/localStorage";
import type { CamperRecord } from "@/types/camperRecord";

export default function ArchivePage() {

  const [campers, setCampers] =
    useState<CamperRecord[]>([]);

  useEffect(() => {
    setCampers(loadCampers());
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-10">

      <HistoryCard campers={campers} />

    </main>
  );
}
