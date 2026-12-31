import { Locale } from "~/types/locale";

// One wrapper per content collection. Each owns a stable useAsyncData key, so
// the duplicated section components in the infinite-scroll track (rendered
// twice — once real, once inert) share a single query instead of doubling it.

export function useProfile() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `resume-profile:${locale.value}`,
    async () => {
      const localized = await queryCollection("profile")
        .where("locale", "=", locale.value)
        .first();
      return (
        localized ??
        queryCollection("profile").where("locale", "=", Locale.English).first()
      );
    },
  );
}

export function useNow() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `resume-now:${locale.value}`,
    async () => {
      const localized = await queryCollection("now")
        .where("locale", "=", locale.value)
        .first();
      const entry =
        localized ??
        (await queryCollection("now")
          .where("locale", "=", Locale.English)
          .first());
      if (!entry) return entry;

      // `{current}` in the period always means the current month and year.
      const current = new Intl.DateTimeFormat(entry.locale, {
        month: "short",
        year: "numeric",
      }).format(new Date());
      return {
        ...entry,
        period: entry.period.replaceAll("{current}", current),
      };
    },
  );
}

export function useJourney() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `resume-journey:${locale.value}`,
    async () => {
      const localized = await queryCollection("journey")
        .where("locale", "=", locale.value)
        .order("order", "DESC")
        .all();
      if (locale.value === Locale.English) return localized;

      const localizedOrders = new Set(localized.map((entry) => entry.order));
      const english = await queryCollection("journey")
        .where("locale", "=", Locale.English)
        .order("order", "DESC")
        .all();
      return [
        ...localized,
        ...english.filter((entry) => !localizedOrders.has(entry.order)),
      ].sort((a, b) => b.order - a.order);
    },
    { default: () => [] },
  );
}

export function useSkills() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `resume-skills:${locale.value}`,
    async () => {
      const localized = await queryCollection("skills")
        .where("locale", "=", locale.value)
        .order("order", "ASC")
        .all();
      if (locale.value === Locale.English) return localized;

      const localizedOrders = new Set(localized.map((entry) => entry.order));
      const english = await queryCollection("skills")
        .where("locale", "=", Locale.English)
        .order("order", "ASC")
        .all();
      return [
        ...localized,
        ...english.filter((entry) => !localizedOrders.has(entry.order)),
      ].sort((a, b) => a.order - b.order);
    },
    { default: () => [] },
  );
}

export function useEducation() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `resume-education:${locale.value}`,
    async () => {
      const localized = await queryCollection("education")
        .where("locale", "=", locale.value)
        .order("order", "DESC")
        .all();
      if (locale.value === Locale.English) return localized;

      const localizedOrders = new Set(localized.map((entry) => entry.order));
      const english = await queryCollection("education")
        .where("locale", "=", Locale.English)
        .order("order", "DESC")
        .all();
      return [
        ...localized,
        ...english.filter((entry) => !localizedOrders.has(entry.order)),
      ].sort((a, b) => b.order - a.order);
    },
    { default: () => [] },
  );
}

export function useFeaturedProducts() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `featured-products:${locale.value}`,
    async () => {
      const localized = await queryCollection("products")
        .where("locale", "=", locale.value)
        .order("order", "ASC")
        .all();
      if (locale.value === Locale.English) return localized;

      const localizedSlugs = new Set(localized.map((entry) => entry.slug));
      const english = await queryCollection("products")
        .where("locale", "=", Locale.English)
        .order("order", "ASC")
        .all();
      return [
        ...localized,
        ...english.filter((entry) => !localizedSlugs.has(entry.slug)),
      ].sort((a, b) => a.order - b.order);
    },
    { default: () => [] },
  );
}

export function useShoutouts() {
  const { locale } = useI18n();
  return useAsyncData(
    () => `shoutouts:${locale.value}`,
    async () => {
      const localized = await queryCollection("shoutouts")
        .where("locale", "=", locale.value)
        .order("order", "ASC")
        .all();
      if (locale.value === Locale.English) return localized;

      const localizedSlugs = new Set(localized.map((entry) => entry.slug));
      const english = await queryCollection("shoutouts")
        .where("locale", "=", Locale.English)
        .order("order", "ASC")
        .all();
      return [
        ...localized,
        ...english.filter((entry) => !localizedSlugs.has(entry.slug)),
      ].sort((a, b) => a.order - b.order);
    },
    { default: () => [] },
  );
}
