import type { MusicResponse } from "~/types/music";

const emptyMusic = (): MusicResponse => ({
  profileUrl: "",
  stats: {
    listens: 0,
    artists: null,
    tracks: null,
  },
  recentTracks: [],
  topTracks: [],
  topArtists: [],
});

export function useMusic(
  options: { immediate?: boolean; server?: boolean } = {},
) {
  return useFetch<MusicResponse>("/api/listenbrainz", {
    key: "listenbrainz",
    default: emptyMusic,
    immediate: options.immediate ?? true,
    server: options.server ?? true,
  });
}
