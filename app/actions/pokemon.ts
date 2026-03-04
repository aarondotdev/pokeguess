"use server";

import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const SECRET =
  process.env.POKEMON_SECRET ?? "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

const ALGORITHM = "aes-256-cbc";
const KEY = Buffer.from(SECRET.padEnd(32, "0").slice(0, 32));

function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

function decrypt(token: string): string {
  const [ivHex, encHex] = token.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const encrypted = Buffer.from(encHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export async function getRandomPokemon() {
  const id = Math.floor(Math.random() * 898) + 1;
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const data = await res.json();

  const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

  return {
    token: encrypt(data.name),
    imageToken: encrypt(imageUrl),
  };
}

export async function checkGuess(guess: string, token: string) {
  const name = decrypt(token);
  const correct = guess.trim().toLowerCase() === name.toLowerCase();
  return { correct, name: correct ? name : null };
}

export async function revealPokemon(token: string) {
  return decrypt(token);
}
