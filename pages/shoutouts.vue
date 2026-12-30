<script setup lang="ts">
const { t } = useI18n();

const { data: shoutouts } = await useShoutouts();

useHead({
  title: () => t("shoutouts.seoTitle"),
});

useSeoMeta({
  description: () => t("shoutouts.description"),
  ogTitle: () => t("shoutouts.seoTitle"),
  ogDescription: () => t("shoutouts.description"),
});
</script>

<template>
  <main>
    <h1>{{ t("shoutouts.title") }}</h1>
    <p v-if="shoutouts.length === 0">{{ t("shoutouts.emptyTitle") }}</p>

    <article v-for="person in shoutouts" :key="person.slug">
      <h2>
        {{ person.name }}
        <template v-if="person.nativeName">({{ person.nativeName }})</template>
      </h2>
      <p>{{ person.role }}</p>
      <ContentRenderer :value="person" />
      <ul v-if="person.url || person.links?.length">
        <li v-if="person.url">
          <a :href="person.url">{{ t("shoutouts.website") }}</a>
        </li>
        <li v-for="link in person.links" :key="link.url">
          <a :href="link.url">{{ link.label }}</a>
        </li>
      </ul>
    </article>
  </main>
</template>
