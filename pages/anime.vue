<script setup lang="ts">
import {
  type AnimeListEntry,
  type AnimeListStatus,
  animeListStatuses,
} from "~/types/anime";

const { t } = useI18n();

const { data: animeListResponse, error } = await useAnimeList();

const animeList = computed(() => animeListResponse.value.entries);
const profileUrl = computed(() => animeListResponse.value.profileUrl);

const animeGroups = computed(() => {
  const grouped = new Map<AnimeListStatus, AnimeListEntry[]>();

  for (const anime of animeList.value) {
    const group = grouped.get(anime.status) || [];
    group.push(anime);
    grouped.set(anime.status, group);
  }

  return animeListStatuses
    .filter((key) => grouped.has(key))
    .map((key) => ({
      key,
      label: t(`anime.statuses.${key}`),
      entries: grouped.get(key) || [],
    }));
});

const episodeProgress = (anime: AnimeListEntry) =>
  anime.totalEpisodes
    ? `${anime.watchedEpisodes}/${anime.totalEpisodes}`
    : String(anime.watchedEpisodes);

useHead({
  title: () => t("anime.seoTitle"),
});

useSeoMeta({
  description: () => t("anime.description"),
  ogTitle: () => t("anime.seoTitle"),
  ogDescription: () => t("anime.description"),
});
</script>

<template>
  <main>
    <h1>{{ t("anime.titleLead") }} {{ t("anime.titleTrail") }}</h1>
    <p v-if="profileUrl">
      <a :href="profileUrl">{{ t("anime.source") }}</a>
    </p>

    <p v-if="animeGroups.length === 0">
      {{ t(error ? "anime.errorCopy" : "anime.emptyCopy") }}
    </p>

    <section v-for="group in animeGroups" :key="group.key">
      <h2>{{ group.label }} ({{ group.entries.length }})</h2>
      <ul>
        <li v-for="anime in group.entries" :key="anime.id">
          <a :href="anime.url">{{ anime.title }}</a>,
          {{ t("anime.episodes") }} {{ episodeProgress(anime)
          }}<template v-if="anime.score">, {{ anime.score }}/10</template>
        </li>
      </ul>
    </section>
  </main>
</template>
