import { GameStats } from "@/libs/gameStats";

type WinBannerProps = {
  guessesToWin: number;
  stats: GameStats;
};

// The guesses are how long the win took, so they stay put. The lyric counts keep updating.
const WinBanner = ({ guessesToWin, stats }: WinBannerProps) => (
  <section className="border-2 border-success bg-surface p-[8px] rounded-[8px] my-2">
    <p className="text-xl font-bold">
      You won! In {guessesToWin} {guessesToWin === 1 ? "guess" : "guesses"}
    </p>
    <p>
      Lyric words: {stats.lyricWordsRevealed} / {stats.lyricWordsTotal} revealed
      · {stats.lyricWordsHinted} hinted
    </p>
    {stats.lyricWordsRevealed < stats.lyricWordsTotal && (
      <p className="text-muted">
        Keep guessing words to fill out the rest of the lyrics
      </p>
    )}
  </section>
);

export default WinBanner;
