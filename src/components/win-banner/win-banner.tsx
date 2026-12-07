import { GameStats } from "@/libs/gameStats";

type WinBannerProps = {
  stats: GameStats;
};

const WinBanner = ({ stats }: WinBannerProps) => {
  const guessLabel = stats.guessCount === 1 ? "guess" : "guesses";
  return (
    <section className="border-2 border-green-500 bg-[#111] p-[8px] rounded-[8px] my-2">
      <p className="text-xl font-bold">
        You won! In {stats.guessCount} {guessLabel}
      </p>
      <p>
        Lyric words: {stats.lyricWordsRevealed} / {stats.lyricWordsTotal}{" "}
        revealed · {stats.lyricWordsHinted} hinted
      </p>
    </section>
  );
};

export default WinBanner;
