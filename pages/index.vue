<script setup lang="ts">
const { t } = useI18n();

const { data: profile } = await useProfile();
const { data: now } = await useNow();
const { data: journey } = await useJourney();
const { data: skills } = await useSkills();
const { data: education } = await useEducation();

const pastJourney = computed(() =>
  journey.value.filter(
    (stop) =>
      stop.company !== now.value?.company || stop.role !== now.value?.role,
  ),
);
</script>

<template>
  <main>
    <template v-if="profile">
      <h1>{{ profile.nameLead }} {{ profile.nameTrail }}</h1>
      <p>{{ profile.role }}, {{ profile.location }}</p>
      <ContentRenderer :value="profile" />
      <ul>
        <li><a :href="`mailto:${profile.email}`">{{ profile.email }}</a></li>
        <li><a :href="profile.github">GitHub</a></li>
        <li><a :href="profile.linkedin">LinkedIn</a></li>
        <li>
          <a href="/fikry-fahrezy-ramadhan-resume.pdf">
            {{ t("hero.downloadResume") }}
          </a>
        </li>
      </ul>
    </template>

    <section v-if="now" id="now">
      <h2>{{ t("sections.now.label") }}</h2>
      <h3>{{ now.company }}</h3>
      <p>
        {{ now.role }}<br />
        {{ now.period }}, {{ now.location }}
      </p>
      <ContentRenderer :value="now" />
      <p>{{ now.tags?.join(", ") }}</p>
    </section>

    <section id="journey">
      <h2>{{ t("sections.journey.label") }}</h2>
      <template v-for="stop in pastJourney" :key="stop.id">
        <h3>{{ stop.company }}</h3>
        <p>
          {{ stop.role }}<br />
          {{ stop.period }}, {{ stop.location }}
          <template v-if="stop.clients?.length">
            <br />{{ stop.clients.join(", ") }}
          </template>
        </p>
        <p>{{ stop.tags?.join(", ") }}</p>
      </template>
    </section>

    <section id="skills">
      <h2>{{ t("sections.skills.label") }}</h2>
      <p v-for="group in skills" :key="group.id">
        <strong>{{ group.group }}:</strong> {{ group.items.join(", ") }}
      </p>
    </section>

    <section id="education">
      <h2>{{ t("sections.education.label") }}</h2>
      <p v-for="entry in education" :key="entry.id">
        <strong>{{ entry.degree }}</strong><br />
        {{ entry.school }}, {{ entry.period }}
      </p>
    </section>
  </main>
</template>
