import GameSetup from "@/components/game-setup/game-setup";
import { parseNewGameConfig } from "@/libs/gameConfig";

export default async function NewGamePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const initialConfig = parseNewGameConfig(await searchParams);
  return <GameSetup initialConfig={initialConfig} />;
}
