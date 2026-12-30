<script setup lang="ts">
import { Locale } from "~/types/locale";

const { locale, t } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();

const alternateLocale = computed(() =>
  locale.value === Locale.English ? Locale.Indonesian : Locale.English,
);
const navLinks = computed(() => [
  { to: localePath("/"), label: t("sections.me.label") },
  { to: localePath("/projects"), label: t("sections.projects.label") },
  { to: localePath("/anime"), label: t("sections.anime.label") },
  { to: localePath("/music"), label: t("sections.music.label") },
  { to: localePath("/shoutouts"), label: t("sections.shoutouts.label") },
]);

const { data: profile } = await useProfile();

function oneLine(value: string | undefined) {
  return value?.replace(/\s+/g, " ").trim();
}

useHead({
  htmlAttrs: { lang: () => locale.value },
  title: () => oneLine(profile.value?.seoTitle),
  link: [
    { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
    { rel: "icon", type: "image/svg+xml", href: "/favicon.svg", sizes: "any" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  ],
  script: [
    {
      key: "umami-analytics",
      tagPosition: "head",
      src: "https://analytics.fahrezy.work/script.js",
      defer: true,
      "data-website-id": "3d1dde60-64ac-4f5d-a4d2-50065883aa33",
    },
  ],
});

useSeoMeta({
  description: () => oneLine(profile.value?.seoDescription),
  ogTitle: () => oneLine(profile.value?.seoTitle),
  ogDescription: () => oneLine(profile.value?.ogDescription),
});
</script>

<template>
  <div>
    <header>
      <nav :aria-label="t('navigation.sections')">
        <NuxtLink v-for="link in navLinks" :key="link.to" :to="link.to">
          {{ link.label }}
        </NuxtLink>
        <a
          :href="switchLocalePath(alternateLocale)"
          :hreflang="alternateLocale"
          :aria-label="
            t('navigation.changeLanguage', {
              language: t(`language.${alternateLocale}`),
            })
          "
        >
          {{ t(`language.${alternateLocale}`) }}
        </a>
      </nav>
    </header>

    <NuxtPage />
  </div>
</template>
