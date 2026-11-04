import { redirect } from "next/navigation";

// No homepage yet: go straight to setting up a game.
export default function Home() {
  redirect("/new-game");
}
