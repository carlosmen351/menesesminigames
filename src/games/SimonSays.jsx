import React, { useState, useEffect, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import cn from 'classnames';
import useSound from '../hooks/useSound'; // Importar el nuevo hook

const colors = ['green', 'red', 'yellow', 'blue'];

const SimonSays = () => {
  const [sequence, setSequence] = useState([]);
  const [playerSequence, setPlayerSequence] = useState([]);
  const [activeColor, setActiveColor] = useState(null); // Color que se está mostrando en la secuencia
  const [gameState, setGameState] = useState('start'); // 'start', 'sequence', 'player', 'gameOver'
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const storedHighScore = localStorage.getItem('simonSaysHighScore');
    return storedHighScore ? parseInt(storedHighScore, 10) : 0;
  });

  // Inicializar los sonidos usando el hook useSound
  const playGreen = useSound('simon-green.mp3');
  const playRed = useSound('simon-red.mp3');
  const playYellow = useSound('simon-yellow.mp3');
  const playBlue = useSound('simon-blue.mp3');
  const playGameOver = useSound('game-over.mp3');
  const playRoundWin = useSound('round-win.mp3');

  // Función para reproducir un sonido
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
  // Comprueba si la secuencia del jugador es incorrecta
  const isPlayerSequenceInvalid = playerSequence.some((color, index) => sequence[index] !== color);

  // Rule 2 & 3: Logic Shifting & LocalStorage Synchronization for Game Over
  const handleGameOver = useCallback((finalScore) => {
    setGameState('gameOver');
    playSound('gameOver'); // Reproduce sonido de Game Over
    setHighScore(prevHighScore => { // Rule 1: Functional update
      if (finalScore > prevHighScore) {
        localStorage.setItem('simonSaysHighScore', finalScore.toString());
        return finalScore;
      }
      return prevHighScore;
    });
  }, [playSound]); // score is removed from dependencies as it's passed as an argument

  // Añade un color aleatorio a la secuencia
  const addToSequence = useCallback(() => {
    const newColor = colors[Math.floor(Math.random() * 4)];
    setSequence(prev => [...prev, newColor]); // Rule 1: Functional update
  }, []); // Rule 1: setSequence is stable, so it can be removed from dependencies

  const startGame = () => {
    setSequence([]);
    setPlayerSequence([]);
    setScore(0);
    // Añade el primer color para el nuevo juego y luego transiciona al estado 'sequence'
    setSequence([colors[Math.floor(Math.random() * 4)]]);
    setGameState('sequence');
  };


  // Muestra la secuencia de colores al jugador
  useEffect(() => {
    if (gameState === 'sequence' && sequence.length > 0) {
      let isMounted = true;
      const showSequence = (index) => {
        if (!isMounted) return;
        if (index < sequence.length) {
          setActiveColor(sequence[index]);
          playSound(sequence[index]); // Reproduce el sonido del color activo usando la función playSound refactorizada
          setTimeout(() => {
            if (!isMounted) return;
            setActiveColor(null);
            setTimeout(() => showSequence(index + 1), 250);
          }, 500);
        } else {
          // Después de mostrar la secuencia completa, permite la entrada del jugador
          setGameState('player');
        }
      };
      // Pequeño retraso antes de empezar a mostrar la secuencia para que el jugador se prepare
      const initialDelay = setTimeout(() => {
        showSequence(0);
      }, 1000); // Retraso de 1 segundo antes de mostrar la secuencia
      return () => {
        isMounted = false;
        clearTimeout(initialDelay);
      };
    }
  }, [sequence, gameState, playSound]);

  // Maneja el clic del jugador en un color
  const handleColorClick = (color) => {
    if (gameState !== 'player') return;
    playSound(color); // Reproduce el sonido del color clicado

    setPlayerSequence(prevPlayerSequence => { // Rule 1: Functional update
      const newPlayerSequence = [...prevPlayerSequence, color];

      // Check if the current click makes the sequence invalid
      const isInvalid = newPlayerSequence.some((c, index) => sequence[index] !== c);

      if (isInvalid) {
        handleGameOver(score); // Rule 2 & 3: Call handleGameOver directly, passing current score
        return []; // Reset player sequence on game over
      }

      // If the player sequence is valid so far, check if the round is complete
      if (newPlayerSequence.length === sequence.length) {
        playSound('roundWin'); // Reproduce sonido de ronda ganada
        setScore(prev => prev + 1); // Increment score
        addToSequence(); // Add a new color for the next round
        setGameState('sequence'); // Transition to 'sequence' state to show the new sequence
        return []; // Reset player sequence for the next round
      }
      return newPlayerSequence;
    });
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
            className="px-8 py-4 bg-green-500 text-white font-bold rounded-full hover:bg-green-700 transition-colors mb-8"
          >
            Start Game
          </motion.button>
        )}

        {gameState === 'gameOver' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex flex-col items-center mb-8 p-6 bg-red-600 dark:bg-red-800 rounded-lg shadow-lg text-white"
          >
            <p className="text-4xl font-bold mb-4">¡Game Over!</p>
            <p className="text-2xl mb-4">Tu puntuación: {score}</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-blue-500 text-white font-bold rounded-full hover:bg-blue-700 transition-colors"
            >
              Play Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4 my-8 w-full max-w-xs sm:max-w-sm md:max-w-md">
        {colors.map((color) => (
          <div
            key={color}
            onClick={() => handleColorClick(color)}
            className={cn(
              "w-full aspect-square rounded-lg cursor-pointer transition-all duration-200 border-4", // Responsive sizing
              // Colores base y hover (estado por defecto cuando no está activo y no deshabilitado)
              {
                'border-green-800 bg-green-600 hover:bg-green-500': color === 'green',
                'border-red-800 bg-red-600 hover:bg-red-500': color === 'red',
                'border-yellow-800 bg-yellow-600 hover:bg-yellow-500': color === 'yellow',
                'border-blue-800 bg-blue-600 hover:bg-blue-500': color === 'blue',
              },
              // Estado inactivo (cuando no es el color activo)
              {
                'opacity-50': activeColor !== color,
              },
              // Estado activo (sobrescribe la opacidad inactiva y el fondo base)
              {
                'scale-110': activeColor === color, // Escala aumentada
                'shadow-[0_0_20px_5px_rgba(74,222,128,0.7)] bg-green-400': activeColor === 'green', // Resplandor y fondo más brillante
                'shadow-[0_0_20px_5px_rgba(248,113,113,0.7)] bg-red-400': activeColor === 'red',
                'shadow-[0_0_20px_5px_rgba(252,211,77,0.7)] bg-yellow-300': activeColor === 'yellow',
                'shadow-[0_0_20px_5px_rgba(96,165,250,0.7)] bg-blue-400': activeColor === 'blue',
              },
              // Estado deshabilitado (sobrescribe todo lo demás si aplica)
              {
                'pointer-events-none opacity-50': (gameState !== 'player' || gameState === 'gameOver'),
              }
            )}
          ></div>
        ))}
      </div>

      {!isPlayerSequenceInvalid && gameState === 'sequence' && <p className="text-xl">Watch the sequence...</p>}
      {!isPlayerSequenceInvalid && gameState === 'player' && <p className="text-xl">Your turn!</p>}
    </div>
  );
};

export default SimonSays;
