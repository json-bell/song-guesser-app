import GameArea from "@/components/game-area/game-area";
import { gameUrl, parseGameConfig } from "@/libs/gameConfig";
import Link from "next/link";

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ songId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const config = parseGameConfig((await params).songId, await searchParams);

  if (!config) {
    return (
      <div>
        <p>
          That game link isn&apos;t valid: the song ID must be a whole number,
          and each threshold a number from 0 to 1.
        </p>
        <Link href="/daily" className="underline">
          Play today&apos;s song
        </Link>
      </div>
    );
  }

  // Keyed by the URL so a different song or difficulty always starts a fresh game.
  return <GameArea key={gameUrl(config)} config={config} />;
}
