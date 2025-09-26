
import { defineStore } from "pinia";
import { ref, computed } from "vue";

export interface NewsItem {
    title?: string;
    link?: string;
    description?: string;
    pubDate?: string;
    guid?: string;
}

export const useNewsStore = defineStore('news', () => {
    const lenta = ref<NewsItem[]>([]);
    const another = ref<NewsItem[]>([]);
    const all = computed(() => {
        const newsArray = [];
        if (Array.isArray(lenta.value)) {
            newsArray.push(...lenta.value);
        }
        if (Array.isArray(another.value)) {
            newsArray.push(...another.value);
        }
        return newsArray;
    });

    return { lenta, another, all };
})