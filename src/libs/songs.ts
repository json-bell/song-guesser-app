import apiClient from "./apiClient";
import {
  GameConfig,
  GameStartResponse,
  GuessResponse,
  RandomSongResponse,
} from "./gameTypes";

export async function fetchSong(songId: number): Promise<GameStartResponse> {
  const response = await apiClient.get<GameStartResponse>(
    `/game/start/${songId}`,
  );
  return response.data;
}

export async function fetchRandomSongId(): Promise<number> {
  const response = await apiClient.get<RandomSongResponse>("/songs/random");
  return response.data.song_id;
}

export async function fetchGuess(
  { songId, difficulty }: GameConfig,
  guess: string,
): Promise<GuessResponse> {
  const response = await apiClient.get<GuessResponse>(`/game/guess/${songId}`, {
    params: { guess, ...difficulty },
  });
  return response.data;
}
