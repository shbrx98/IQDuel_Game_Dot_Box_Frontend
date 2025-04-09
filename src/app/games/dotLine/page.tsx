"use client";
import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { socket } from "@/app/lib/socketClient";

export default function DotLinePage() {
  const DotLineGame = dynamic(
    () => import("@/components/dot-line/DotLineGame"),
    { ssr: false }
  );
  useEffect(() => {
    socket.on("game_state_update", (gameState) => {
      console.log("Received updated game state:", gameState);
    });

    return () => {
      socket.off("game_state_update");
    };
  }, []);

  return <DotLineGame />;
}
