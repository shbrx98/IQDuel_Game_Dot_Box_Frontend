import React from 'react';
import { AlertCircle, Clock, UserX, Award } from 'lucide-react';

interface GameState {
  gameStatus: "ended" | "waiting" | string;
  winner: number | null;
  isPaused: boolean;
  currentPlayer: number;
  playerNames: Record<string, string>;
  playerDisconnected?: boolean;
  warningMessage?: string;
}

interface GameStatusBarProps {
  gameState: GameState;
}
const GameStatusBar: React.FC<GameStatusBarProps> = ({ gameState }) => {
  const { gameStatus, winner, isPaused, currentPlayer, playerNames } = gameState;
  
  // Status message based on game state
  const getStatusMessage = () => {
    // Game ended cases
    if (gameStatus === "ended") {
      if (winner === null) {
        return { 
          message: "بازی با تساوی به پایان رسید!", 
          icon: <Award className="text-yellow-500" /> 
        };
      }
      return { 
        message: `${playerNames[`player${winner}`]} برنده شد!`, 
        icon: <Award className="text-green-500" /> 
      };
    }
    
    // Game paused
    if (isPaused) {
      return { 
        message: "بازی متوقف شده است", 
        icon: <Clock className="text-yellow-500" /> 
      };
    }
    
    // Waiting for players
    if (gameStatus === "waiting") {
      return { 
        message: "در انتظار پیوستن بازیکن دوم...", 
        icon: <Clock className="text-blue-500" /> 
      };
    }
    
    // Default: show current player's turn
    return { 
      message: `نوبت ${playerNames[`player${currentPlayer}`]}`,
      icon: null
    };
  };
  
  const status = getStatusMessage();
  
  // Custom status for disconnection (should be set by your disconnection handler)
  const disconnectStatus = gameState.playerDisconnected ? {
    message: "حریف از بازی خارج شده است",
    icon: <UserX className="text-red-500" />
  } : null;
  
  // Use disconnect status if available, otherwise use regular status
  const displayStatus = disconnectStatus || status;
  
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white shadow-md p-3 flex items-center justify-center space-x-2 rtl:space-x-reverse border-t">
      {displayStatus.icon && <span className="flex-shrink-0">{displayStatus.icon}</span>}
      <p className="text-gray-800 font-medium">{displayStatus.message}</p>
      
      {gameState.warningMessage && (
        <div className="flex items-center text-amber-600 ml-4">
          <AlertCircle size={16} className="mr-1" />
          <span className="text-sm">{gameState.warningMessage}</span>
        </div>
      )}
    </div>
  );
};

export default GameStatusBar;
