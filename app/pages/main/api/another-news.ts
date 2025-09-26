import type { NewsItem } from '~/store/news';

export default async function getAnotherNews() {
    const response = await $fetch<{ articles: any[] }>('https://newsapi.org/v2/top-headlines?country=us&apiKey=bda19430e3a348e5a380a58467b34d39');
    return response.articles.map((article): NewsItem => ({
        title: article.title,
        link: article.url,
        description: article.description,
        pubDate: article.publishedAt,
        guid: article.url,
    }));
}