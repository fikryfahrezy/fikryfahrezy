<script setup lang="ts">
const { locale, t } = useI18n();

const { data: musicResponse, error } = await useMusic();

const currentTrack = computed(
  () =>
    musicResponse.value.recentTracks.find((track) => track.nowPlaying) || null,
);
const recentTracks = computed(() =>
  musicResponse.value.recentTracks
    .filter((track) => !track.nowPlaying)
    .slice(0, 8),
);
const hasMusic = computed(
  () =>
    musicResponse.value.recentTracks.length > 0 ||
    musicResponse.value.topTracks.length > 0 ||
    musicResponse.value.topArtists.length > 0,
);

const numberFormatter = computed(() => new Intl.NumberFormat(locale.value));
const dateFormatter = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, {
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      // Rendered on the server, so pin the zone and show which one it is.
      timeZone: "Asia/Jakarta",
      timeZoneName: "short",
    }),
);

const formatNumber = (value: number) => numberFormatter.value.format(value);
const formatDate = (value: string) =>
  dateFormatter.value.format(new Date(value));

const stats = computed(() => [
  {
    label: t("music.totalListens"),
    value: musicResponse.value.stats.listens,
  },
  {
    label: t("music.uniqueArtists"),
    value: musicResponse.value.stats.artists,
  },
  {
    label: t("music.uniqueTracks"),
    value: musicResponse.value.stats.tracks,
  },
]);

useHead({
  title: () => t("music.seoTitle"),
});

useSeoMeta({
  description: () => t("music.description"),
  ogTitle: () => t("music.seoTitle"),
  ogDescription: () => t("music.description"),
});
</script>

<template>
  <main>
    <h1>{{ t("music.titleLead") }} {{ t("music.titleTrail") }}</h1>
    <p v-if="musicResponse.profileUrl">
      <a :href="musicResponse.profileUrl">{{ t("music.source") }}</a>
    </p>

    <p v-if="!hasMusic">
      {{ t(error ? "music.errorCopy" : "music.emptyCopy") }}
    </p>

    <template v-else>
      <p v-if="currentTrack">
        <strong>{{ t("music.nowPlaying") }}:</strong>{{ " " }}
        <a :href="currentTrack.url">{{ currentTrack.name }}</a>,
        {{ currentTrack.artist }}
      </p>

      <ul>
        <li v-for="stat in stats" :key="stat.label">
          {{ stat.label }}: {{ stat.value === null ? "—" : formatNumber(stat.value) }}
        </li>
      </ul>

      <section v-if="recentTracks.length">
        <h2>{{ t("music.recentTracks") }}</h2>
        <ul>
          <li
            v-for="(track, index) in recentTracks"
            :key="`${track.url}-${index}`"
          >
            <a :href="track.url">{{ track.name }}</a>, {{ track.artist }}
            <template v-if="track.playedAt">
              <br /><time :datetime="track.playedAt">{{
                formatDate(track.playedAt)
              }}</time>
            </template>
          </li>
        </ul>
      </section>

      <section v-if="musicResponse.topTracks.length">
        <h2>{{ t("music.topTracks") }}</h2>
        <ol>
          <li
            v-for="track in musicResponse.topTracks"
            :key="`${track.artist}-${track.name}`"
          >
            <a :href="track.url">{{ track.name }}</a>, {{ track.artist }}
            ({{ t("music.playCount", track.playCount) }})
          </li>
        </ol>
      </section>

      <section v-if="musicResponse.topArtists.length">
        <h2>{{ t("music.topArtists") }}</h2>
        <ol>
          <li v-for="artist in musicResponse.topArtists" :key="artist.name">
            <a :href="artist.url">{{ artist.name }}</a>
            ({{ t("music.playCount", artist.playCount) }})
          </li>
        </ol>
      </section>
    </template>
  </main>
</template>
