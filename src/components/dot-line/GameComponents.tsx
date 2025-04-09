import React, { memo, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

// Types
interface PlayerInfoCardProps {
  playerColor: "blue" | "red";
  playerName: string;
  score: number;
  isCurrentTurn: boolean;
  timeLeft: number;
  warnings: { yellow: number; red: number };
  avatarUrl?: string; // Made optional
}

// PlayerInfoCard
export const PlayerInfoCard = memo(
  ({
    playerName,
    playerColor,
    score,
    isCurrentTurn,
    timeLeft,
    warnings,
    avatarUrl,
  }: PlayerInfoCardProps) => {
    const progressPercentage = useMemo(
      () => Math.max(0, Math.min(100, (timeLeft / 300) * 100)),
      [timeLeft]
    );
    const [avatarError, setAvatarError] = useState(false);

    const nameColor = playerColor === "red" ? "text-red-400" : "text-blue-400";
    
    // Render the avatar only if a URL is provided
    const renderAvatar = () => {
      if (!avatarUrl) return null;
      
      return (
        <Image
          src={avatarError ? "/default-avatar.png" : avatarUrl}
          alt={`${playerName} Avatar`}
          className="w-8 h-8 rounded-full border-2 border-gray-400 object-cover"
          loading="lazy"
          onError={() => setAvatarError(true)}
        />
      );
    };

    return (
      <div
        className={`bg-gray-800 p-3 rounded-lg shadow-lg transition-all duration-300 ${
          isCurrentTurn ? "ring-2 ring-green-400" : ""
        }`}
      >
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            {renderAvatar()}
            <span className={`${nameColor} font-medium`}>{playerName}</span>
          </div>
          
          <div className="flex items-center gap-1">
            <span className="text-gray-300 text-sm">امتیاز: {score}</span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                playerColor === "red" ? "bg-red-500" : "bg-blue-500"
              } text-white`}
            >
              {score}
            </span>
          </div>
        </div>
        
        {isCurrentTurn && (
          <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                playerColor === "red" ? "bg-red-500" : "bg-blue-500"
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        )}
        
        <div className="flex justify-between items-center mt-2">
          <div className="flex gap-1">
            {warnings.yellow > 0 && (
              <span className="text-yellow-400">
                🟨 {warnings.yellow}
              </span>
            )}
            {warnings.red > 0 && (
              <span className="text-red-400">
                🟥 {warnings.red}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-400">
            {isCurrentTurn ? "نوبت شما" : "در انتظار"}
          </div>
        </div>
      </div>
    );
  }
);

PlayerInfoCard.displayName = "PlayerInfoCard";