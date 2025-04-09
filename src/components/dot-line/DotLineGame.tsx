import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { io, Socket } from "socket.io-client";
import { v4 as uuidv4 } from "uuid";
import { Clock, Volume2, VolumeX, MoreVertical, Award, AlertCircle } from "lucide-react";

// Constants
const TURN_TIME = 30;
const GRID_SIZE = 6;

// Responsive cell size calculation
const getCellSize = () => {
  if (window.innerWidth < 480) return 40; // Mobile
  if (window.innerWidth < 768) return 50; // Tablet
  return 60; // Desktop
};

const DOT_SIZE = 15;
const LINE_THICKNESS = 6;
const CLICKABLE_AREA_PADDING = 15;

// PlayerNumber Type
type PlayerNumber = 1 | 2;

// Interfaces
interface Coordinates {
  row: number;
  col: number;
}

interface Line {
  start: Coordinates;
  end: Coordinates;
  player: PlayerNumber;
}

interface Box {
  topLeft: Coordinates;
  player: PlayerNumber;
  id: string;
}

interface GameState {
  lines: Line[];
  boxes: Box[];
  currentPlayer: PlayerNumber;
  scores: { player1: number; player2: number };
  gameStatus: "waiting" | "active" | "ended";
  winner: PlayerNumber | null;
  timeLeft: number;
  soundEnabled: boolean;
  playerNames: { player1: string; player2: string };
  isPaused?: boolean;
  playerDisconnected?: boolean;
  warningMessage?: string;
}

const SOCKET_SERVER_URL = process.env.SOCKET_SERVER_URL || "http://localhost:3001";;
const socket: Socket = io(SOCKET_SERVER_URL);

// Player Avatar Component
const PlayerAvatar: React.FC<{
  player: PlayerNumber;
  isActive: boolean;
  playerNames: GameState["playerNames"];
  isCurrentUser: boolean;
  score: number;
  timeLeft: number;
}> = ({ player, isActive, playerNames, isCurrentUser, score, timeLeft }) => {
  const color = player === 1 ? "#e91e63" : "#4a90e2";
  const progressPercentage = Math.max(0, (timeLeft / TURN_TIME) * 100);
  const playerKey = `player${player}` as const;

  return (
    <div className={`flex flex-col items-center transition-transform duration-300 ${isActive ? "scale-100" : "scale-100 opacity-80"}`}>
      {isActive && (
        <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
          <motion.div
            // className={`h-full ${player === 1 ? "bg-red-500" : "bg-blue-500"}`}
            className="bg-[#e91e]"
            initial={{ width: "100%" }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      )}
      <div
        className={`relative flex items-center justify-center w-12 h-12 rounded-full ${
          isActive ? "ring-2 ring-offset-2 shadow-lg" : ""
        } ${isCurrentUser ? "ring-white" : ""}`}
        style={{
          backgroundColor: `${color}60`,
          border: `2px solid ${color}`
        }}
      >
        <span className="text-2xl">👤</span>
        <div
          className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-white font-bold"
          style={{ backgroundColor: color }}
        >
          {score}
        </div>
      </div>
      <span className={`font-bold text-black mt-2 text-sm ${isActive ? "" : ""} `}>
        {playerNames[playerKey]} {isCurrentUser ? "(شما)" : ""}
      </span>
    </div>
  );
};

const GameStatusBar: React.FC<{ gameState: GameState }> = ({ gameState }) => {
  const { gameStatus, winner, isPaused, currentPlayer, playerNames } = gameState;
  
  const getStatusMessage = () => {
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
    
    if (isPaused) {
      return { 
        message: "بازی متوقف شده است", 
        icon: <Clock className="text-yellow-500" /> 
      };
    }
    
    if (gameStatus === "waiting") {
      return { 
        message: "در انتظار پیوستن بازیکن دوم...", 
        icon: <Clock className="text-blue-500" /> 
      };
    }
    
    return { 
      message: `نوبت ${playerNames[`player${currentPlayer}`]}`,
      icon: null
    };
  };
  
  const status = getStatusMessage();
  const disconnectStatus = gameState.playerDisconnected ? {
    message: "حریف از بازی خارج شده است",
    icon: <AlertCircle className="text-red-500" />
  } : null;
  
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

const DotLineGame: React.FC = () => {
  // Game state
  const [userId, setUserId] = useState("");
  const [roomId, setRoomId] = useState<string | null>(null);
  const [playerNumber, setPlayerNumber] = useState<PlayerNumber | null>(null);
  const [gameState, setGameState] = useState<GameState | null>();
    // {
    //   lines: [],
    //   boxes: [],
    //   currentPlayer: 1,
    //   scores: { player1: 3, player2: 5 },
    //   gameStatus: "active",
    //   winner: null,
    //   timeLeft: 30,
    //   soundEnabled: true,
    //   playerNames: { player1:" آبی ", player2: " قرمز "},
    //   isPaused: false,
    //   playerDisconnected: false,
    //   warningMessage: "این یک پیام هشدار تستی است"
    // }
 
  const [username, setUsername] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prevBoxesCount, setPrevBoxesCount] = useState(0);
  const [message, setMessage] = useState('');
  const [cellSize, setCellSize] = useState(getCellSize());
  const [gridPadding, setGridPadding] = useState(window.innerWidth < 480 ? 25 : 55);
  const [timerProgress, setTimerProgress] = useState(100);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  const prevGameStateRef = useRef<GameState | null>(null);
  const moveSound = useRef<HTMLAudioElement>(null);
  const boxSound = useRef<HTMLAudioElement>(null);
  const victorySound = useRef<HTMLAudioElement>(null);
  const backgroundSound = useRef<HTMLAudioElement>(null);

  // Prevent scrolling
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setCellSize(getCellSize());
      setGridPadding(window.innerWidth < 480 ? 25 : 55);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize user ID
  useEffect(() => {
    const storedUserId = localStorage.getItem("userId") || `user_${uuidv4()}`;
    localStorage.setItem("userId", storedUserId);
    setUserId(storedUserId);
  }, []);

  // Handle background music
  useEffect(() => {
    if (gameState && backgroundSound.current) {
      if (gameState.soundEnabled) {
        backgroundSound.current.loop = true;
        backgroundSound.current.play().catch(e => console.log("Background sound error:", e));
      } else {
        backgroundSound.current.pause();
      }
    }
  }, [gameState?.soundEnabled, gameState]);

  // Track game state changes for animations and sounds
  useEffect(() => {
    if (gameState) {
      // When a box is completed
      if (gameState.boxes.length > prevBoxesCount && gameState.soundEnabled) {
        // Stop move sound if it's playing
        if (moveSound.current) {
          moveSound.current.pause();
          moveSound.current.currentTime = 0;
        }
        // Play box completion sound
        boxSound.current?.play().catch(e => console.log("Box sound error:", e));
      }
      
      // When game ends
      if (gameState.gameStatus === "ended" && gameState.soundEnabled) {
        victorySound.current?.play().catch(e => console.log("Victory sound error:", e));
      }
      
      setPrevBoxesCount(gameState.boxes.length);
      prevGameStateRef.current = gameState;
    }
  }, [gameState?.boxes.length, gameState?.soundEnabled, gameState?.gameStatus]);

  // Socket event handlers
  useEffect(() => {
    const handleStartGame = ({ gameState, playerNames, roomId }: { 
      gameState: GameState, 
      playerNames: { player1: string, player2: string }, 
      roomId: string 
    }) => {
      const updatedBoxes = gameState.boxes.map(box => ({
        ...box,
        id: box.id || `box-${uuidv4()}`
      }));
      
      setGameState({
        ...gameState,
        boxes: updatedBoxes,
        playerNames,
        soundEnabled: gameState.soundEnabled ?? true
      });
      setRoomId(roomId);
      setPlayerNumber(gameState.playerNames.player1 === username ? 1 : 2);
    };

    const handleGameUpdate = ({ gameState }: { gameState: GameState }) => {
      const updatedBoxes = gameState.boxes.map(box => ({
        ...box,
        id: box.id || `box-${uuidv4()}`
      }));
      
      setGameState({
        ...gameState,
        boxes: updatedBoxes,
        soundEnabled: gameState.soundEnabled ?? true
      });
    };

    const handlePlayerLeft = ({ message }: { message: string }) => {
      setError(message);
      setGameState(prev => prev ? { 
        ...prev, 
        playerDisconnected: true,
        warningMessage: message 
      } : null);
    };

    const handleTimeUpdate = ({ timeLeft, progress }: { timeLeft: number, progress: number }) => {
      setTimerProgress(progress);
      setGameState(prev => prev ? { ...prev, timeLeft } : null);
    };

    const handleRandomMovePlayed = ({ move, message }: { move: Line, message: string }) => {
      setMessage(message);
      setTimeout(() => {
        setMessage('');
      }, 3000);
    };

    socket.on("start_game", handleStartGame);
    socket.on("game_update", handleGameUpdate);
    socket.on("player_left", handlePlayerLeft);
    socket.on("timer_update", handleTimeUpdate);
    socket.on("random_move_played", handleRandomMovePlayed);

    return () => {
      socket.off("start_game", handleStartGame);
      socket.off("game_update", handleGameUpdate);
      socket.off("player_left", handlePlayerLeft);
      socket.off("timer_update", handleTimeUpdate);
      socket.off("random_move_played", handleRandomMovePlayed);
    };
  }, [username]);

  const resetGameState = () => {
    setRoomId(null);
    setPlayerNumber(null);
    setGameState(null);
  };

  // Join matchmaking queue
  const joinMatchmaking = useCallback(() => {
    if (!username.trim()) {
      setError("لطفاً نام خود را وارد کنید.");
      return;
    }
    setConnecting(true);
    socket.emit("join_queue", { username }, (response: any) => {
      setConnecting(false);
      if (!response.success) {
        setError(response.message || "اتصال به صف با شکست مواجه شد.");
      }
    });
  }, [username]);

  // Make a move
  const makeMove = useCallback((start: Coordinates, end: Coordinates) => {
    if (!roomId || !playerNumber || !gameState) return;

    socket.emit("make_move", { 
      roomId, 
      move: { start, end, player: playerNumber } 
    }, (response: any) => {
      if (!response.success) {
        setError(response.message || "حرکت نامعتبر بود.");
      } else if (gameState.soundEnabled) {
        // Play move sound
        moveSound.current?.play().catch(e => console.log("Move sound error:", e));
      }
    });
  }, [roomId, playerNumber, gameState]);

  // Check if line exists
  const lineExists = useCallback((start: Coordinates, end: Coordinates) => {
    if (!gameState) return false;
    
    return gameState.lines.some(line => 
      (line.start.row === start.row && line.start.col === start.col &&
       line.end.row === end.row && line.end.col === end.col) ||
      (line.start.row === end.row && line.start.col === end.col &&
       line.end.row === start.row && line.end.col === start.col)
    );
  }, [gameState]);

  // Toggle sound
  const toggleSound = useCallback(() => {
    setGameState(prev => {
      if (!prev) return null;
      const newSoundEnabled = !prev.soundEnabled;
      
      // Handle background music
      if (backgroundSound.current) {
        if (newSoundEnabled) {
          backgroundSound.current.loop = true;
          backgroundSound.current.play().catch(e => console.log("Background sound error:", e));
        } else {
          backgroundSound.current.pause();
        }
      }
      
      return { 
        ...prev, 
        soundEnabled: newSoundEnabled 
      };
    });
  }, []);

  // Toggle pause game
  const togglePause = useCallback(() => {
    if (!roomId) return;
    socket.emit("pause_game", { roomId }, (response: any) => {
      if (!response.success) {
        setError(response.message || "توقف بازی با خطا مواجه شد.");
      }
    });
  }, [roomId]);

  // Leave game
  const leaveGame = useCallback(() => {
    if (!roomId) return;
    socket.emit("leave_room", { roomId }, (response: any) => {
      if (response.success) {
        resetGameState();
      } else {
        setError(response.message || "خطا در خروج از بازی.");
      }
    });
  }, [roomId]);

  // Render game board
  const renderGameBoard = useMemo(() => {
    if (!gameState) return null;

    const gridWidth = GRID_SIZE * cellSize + gridPadding;
    const gridHeight = GRID_SIZE * cellSize + gridPadding;

    return (
      <div className="relative bg-white rounded-lg shadow-lg overflow-hidden " 
          //  style={{ width: `${gridWidth}px`, height: `${gridHeight}px` }}
           style={{ width: `${gridWidth}px`, height: `${gridHeight}px` }}
           
           >
        
        {/* Dots */}
        {Array.from({ length: GRID_SIZE }).map((_, row) =>
          Array.from({ length: GRID_SIZE }).map((_, col) => (
            <div
              key={`dot-${row}-${col}`}
              className="absolute bg-gray-800 rounded-full"
              style={{
                width: `${DOT_SIZE}px`,
                height: `${DOT_SIZE}px`,
                left: `${col * cellSize + gridPadding - DOT_SIZE / 2}px`,
                top: `${row * cellSize + gridPadding - DOT_SIZE / 2}px`,
                zIndex: 20
              }}
            />
          ))
        )}

        {/* Lines */}
        {gameState.lines.map((line, index) => {
          const isHorizontal = line.start.row === line.end.row;
          const startCol = Math.min(line.start.col, line.end.col);
          const startRow = Math.min(line.start.row, line.end.row);
          const left = isHorizontal
            ? startCol * cellSize + gridPadding
            : line.start.col * cellSize + gridPadding - LINE_THICKNESS / 2;
          const top = isHorizontal
            ? line.start.row * cellSize + gridPadding - LINE_THICKNESS / 2
            : startRow * cellSize + gridPadding;
          const width = isHorizontal ? cellSize : LINE_THICKNESS;
          const height = isHorizontal ? LINE_THICKNESS : cellSize;

          const lineColor = line.player === 1 ? "#e91e63" : "#4a90e2";

          return (
            <motion.div
              key={`line-${index}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${height}px`,
                backgroundColor: lineColor,
                zIndex: 10,
                borderRadius: `${LINE_THICKNESS / 2}px`
              }}
            />
          );
        })}

        {/* Boxes */}
        {gameState.boxes.map((box, index) => {
          const isNewBox = index >= prevBoxesCount;
          return (
            <motion.div
              key={`box-${box.id}`}
              initial={isNewBox ? { scale: 0.5, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center"
              style={{
                position: "absolute",
                left: `${box.topLeft.col * cellSize + gridPadding}px`,
                top: `${box.topLeft.row * cellSize + gridPadding}px`,
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                backgroundColor: box.player === 1 ? "rgba(233, 30, 99, 0.2)" : "rgba(74, 144, 226, 0.2)",
                border: `2px solid ${box.player === 1 ? "#e91e63" : "#4a90e2"}`,
                zIndex: 5
              }}
            >
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
                className={`font-bold text-xl ${box.player === 1 ? "text-red-500" : "text-blue-500"}`}
              >
                {
                // box.player === 1 ? "X" : "O"
                }
              </motion.span>
            </motion.div>
          );
        })}

        {/* Clickable areas for horizontal lines */}
        {Array.from({ length: GRID_SIZE }).map((_, row) =>
          Array.from({ length: GRID_SIZE - 1 }).map((_, col) => (
            <div
              key={`h-${row}-${col}`}
              className={`absolute ${playerNumber === gameState.currentPlayer && 
                gameState.gameStatus === "active" && 
                !gameState.isPaused &&
                !lineExists({ row, col }, { row, col: col + 1 }) ? 
                "cursor-pointer hover:bg-gray-200 hover:opacity-20" : "cursor-not-allowed"}`}
              style={{
                left: `${col * cellSize + gridPadding + DOT_SIZE / 2}px`,
                top: `${row * cellSize + gridPadding - CLICKABLE_AREA_PADDING}px`,
                width: `${cellSize - DOT_SIZE}px`,
                height: `${CLICKABLE_AREA_PADDING * 2}px`,
                zIndex: 30
              }}
              onClick={() => {
                if (playerNumber === gameState.currentPlayer && 
                    gameState.gameStatus === "active" &&
                    !gameState.isPaused &&
                    !lineExists({ row, col }, { row, col: col + 1 })) {
                  makeMove({ row, col }, { row, col: col + 1 });
                }
              }}
            />
          ))
        )}

        {/* Clickable areas for vertical lines */}
        {Array.from({ length: GRID_SIZE - 1 }).map((_, row) =>
          Array.from({ length: GRID_SIZE }).map((_, col) => (
            <div
              key={`v-${row}-${col}`}
              className={`absolute ${playerNumber === gameState.currentPlayer && 
                gameState.gameStatus === "active" && 
                !gameState.isPaused &&
                !lineExists({ row, col }, { row: row + 1, col }) ? 
                "cursor-pointer hover:bg-gray-200 hover:opacity-20" : "cursor-not-allowed"}`}
              style={{
                left: `${col * cellSize + gridPadding - CLICKABLE_AREA_PADDING}px`,
                top: `${row * cellSize + gridPadding + DOT_SIZE / 2}px`,
                width: `${CLICKABLE_AREA_PADDING * 2}px`,
                height: `${cellSize - DOT_SIZE}px`,
                zIndex: 30
              }}
              onClick={() => {
                if (playerNumber === gameState.currentPlayer && 
                    gameState.gameStatus === "active" &&
                    !gameState.isPaused &&
                    !lineExists({ row, col }, { row: row + 1, col })) {
                  makeMove({ row, col }, { row: row + 1, col });
                }
              }}
            />
          ))
        )}
      </div>
    );
  }, [gameState, makeMove, playerNumber, lineExists, prevBoxesCount, cellSize, gridPadding]);

  // Handle new game
  const handleNewGame = useCallback(() => {
    if (!username.trim()) {
      setError("لطفاً نام خود را وارد کنید.");
      return;
    }
    resetGameState();
    setError(null);
    joinMatchmaking();
  }, [joinMatchmaking, username]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-start rtl p-4 pb-16">
      {/* Authentication & Matchmaking */}
      {!roomId && !gameState && (
        <div className="mt-10 mb-5 flex flex-col items-center w-full max-w-md">
          <h1 className="text-3xl font-bold text-white mb-6">بازی نقطه و خط آنلاین</h1>

          <input
            type="text"
            placeholder="نام شما"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="px-4 py-2 mb-4 rounded-md w-full text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
            
          <button
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors w-full"
            onClick={joinMatchmaking}
            disabled={connecting}
          >
            {connecting ? "در حال اتصال..." : "پیوستن به بازی"}
          </button>

          {error && <p className="text-red-500 mt-4">{error}</p>}

          {connecting && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg text-center max-w-sm w-full">
                <h2 className="text-xl font-bold mb-4">در حال جستجوی حریف...</h2>
                <div className="animate-pulse">
                  <div className="w-12 h-12 mx-auto mb-4 bg-gray-200 rounded-full"></div>
                </div>
                <p className="text-sm text-gray-600">لطفاً منتظر بمانید...</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game Screen */}
      {gameState && (
        <div className="mt-2 mb-2 flex flex-col items-center w-full max-w-4xl border border-black bg-white">
          {/* Header with controls */}
          <div className="w-full flex justify-between items-center">
            {/* Desktop controls */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={toggleSound}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
                aria-label={gameState.soundEnabled ? "صدا خاموش" : "صدا روشن"}
              >
                {gameState.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
            </div>
            
            {/* Mobile menu */}
            <div className="md:hidden">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <MoreVertical size={20} />
              </button>
              
              {showMobileMenu && (
                <div className="absolute right-4 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                  <div className="p-1">
                    <button 
                      onClick={toggleSound}
                      className="flex items-center w-full text-right px-4 py-2 text-sm hover:bg-gray-100 rounded"
                    >
                      {gameState.soundEnabled ? <Volume2 size={16} className="ml-2" /> : <VolumeX size={16} className="ml-2" />}
                      {gameState.soundEnabled ? "صدا خاموش" : "صدا روشن"}
                    </button>
                    
                    <button
                      onClick={leaveGame}
                      className="flex items-center w-full text-right px-4 py-2 text-sm hover:bg-gray-100 rounded text-red-500"
                    >
                      خروج از بازی
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Players with avatars and progress bars */}
          <div className="flex flex-col justify-between items-center w-full mb-4 max-w-2xl border border-black">
         
          

          {/* Game Board */}
          <div className="relative border rounded">
            <div className="flex items-center justify-evenly px-5">
             <div className="relative  rounded flex flex-col items-center justify-center gap-y-3">
              <PlayerAvatar
                player={1}
                isActive={gameState.currentPlayer === 1 && gameState.gameStatus === "active" && !gameState.isPaused}
                playerNames={gameState.playerNames}
                isCurrentUser={playerNumber === 1}
                score={gameState.scores.player1}
                timeLeft={gameState.currentPlayer === 1 ? gameState.timeLeft : TURN_TIME}
              />
            </div>

             <div className="flex flex-col items-center mx-4">
               <div className="rounded-md font-bold  text-4xl text-black">VS</div>
             </div>

             <div className="relative  rounded flex flex-col items-center justify-center gap-y-3">
              <PlayerAvatar
                player={2}
                isActive={gameState.currentPlayer === 2 && gameState.gameStatus === "active" && !gameState.isPaused}
                playerNames={gameState.playerNames}
                isCurrentUser={playerNumber === 2}
                score={gameState.scores.player2}
                timeLeft={gameState.currentPlayer === 2 ? gameState.timeLeft : TURN_TIME}
              />
             </div>
             </div>
            {renderGameBoard}
          </div>
          </div>
          {/* Game Over Modal */}
          <AnimatePresence>
            {gameState.gameStatus === "ended" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
              >
                <motion.div
                  initial={{ scale: 0.8, y: -100 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="bg-white p-6 sm:p-8 rounded-lg text-center max-w-sm w-full relative overflow-hidden"
                >
                  <div className="relative z-10">
                    <motion.div
                      initial={{ rotate: -10 }}
                      animate={{ rotate: 10 }}
                      transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                      className="w-20 h-20 mx-auto mb-4 bg-yellow-400 rounded-full flex items-center justify-center text-4xl"
                    >
                      {gameState.winner ? "🏆" : "🤝"}
                    </motion.div>
                    <h2 className="text-xl sm:text-2xl font-bold mb-4">
                      {gameState.winner
                        ? `${gameState.playerNames[`player${gameState.winner}`]} برنده شد!`
                        : "بازی مساوی شد!"}
                    </h2>
                    <div className="flex justify-center space-x-8 mb-6">
                      <div>
                        <div className="text-3xl font-bold">{gameState.scores.player1}</div>
                        <div className="text-sm">{gameState.playerNames.player1}</div>
                      </div>
                      <div>
                        <div className="text-3xl font-bold">{gameState.scores.player2}</div>
                        <div className="text-sm">{gameState.playerNames.player2}</div>
                      </div>
                    </div>
                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                      onClick={handleNewGame}
                    >
                      بازی جدید
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Random Move Message */}
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="fixed top-10 bg-yellow-300 text-black px-4 py-2 rounded-lg shadow-lg z-50"
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Game Status Bar */}
      {gameState && <GameStatusBar gameState={gameState} />}

      {/* Error Modal */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-white p-6 rounded-lg text-center max-w-sm w-full"
            >
              <h2 className="text-lg font-bold mb-4">خطا</h2>
              <p className="mb-4">{error}</p>
              <button
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                onClick={() => setError(null)}
              >
                باشه
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio elements */}
      <audio ref={moveSound} src="/audio/line.wav" preload="auto" />
      <audio ref={boxSound} src="/audio/box.wav" preload="auto" />
      <audio ref={victorySound} src="/audio/victory.mp3" preload="auto" />
      <audio ref={backgroundSound} src="/audio/background.mp3" preload="auto" />
    </div>
  );
};

export default DotLineGame;