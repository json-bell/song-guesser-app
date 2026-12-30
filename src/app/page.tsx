import { redirect } from "next/navigation";

// The daily song is the front door.
export default function Home() {
  redirect("/daily");
}
