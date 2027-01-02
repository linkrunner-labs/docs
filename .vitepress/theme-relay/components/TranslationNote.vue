<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import type { Coverage } from "../../i18n/pages";
import { useT } from "../../i18n/ui";
import { englishPath } from "../page-path";

// On every page in another language, under its introduction (i18n/pages.ts).
defineProps<{ state: Coverage }>();
const { page } = useData();
const t = useT();
const english = computed(() => englishPath(page.value.relativePath));
</script>

<template>
  <p class="lr-translation-note">
    <template v-if="state === 'none'">{{ t("This page is not translated yet, so you are reading the English version.") }}</template>
    <template v-else>
      {{ t("This page was translated automatically. The English version is binding:") }}
      <a :href="english" hreflang="en">{{ t("read it in English") }}</a>.
      <template v-if="state === 'partial'">
        {{ t("Parts that changed since the translation are shown in English.") }}
      </template>
    </template>
  </p>
</template>
