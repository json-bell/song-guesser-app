import Daily from "@/components/daily/daily";
import { parseNewGameConfig } from "@/libs/gameConfig";

export default async function DailyPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { difficulty } = parseNewGameConfig(await searchParams);
  return <Daily initialDifficulty={difficulty} />;
}
