import type {
  MusicResponse,
  MusicTopArtist,
  MusicTopTrack,
  MusicTrack,
} from "~/types/music";

interface ListenBrainzCover {
  caa_id?: number | null;
  caa_release_mbid?: string | null;
}

interface ListenBrainzListen {
  // Absent on the "playing now" listen.
  listened_at?: number;
  track_metadata: {
    track_name: string;
    artist_name: string;
    release_name?: string | null;
    additional_info?: { recording_mbid?: string | null };
    // Only present once ListenBrainz has matched the listen to MusicBrainz.
    mbid_mapping?: (ListenBrainzCover & { recording_mbid?: string }) | null;
  };
}

interface ListenBrainzTopRecording extends ListenBrainzCover {
  track_name: string;
  artist_name: string;
  recording_mbid?: string | null;
  listen_count: number;
}

interface ListenBrainzTopArtist {
  artist_name: string;
  artist_mbid?: string | null;
  listen_count: number;
}

interface ListenCountResponse {
  payload: { count: number };
}

interface ListensResponse {
  payload: { listens: ListenBrainzListen[] };
}

interface TopRecordingsResponse {
  payload: {
    recordings: ListenBrainzTopRecording[];
    total_recording_count: number;
  };
}

interface TopArtistsResponse {
  payload: {
    artists: ListenBrainzTopArtist[];
    total_artist_count: number;
  };
}

const imageUrl = (cover?: ListenBrainzCover | null) =>
  cover?.caa_id && cover.caa_release_mbid
    ? `https://coverartarchive.org/release/${cover.caa_release_mbid}/${cover.caa_id}-250.jpg`
    : null;

const searchUrl = (type: "artist" | "track", term: string) =>
  `https://listenbrainz.org/search/?${new URLSearchParams({
    search_term: term,
    search_type: type,
  })}`;

// Listens without a MusicBrainz match have no page of their own, so link to a
// search instead.
const trackUrl = (
  mbid: string | null | undefined,
  name: string,
  artist: string,
) =>
  mbid
    ? `https://listenbrainz.org/track/${encodeURIComponent(mbid)}/`
    : searchUrl("track", `${name} ${artist}`);

const artistUrl = (mbid: string | null | undefined, name: string) =>
  mbid
    ? `https://listenbrainz.org/artist/${encodeURIComponent(mbid)}/`
    : searchUrl("artist", name);

const toTrack = (
  { listened_at, track_metadata: track }: ListenBrainzListen,
  nowPlaying: boolean,
): MusicTrack => ({
  name: track.track_name,
  artist: track.artist_name,
  album: track.release_name || null,
  image: imageUrl(track.mbid_mapping),
  url: trackUrl(
    track.mbid_mapping?.recording_mbid || track.additional_info?.recording_mbid,
    track.track_name,
    track.artist_name,
  ),
  playedAt:
    !nowPlaying && listened_at
      ? new Date(listened_at * 1000).toISOString()
      : null,
  nowPlaying,
});

const getListenBrainzData = async (
  username: string,
): Promise<MusicResponse> => {
  const user = encodeURIComponent(username);
  const request = <T>(path: string, query: Record<string, string> = {}) =>
    $fetch<T>(`https://api.listenbrainz.org/1/${path}`, { query });

  const topQuery = { count: "6", range: "all_time" };
  // Statistics are computed periodically; until the first run for a user these
  // endpoints answer 204 with no body.
  const [listenCount, playingNow, recent, topRecordings, topArtists] =
    await Promise.all([
      request<ListenCountResponse>(`user/${user}/listen-count`),
      request<ListensResponse>(`user/${user}/playing-now`),
      request<ListensResponse>(`user/${user}/listens`, { count: "12" }),
      request<TopRecordingsResponse | undefined>(
        `stats/user/${user}/recordings`,
        topQuery,
      ),
      request<TopArtistsResponse | undefined>(
        `stats/user/${user}/artists`,
        topQuery,
      ),
    ]);

  const recentTracks = recent.payload.listens.map((listen) =>
    toTrack(listen, false),
  );
  // "Playing now" listens are not matched to MusicBrainz, so borrow the artwork
  // from an earlier listen of the same track when there is one.
  const currentTracks = playingNow.payload.listens.map((listen) => {
    const track = toTrack(listen, true);
    const earlier = recentTracks.find(
      ({ name, artist }) => name === track.name && artist === track.artist,
    );
    return { ...track, image: track.image || earlier?.image || null };
  });

  return {
    profileUrl: `https://listenbrainz.org/user/${user}/`,
    stats: {
      listens: listenCount.payload.count,
      artists: topArtists?.payload.total_artist_count ?? null,
      tracks: topRecordings?.payload.total_recording_count ?? null,
    },
    recentTracks: [...currentTracks, ...recentTracks],
    topTracks: (topRecordings?.payload.recordings ?? []).map(
      (track): MusicTopTrack => ({
        name: track.track_name,
        artist: track.artist_name,
        image: imageUrl(track),
        url: trackUrl(
          track.recording_mbid,
          track.track_name,
          track.artist_name,
        ),
        playCount: track.listen_count,
      }),
    ),
    topArtists: (topArtists?.payload.artists ?? []).map(
      (artist): MusicTopArtist => ({
        name: artist.artist_name,
        image: null,
        url: artistUrl(artist.artist_mbid, artist.artist_name),
        playCount: artist.listen_count,
      }),
    ),
  };
};

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  // Nitro parses numeric-looking environment values into numbers.
  const username = String(config.listenbrainzUsername ?? "").trim();

  setResponseHeader(event, "Cache-Control", "private, no-store");

  if (!username) {
    throw createError({
      statusCode: 503,
      statusMessage: "ListenBrainz username is not configured",
    });
  }

  return getListenBrainzData(username);
});
