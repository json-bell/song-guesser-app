import apiClient from "./apiClient";
import {
  DailySongResponse,
  FailedGuess,
  GameConfig,
  GameStartResponse,
  GuessesResponse,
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

export async function fetchDailySong(): Promise<DailySongResponse> {
  const response = await apiClient.get<DailySongResponse>("/songs/daily");
  return response.data;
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

// The most the API takes in one request.
const MAX_GUESSES = 500;

/** One result per guess, in order. Fails as a whole if any request does. */
export async function fetchGuesses(
  { songId, difficulty }: GameConfig,
  guesses: string[],
): Promise<(GuessResponse | FailedGuess)[]> {
  const results: (GuessResponse | FailedGuess)[] = [];
  for (let start = 0; start < guesses.length; start += MAX_GUESSES) {
    const response = await apiClient.post<GuessesResponse>(
      `/game/guesses/${songId}`,
      { guesses: guesses.slice(start, start + MAX_GUESSES), ...difficulty },
    );
    results.push(...response.data.results);
  }
  return results;
}
