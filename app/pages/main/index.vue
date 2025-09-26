<script setup>
import { ref, computed, watch } from "vue";
import { storeToRefs } from "pinia";
import { useNewsStore } from "~/store/news";
import getLentaNews from "./api/get-lentaRu";
import getAnotherNews from "./api/another-news";

const route = useRoute();
const router = useRouter();

const activeTab = ref("tab1");
const gridView = ref("grid1");
const perPage = 4;

const currentPage = ref(
  typeof route.query.page === "string" ? parseInt(route.query.page) : 1
);
const searchQuery = ref(
  typeof route.query.search === "string" ? route.query.search : ""
);
useHead({
  title: "Главная страница",
});

const newsStore = useNewsStore();
const { lenta, another, all } = storeToRefs(newsStore);

const { data, pending, error } = await useAsyncData("news", async () => {
  const [lentaData, anotherData] = await Promise.all([
    getLentaNews(),
    getAnotherNews(),
  ]);
  return { lenta: lentaData || [], another: anotherData || [] };
});

watch(
  data,
  (newData) => {
    if (newData) {
      newsStore.$patch(newData);
    }
  },
  { immediate: true }
);

const filteredNews = computed(() => {
  let news = all.value || [];

  const query = searchQuery.value.toLowerCase().trim();
  if (query) {
    news = news.filter((item) => {
      const title = item.title?.toLowerCase() || "";
      const description = item.description?.toLowerCase() || "";
      return title.includes(query) || description.includes(query);
    });
  }

  if (activeTab.value === "tab2") return lenta.value;
  if (activeTab.value === "tab3") return another.value;

  return news;
});

const totalPages = computed(() =>
  Math.ceil(filteredNews.value.length / perPage)
);

const paginatedNews = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  const end = start + perPage;
  return filteredNews.value.slice(start, end);
});

const changePage = (pageArg) => {
  if (typeof pageArg !== "number" || pageArg < 1 || pageArg > totalPages.value)
    return;

  currentPage.value = pageArg;

  router.push({ query: { ...route.query, page: pageArg } });
};

watch(searchQuery, (val) => {
  router.push({
    query: {
      ...route.query,
      search: val || undefined,
      page: 1,
    },
  });
});

watch(
  () => route.query.search,
  (val) => {
    if (typeof val === "string" && val !== searchQuery.value) {
      searchQuery.value = val;
    }
    if (!val && searchQuery.value) {
      searchQuery.value = "";
    }
  }
);

const pagesToShow = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  const delta = 2;

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const range = [];
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  range.push(1);
  if (left > 2) range.push("...");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < total - 1) range.push("...");
  range.push(total);

  return range;
});

function refreshData() {
  activeTab.value = "tab1";
  searchQuery.value = "";
  gridView.value = "grid1";
  currentPage.value = 1;
  router.push({ query: { page: 1 } });
}
</script>

<template>
  <div class="container">
    <div class="content">
      <div class="header">
        <h1 class="title">Список новостей</h1>
        <div class="refresh-icon" @click="refreshData"><span>⟳</span></div>
      </div>
      <div class="search-container">
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Поиск..."
        />
        <svg
          class="search-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
          />
        </svg>
      </div>
    </div>

    <div class="content-filter">
      <div class="text-filter">
        <span
          :class="activeTab === 'tab1' ? 'active' : ''"
          @click="activeTab = 'tab1'"
        >
          Все
        </span>
        <span
          :class="activeTab === 'tab2' ? 'active' : ''"
          @click="activeTab = 'tab2'"
        >
          Lenta.ru
        </span>
        <span
          :class="activeTab === 'tab3' ? 'active' : ''"
          @click="activeTab = 'tab3'"
        >
          Another.com
        </span>
      </div>
      <div class="icons-row">
        <svg
          :class="{ active: gridView === 'grid1' }"
          @click="gridView = 'grid1'"
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
        >
          <g fill="none" fill-rule="evenodd">
            <path
              d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"
            />
            <path
              fill="currentColor"
              d="M5 3a2 2 0 0 0-2 2v6h18V5a2 2 0 0 0-2-2zm16 10H3v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"
            />
          </g>
        </svg>
        <svg
          :class="{ active: gridView === 'grid2' }"
          @click="gridView = 'grid2'"
          xmlns="http://www.w3.org/2000/svg"
          width="20.5"
          height="20.5"
          viewBox="0 0 24 24"
        >
          <path
            fill="currentColor"
            d="M4 20v-5h7v5zm9 0v-9h7v9zm-9-7V4h7v9zm9-4V4h7v5z"
          />
        </svg>
      </div>
    </div>

    <div v-if="pending">Загрузка...</div>
    <div v-else-if="error">Ошибка: {{ error.message }}</div>
    <div v-else>
      <div>
        <div v-if="gridView === 'grid1'" class="grid grid-2col">
          <div v-for="news in paginatedNews" :key="news.guid" class="card">
            <div class="card-body">
              <h2 class="card-title">
                <a :href="news.link" target="_blank">{{ news.title }}</a>
              </h2>
              <p class="card-description">
                {{
                  news.description ||
                  "Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae error, quae distinctio ducimus sunt corporis quas labore omnis aut odio deleniti. Rerum architecto veritatis quos quasi, temporibus mollitia facere sed."
                }}
              </p>
              <p class="card-link">
                <a :href="news.link" target="_blank">Подробнее</a>
              </p>
              <div class="card-footer">
                <span v-if="news.pubDate">{{
                  new Date(news.pubDate).toLocaleDateString()
                }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="grid grid-list">
          <div v-for="news in paginatedNews" :key="news.guid" class="card-list">
            <div>
              <img
                :src="
                  news.enclosure?.['@_url'] ||
                  'https://avatars.mds.yandex.net/i?id=924056f2f9350026628c9d6b0e4c99a126f2e222-10311215-images-thumbs&n=13'
                "
                :alt="news.title"
                class="card-img"
              />
            </div>
            <div class="card-list-content">
              <h2 class="card-title">
                <a :href="news.link" target="_blank">{{ news.title }}</a>
              </h2>
              <p class="card-description">
                {{
                  news.description ||
                  "Lorem ipsum dolor sit amet consectetur adipisicing elit. Beatae error, quae distinctio ducimus sunt corporis quas labore omnis."
                }}
              </p>
              <div class="card-footer">
                <span v-if="news.pubDate">{{
                  new Date(news.pubDate).toLocaleDateString()
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="pagination">
          <span
            v-for="page in pagesToShow"
            :key="page"
            :class="[
              'page',
              { 'active-page': currentPage === page, dots: page === '...' },
            ]"
            @click="typeof page === 'number' && changePage(page)"
          >
            {{ page }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2px solid #eee;
  padding-bottom: 20px;
}

.header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.refresh-icon {
  cursor: pointer;
  transition: transform 0.3s ease;
  width: 30px;
  height: 30px;

  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  border-radius: 50px;
  color: rgba(0, 41, 255, 1);
}
.refresh-icon > span {
  margin-left: 6px;
  margin-top: 5px;
  font-weight: 700;
  font-size: 18px;
  display: inline-block;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.search-container {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  padding: 7px 30px 7px 7px;
  border-radius: 5px;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-icon {
  position: absolute;
  right: 8px;
  color: #666;
  width: 16px;
  height: 16px;
}
.search-input:focus {
  outline: none;
}

.content-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20px 0;
}

.icons-row {
  cursor: pointer;
  color: gray;
  display: flex;
  align-items: center;
  gap: 5px;
}

.icons-row svg {
  border-radius: 5px;
  transition: all 0.3s ease;
}

.icons-row svg:hover {
  background-color: #f0f0f0;
}

.icons-row svg.active {
  color: blue;
}

.text-filter span {
  margin-right: 15px;
  cursor: pointer;
  font-weight: 700;
  color: blue;
}

.text-filter .active {
  color: black;
}

.grid-2col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.card {
  border: 1px solid #eee;
  border-radius: 10px;
  overflow: hidden;
  background: white;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 4px rgba(0.1, 0.1, 0.1, 0.1);
}

.card-img {
  width: 100%;
  height: 160px;
  object-fit: cover;
}

.card-body {
  padding: 30px 20px 10px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card-title a {
  font-weight: bold;
  color: blue;
  text-decoration: none;
  cursor: pointer;
}

.card-description {
  font-size: 14px;
  color: #555;
  flex-grow: 1;
  margin: 15px 0 15px 0;
}

.card-link a {
  color: blue;
  text-decoration: none;
  font-size: 14px;
}

.card-footer {
  font-size: 12px;
  color: gray;
  margin-top: auto;
}

.grid-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.card-list {
  border: 1px solid #eee;
  border-radius: 10px;
  background: white;
  box-shadow: 0 2px 4px rgba(0.1, 0.1, 0.1, 0.1);
  display: flex;
}

.card-list img {
  width: 170px;
  height: 170px;
  object-fit: cover;
}

.card-list-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
}

.card-list .card-title {
  margin: 0;
  font-size: 18px;
}

.card-list .card-description {
  margin: 10px 0;
  color: #555;
  line-height: 1.5;
}

.card-list .card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: gray;
  margin-top: 10px;
}

.card-list .card-link {
  color: blue;
  text-decoration: none;
  font-size: 14px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin: 20px 0;
  gap: 8px;
}

.page {
  cursor: pointer;
  padding: 6px 12px;
  min-width: 32px;
  text-align: center;
}

.active-page {
  color: blue;
}

.dots {
  pointer-events: none;
  color: gray;
}

@media (max-width: 768px) {
  .grid-2col {
    grid-template-columns: 1fr;
  }

  .content {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .content-filter {
    flex-direction: column;
    gap: 15px;
  }

  .text-filter {
    display: flex;
    justify-content: center;
    gap: 15px;
  }

  .icons-row {
    justify-content: center;
  }

  .card-list {
    flex-direction: column;
  }

  .card-list img {
    width: 100%;
    height: 200px;
    border-radius: 10px 10px 0 0;
  }

  .search-container {
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  .header {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 10px;
  }

  .card-body {
    padding: 15px 10px;
  }

  .title {
    font-size: 20px;
  }

  .text-filter {
    flex-wrap: wrap;
  }

  .text-filter span {
    margin-right: 0;
  }
}
</style>
