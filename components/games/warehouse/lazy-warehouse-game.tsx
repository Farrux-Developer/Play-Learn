"use client";

import dynamic from "next/dynamic";

// Warehouse-Server as a chunk of its own: every island's page is one route, so a plain import would
// hand the warehouse to the other islands' pages as well. The server still renders it.
export const LazyWarehouseGame = dynamic(() =>
  import("@/components/games/warehouse/warehouse-game").then((mod) => mod.WarehouseGame),
);
