"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getRandomPokemon,
  checkGuess,
  revealPokemon,
} from "@/app/actions/pokemon";

export default function PokemonGame({ devMode }: { devMode?: boolean }) {
  const [token, setToken] = useState("");
  const [imageSrc, setImageSrc] = useState("");
  const [name, setName] = useState("");
  const [guess, setGuess] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawToCanvas = useCallback(
    (src: string, silhouette: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        canvas.width = 256;
        canvas.height = 256;
        ctx.clearRect(0, 0, 256, 256);

        // Draw with padding
        const pad = 16;
        const size = 256 - pad * 2;
        ctx.drawImage(img, pad, pad, size, size);

        if (silhouette) {
          // Replace all visible pixels with black
          const imageData = ctx.getImageData(0, 0, 256, 256);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
              data[i] = 0; // R
              data[i + 1] = 0; // G
              data[i + 2] = 0; // B
            }
          }
          ctx.putImageData(imageData, 0, 0);
        }
      };
      img.src = src;
    },
    []
  );

  const fetchPokemon = useCallback(async () => {
    setLoading(true);
    setRevealed(false);
    setGuess("");
    setWrong(false);
    setName("");
    setImageSrc("");

    const data = await getRandomPokemon();
    setToken(data.token);
    const src = `/api/pokemon-image?token=${encodeURIComponent(data.imageToken)}`;
    setImageSrc(src);
    setLoading(false);
  }, []);

  // Draw silhouette when image loads
  useEffect(() => {
    if (imageSrc && !revealed) {
      drawToCanvas(imageSrc, true);
    }
  }, [imageSrc, drawToCanvas, revealed]);

  // Redraw in color on reveal
  useEffect(() => {
    if (revealed && imageSrc) {
      drawToCanvas(imageSrc, false);
    }
  }, [revealed, imageSrc, drawToCanvas]);

  useEffect(() => {
    fetchPokemon();
  }, [fetchPokemon]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || revealed) return;

    const result = await checkGuess(guess, token);
    if (result.correct && result.name) {
      setName(result.name);
      setRevealed(true);
      setWrong(false);
    } else {
      setWrong(true);
    }
  }

  async function handleReveal() {
    const revealedName = await revealPokemon(token);
    if (revealedName) {
      setName(revealedName);
      setRevealed(true);
      setWrong(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex aspect-square w-64 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
        {loading ? (
          <div className="text-zinc-400">Loading...</div>
        ) : (
          <canvas
            ref={canvasRef}
            width={256}
            height={256}
            className="h-full w-full"
          />
        )}
      </div>

      {revealed && name && (
        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          It&apos;s {name.charAt(0).toUpperCase() + name.slice(1)}!
        </p>
      )}

      {!revealed && (
        <form onSubmit={handleSubmit} className="flex w-full max-w-xs gap-2">
          <input
            type="text"
            value={guess}
            onChange={(e) => {
              setGuess(e.target.value);
              setWrong(false);
            }}
            placeholder="Enter Pokemon name..."
            className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !guess.trim()}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Guess
          </button>
        </form>
      )}

      {devMode && !revealed && !loading && (
        <button
          onClick={handleReveal}
          className="rounded-md border border-yellow-500 px-3 py-1.5 text-xs font-medium text-yellow-500 transition-colors hover:bg-yellow-500/10"
        >
          Reveal (dev)
        </button>
      )}

      {wrong && (
        <p className="text-sm font-medium text-red-500">Try again!</p>
      )}

      {revealed && (
        <button
          onClick={fetchPokemon}
          className="rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Next Pokemon
        </button>
      )}
    </div>
  );
}
