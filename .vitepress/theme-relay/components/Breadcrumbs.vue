<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { useSidebar } from "vitepress/theme";
import { englishPath, findGroup, pagePath, plainText } from "../page-path";
import { useT } from "../../i18n/ui";

const t = useT();

const { theme, page } = useData();
const { sidebar } = useSidebar();

type NavLink = { text: string; link: string; activeMatch?: string };

const path = computed(() => pagePath(page.value.relativePath));
const tab = computed(() =>
  ((theme.value.nav || []) as NavLink[]).find(
    (it) => it.activeMatch && new RegExp(it.activeMatch).test(englishPath(page.value.relativePath))
  )
);
const group = computed(() => findGroup(sidebar.value, path.value));
</script>

<template>
  <nav v-if="tab" class="lr-breadcrumbs" :aria-label="t('Breadcrumb')">
    <ol>
      <li><a :href="tab.link">{{ tab.text }}</a></li>
      <li v-if="group" aria-current="location">{{ plainText(group.text ?? "") }}</li>
    </ol>
  </nav>
</template>
