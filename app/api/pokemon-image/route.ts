import { createDecipheriv } from "crypto";
import { NextRequest, NextResponse } from "next/server";

const SECRET =
  process.env.POKEMON_SECRET ?? "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";
const ALGORITHM = "aes-256-cbc";
const KEY = Buffer.from(SECRET.padEnd(32, "0").slice(0, 32));

function decrypt(token: string): string {
  const [ivHex, encHex] = token.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const encrypted = Buffer.from(encHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
    "utf8"
  );
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return new NextResponse("Missing token", { status: 400 });
  }

  let url: string;
  try {
    url = decrypt(token);
  } catch {
    return new NextResponse("Invalid token", { status: 400 });
  }

  const res = await fetch(url);
  if (!res.ok) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const contentType = res.headers.get("content-type") ?? "image/png";
  const buffer = await res.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
