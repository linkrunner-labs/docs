<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import PhIcon from "./PhIcon.vue";
import data from "../../relay-before-you-start.json";
import { englishPath } from "../page-path";
import { useT } from "../../i18n/ui";

const t = useT();

type Entry = { for: string; needs: string[]; time: string };

// Added under the intro of pages listed in relay-before-you-start.json (see
// relay-markdown.ts): who the page is for, what to have ready, how long it takes.
const { page } = useData();
const entry = computed(() => (data as Record<string, Entry>)[englishPath(page.value.relativePath)]);
</script>

<template>
  <aside v-if="entry" class="lr-before" :aria-label="t('Before you start')">
    <p class="lr-before__title">{{ t("Before you start") }}</p>
    <dl class="lr-before__facts">
      <div>
        <dt><PhIcon name="users-three" /> {{ t("For") }}</dt>
        <dd>{{ t(entry.for) }}</dd>
      </div>
      <div>
        <dt><PhIcon name="clock" /> {{ t("Time") }}</dt>
        <dd>{{ t(entry.time) }}</dd>
      </div>
    </dl>
    <p class="lr-before__label">{{ t("You need") }}</p>
    <ul class="lr-before__needs">
      <li v-for="n in entry.needs" :key="n">{{ t(n) }}</li>
    </ul>
  </aside>
</template>
