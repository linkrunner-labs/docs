<script setup lang="ts">
import { computed } from "vue";
import { useData, useRoute, useRouter } from "vitepress";
import PhIcon from "./PhIcon.vue";
import { LOCALES, splitLocale } from "../../i18n/locales";
import { useT } from "../../i18n/ui";
import { englishPath } from "../page-path";

// The same page in another language, in the top bar and at the bottom of the phone drawer. Anchors
// are the same in every language, so the reader stays on the section.
const { page } = useData();
const route = useRoute();
const router = useRouter();
const t = useT();
const current = computed(() => splitLocale(route.path)?.locale.code ?? "en");
const options = computed(() => [
  { code: "en", name: "English" },
  ...LOCALES.filter((locale) => locale.listed || locale.code === current.value),
]);

function choose(event: Event) {
  const code = (event.target as HTMLSelectElement).value;
  const path = englishPath(page.value.relativePath);
  router.go((code === "en" ? path : `/${code}${path}`) + location.hash);
}
</script>

<template>
  <label v-if="options.length > 1" class="lr-language">
    <PhIcon name="globe" />
    <span class="lr-sr-only">{{ t("Language") }}</span>
    <select :value="current" @change="choose">
      <option v-for="{ code, name } in options" :key="code" :value="code" :lang="code">{{ name }}</option>
    </select>
    <PhIcon name="caret-down" class="lr-language__caret" />
  </label>
</template>
