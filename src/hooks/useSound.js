import { useRef, useCallback } from 'react';

const useSound = (soundFileName) => {
  // Usamos useRef para mantener la instancia de Audio a través de los renders
  const audioRef = useRef(new Audio(`/sounds/${soundFileName}`));

  const play = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0; // Reinicia el sonido al principio
      audioRef.current.play().catch(e => console.error("Error playing sound:", e)); // Manejar posibles errores de reproducción
    }
  }, []); // La función play no tiene dependencias que cambien, por lo que useCallback es eficiente

  return play;
};

export default useSound;