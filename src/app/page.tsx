import styles from "./page.module.css";
import GameArea from "../components/game-area/game-area";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <GameArea />
      </main>
    </div>
  );
}
