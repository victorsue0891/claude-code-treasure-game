import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Button } from './components/ui/button';
import { AuthModal } from './components/AuthModal';
import { useAuth } from './contexts/AuthContext';
import { api } from './lib/api';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';
import keyIcon from './assets/key.png';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const { user, isGuest, isLoading, signOut, playAsGuest } = useAuth();
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: 'signin' | 'signup' }>({
    open: false,
    tab: 'signin',
  });
  const [scoreSaved, setScoreSaved] = useState(false);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
    setScoreSaved(false);
  };

  useEffect(() => {
    if (user || isGuest) {
      initializeGame();
    }
  }, [user, isGuest]);

  // Save score when game ends and user is logged in
  useEffect(() => {
    if (gameEnded && user && !scoreSaved) {
      setScoreSaved(true);
      api.post('/api/scores', { score })
        .then(() => toast.success('Score saved!'))
        .catch(() => toast.error('Failed to save score'));
    }
  }, [gameEnded, user, score, scoreSaved]);

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    const box = boxes.find(b => b.id === boxId);
    if (!box || box.isOpen) return;
    new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound).play();

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          const newScore = box.hasTreasure ? score + 100 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  // Landing screen
  if (!isLoading && !user && !isGuest) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center p-8">
          <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border-2 border-amber-300 max-w-sm w-full">
            <h1 className="text-3xl mb-2 text-amber-900">🏴‍☠️ Treasure Hunt!</h1>
            <p className="text-amber-700 mb-6 text-sm">Sign in to save your scores, or play as a guest.</p>
            <div className="flex flex-col gap-3">
              <Button
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => setAuthModal({ open: true, tab: 'signin' })}
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                className="border-amber-400 text-amber-800 hover:bg-amber-50"
                onClick={() => setAuthModal({ open: true, tab: 'signup' })}
              >
                Sign Up
              </Button>
              <Button
                variant="ghost"
                className="text-amber-600"
                onClick={playAsGuest}
              >
                Play as Guest
              </Button>
            </div>
          </div>
        </div>
        <AuthModal
          open={authModal.open}
          onOpenChange={(open) => setAuthModal(prev => ({ ...prev, open }))}
          defaultTab={authModal.tab}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      {/* User header */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-6">
        {user ? (
          <>
            <span className="text-amber-800 text-sm">Hello, <strong>{user.username}</strong></span>
            <Button variant="outline" size="sm" onClick={signOut} className="border-amber-400 text-amber-800 hover:bg-amber-50">
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <span className="text-amber-600 text-sm italic">Playing as guest</span>
            <Button variant="ghost" size="sm" className="text-amber-600" onClick={() => setAuthModal({ open: true, tab: 'signin' })}>
              Sign In
            </Button>
          </>
        )}
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
        <p className="text-amber-800 mb-4">
          Click on the treasure chests to discover what's inside!
        </p>
        <p className="text-amber-700 text-sm">
          💰 Treasure: +$100 | 💀 Skeleton: -$50
        </p>
      </div>

      <div className="mb-8 flex items-center justify-center gap-4">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">Current Score: </span>
          <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${score}
          </span>
        </div>
        {boxes.some(box => box.isOpen) && (
          <div className={`text-xl font-bold p-3 rounded-lg border-2 ${
            score > 0 ? 'bg-green-100 text-green-700 border-green-400' :
            score === 0 ? 'bg-amber-100 text-amber-700 border-amber-400' :
            'bg-red-100 text-red-700 border-red-400'
          }`}>
            {score > 0 ? 'Win' : score === 0 ? 'Tie' : 'Loss'}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map((box) => (
          <motion.div
            key={box.id}
            className="group flex flex-col items-center"
            style={{ cursor: box.isOpen ? 'default' : `url(${keyIcon}), pointer` }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{
                rotateY: box.isOpen ? 180 : 0,
                scale: box.isOpen ? 1.1 : 1
              }}
              transition={{
                duration: 0.6,
                ease: "easeInOut"
              }}
              className="relative flex items-center justify-center"
            >
              <img
                src={box.isOpen
                  ? (box.hasTreasure ? treasureChest : skeletonChest)
                  : closedChest
                }
                alt={box.isOpen
                  ? (box.hasTreasure ? "Treasure!" : "Skeleton!")
                  : "Treasure Chest"
                }
                className="w-48 h-48 object-contain drop-shadow-lg"
              />

              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure ? (
                    <div className="text-2xl animate-bounce">✨💰✨</div>
                  ) : (
                    <div className="text-2xl animate-pulse">💀👻💀</div>
                  )}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$100' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">
                  Click to open!
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {gameEnded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
            <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
            <p className="text-lg text-amber-800">
              Final Score: <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${score}
              </span>
            </p>
            <p className="text-sm text-amber-600 mt-2">
              {boxes.some(box => box.isOpen && box.hasTreasure)
                ? 'Treasure found! Well done, treasure hunter! 🎉'
                : 'No treasure found this time! Better luck next time! 💀'}
            </p>
          </div>

          <Button
            onClick={initializeGame}
            className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Play Again
          </Button>
        </motion.div>
      )}

      <AuthModal
        open={authModal.open}
        onOpenChange={(open) => setAuthModal(prev => ({ ...prev, open }))}
        defaultTab={authModal.tab}
      />
    </div>
  );
}
