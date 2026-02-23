import React, { useState, useEffect, useCallback, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import cn from 'classnames';
import useSound from '../hooks/useSound'; // Importar el nuevo hook

const colors = ['green', 'red', 'yellow', 'blue'];

const SimonSays = () => {
  const [sequence, setSequence] = useState([]);
  const playerSequence = useRef([]);
  const [activeColor, setActiveColor] = useState(null);
  const [gameState, setGameState] = useState('start');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const storedHighScore = localStorage.getItem('simonSaysHighScore');
    return storedHighScore ? parseInt(storedHighScore, 10) : 0;
  });

  const playGreen = useSound('simon-green.mp3');
  const playRed = useSound('simon-red.mp3');
  const playYellow = useSound('simon-yellow.mp3');
  const playBlue = useSound('simon-blue.mp3');
  const playGameOver = useSound('game-over.mp3');
  const playRoundWin = useSound('round-win.mp3');

  const playSound = useCallback((color) => {
    switch (color) {
      case 'green': playGreen(); break;
      case 'red': playRed(); break;
      case 'yellow': playYellow(); break;
      case 'blue': playBlue(); break;
      case 'gameOver': playGameOver(); break;
      case 'roundWin': playRoundWin(); break;
      default: return;
    }
  }, [playGreen, playRed, playYellow, playBlue, playGameOver, playRoundWin]);

  const handleGameOver = useCallback((finalScore) => {
    setGameState('gameOver');
    playSound('gameOver');
    setHighScore(prevHighScore => {
      if (finalScore > prevHighScore) {
        localStorage.setItem('simonSaysHighScore', finalScore.toString());
        return finalScore;
      }
      return prevHighScore;
    });
  }, [playSound]);

  const addToSequence = useCallback(() => {
    const newColor = colors[Math.floor(Math.random() * 4)];
    setSequence(prev => [...prev, newColor]);
  }, []);

  const startGame = () => {
    setSequence([]);
    playerSequence.current = [];
    setScore(0);
    setSequence([colors[Math.floor(Math.random() * 4)]]);
    setGameState('sequence');
  };

  useEffect(() => {
    if (gameState === 'sequence' && sequence.length > 0) {
      let isMounted = true;
      const showSequence = (index) => {
        if (!isMounted) return;
        if (index < sequence.length) {
          setActiveColor(sequence[index]);
          playSound(sequence[index]);
          setTimeout(() => {
            if (!isMounted) return;
            setActiveColor(null);
            setTimeout(() => showSequence(index + 1), 250);
          }, 500);
        } else {
          setGameState('player');
        }
      };
      const initialDelay = setTimeout(() => {
        showSequence(0);
      }, 1000);
      return () => {
        isMounted = false;
        clearTimeout(initialDelay);
      };
    }
  }, [sequence, gameState, playSound]);
  
  const handleColorClick = useCallback((color) => {
    if (gameState !== 'player') return;
    playSound(color);

    playerSequence.current.push(color);
    const isInvalid = playerSequence.current.some((c, index) => sequence[index] !== c);

    if (isInvalid) {
      handleGameOver(score);
      playerSequence.current = [];
      return;
    }

    if (playerSequence.current.length === sequence.length) {
      playSound('roundWin');
      setScore(prev => prev + 1);
      addToSequence();
      setGameState('sequence');
      playerSequence.current = [];
    }
  }, [gameState, playSound, score, sequence, handleGameOver, addToSequence]);


  const colorClasses = {
    green: 'bg-emerald-500 border-emerald-700',
    red: 'bg-rose-500 border-rose-700',
    yellow: 'bg-amber-400 border-amber-600',
    blue: 'bg-sky-500 border-sky-700',
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg text-brand-text p-4 sm:p-6">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8">Simon Says</h1>
      <div className="mb-4 text-2xl">Puntuación: {score} | Puntuación Máxima: {highScore}</div>
      
      <AnimatePresence>
        {gameState === 'start' && (
          <motion.button
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            onClick={startGame}
            className="px-8 py-4 bg-brand-accent text-white font-bold rounded-full hover:brightness-110 transition-all mb-8"
          >
            Start Game
          </motion.button>
        )}

        {gameState === 'gameOver' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex flex-col items-center mb-8 p-6 bg-brand-secondary rounded-lg border border-brand-accent shadow-lg text-brand-text"
          >
            <p className="text-4xl font-bold mb-4">¡Game Over!</p>
            <p className="text-2xl mb-4">Tu puntuación: {score}</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-brand-accent text-white font-bold rounded-full hover:brightness-110 transition-colors"
            >
              Play Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4 my-8 w-full max-w-xs sm:max-w-sm md:max-w-md">
        {colors.map((color) => {
          const isActive = activeColor === color;
          const isResting = gameState !== 'player' && !isActive;

          return (
            <div
              key={color}
              onClick={() => handleColorClick(color)}
              className={cn(
                "w-full aspect-square rounded-lg cursor-pointer transition-all duration-200 border-4",
                colorClasses[color],
                {
                  'scale-105 brightness-125 border-solid border-white/50': isActive,
                  'grayscale-[0.4] opacity-80': isResting,
                  'hover:brightness-125': gameState === 'player', // Efecto hover solo cuando es el turno del jugador
                  'pointer-events-none': gameState !== 'player',
                }
              )}
            ></div>
          );
        })}
      </div>

      {gameState === 'sequence' && <p className="text-xl">Watch the sequence...</p>}
      {gameState === 'player' && <p className="text-xl">Your turn!</p>}
    </div>
  );
};

export default SimonSays;
