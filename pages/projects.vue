<script setup lang="ts">
import type { Project } from "~/types/project";

const { t } = useI18n();

const { data: featuredProducts } = await useFeaturedProducts();
const { data: projectListResponse, error } = await useProjects();

const projects = computed(() => projectListResponse.value.entries);
const githubProfileUrl = computed(() => projectListResponse.value.profileUrl);

const formatGroup = (group: string) =>
  group
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const projectGroups = computed(() => {
  const grouped = new Map<string, Project[]>();
  const uncategorizedKey = "uncategorized";

  for (const project of projects.value) {
    const key = project.group || uncategorizedKey;
    const group = grouped.get(key) || [];
    group.push(project);
    grouped.set(key, group);
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => {
      if (a === uncategorizedKey) return 1;
      if (b === uncategorizedKey) return -1;
      return a.localeCompare(b);
    })
    .map(([key, items]) => ({
      key,
      label:
        key === uncategorizedKey
          ? t("projects.uncategorized")
          : formatGroup(key),
      projects: [...items].sort(
        (a, b) =>
          (Date.parse(b.pushedAt || "") || 0) -
          (Date.parse(a.pushedAt || "") || 0),
      ),
    }));
});

useHead({
  title: () => t("projects.seoTitle"),
});

useSeoMeta({
  description: () => t("projects.description"),
  ogTitle: () => t("projects.seoTitle"),
  ogDescription: () => t("projects.description"),
});
</script>

<template>
  <main>
    <h1>{{ t("projects.title") }}</h1>

    <section v-if="featuredProducts.length">
      <h2>{{ t("projects.featuredTitle") }}</h2>
      <article v-for="product in featuredProducts" :key="product.slug">
        <h3>
          <a :href="product.url">{{ product.name }}</a>
        </h3>
        <p>{{ product.category }}, {{ product.status }}</p>
        <NuxtImg
          v-if="product.image"
          :src="product.image"
          :alt="product.imageAlt || ''"
          width="1344"
          height="840"
          format="webp"
          loading="lazy"
        />
        <ContentRenderer :value="product" />
        <p v-if="product.technologies.length">
          {{ product.technologies.join(", ") }}
        </p>
        <p v-if="product.sourceUrl">
          <a :href="product.sourceUrl">{{ t("projects.sourceCode") }}</a>
        </p>
      </article>
    </section>

    <section>
      <h2>{{ t("projects.archiveTitle") }}</h2>
      <p v-if="githubProfileUrl">
        <a :href="githubProfileUrl">{{ t("projects.source") }}</a>
      </p>

      <p v-if="projectGroups.length === 0">
        {{ t(error ? "projects.errorCopy" : "projects.emptyCopy") }}
      </p>

      <template v-for="group in projectGroups" :key="group.key">
        <h3>{{ group.label }}</h3>
        <ul>
          <li v-for="project in group.projects" :key="project.id">
            <a :href="project.url">{{ project.name }}</a>
            <template v-if="project.language"> ({{ project.language }})</template>
            <template v-if="project.homepage">
              {{ " " }}<a :href="project.homepage">{{ t("projects.liveSite") }}</a>
            </template>
            <template v-if="project.description">
              <br />{{ project.description }}
            </template>
          </li>
        </ul>
      </template>
    </section>
  </main>
</template>
