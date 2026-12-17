<script setup>
import { computed } from 'vue'

const props = defineProps({
  categories: {
    type: Array,
    default: () => [],
  },
  activeCategoryId: {
    type: String,
    default: null,
  },
  activeSubcategoryId: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['select-category', 'select-subcategory', 'reset'])

const activeCategory = computed(
  () => props.categories.find((category) => category.id === props.activeCategoryId) ?? null,
)

function selectCategory(category) {
  emit('select-category', category)
}
</script>

<template>
  <nav class="category-nav" aria-label="Категории товаров">
    <div class="category-nav__head">
      <span class="category-nav__title">Категории</span>
      <button
        v-if="activeCategoryId"
        type="button"
        class="category-nav__reset"
        @click="emit('reset')"
      >
        Все категории
      </button>
    </div>

    <ul class="category-nav__list">
      <li
        v-for="category in categories"
        :key="category.id"
        class="category-item"
        :class="{ 'category-item--active': activeCategoryId === category.id }"
      >
        <button
          type="button"
          class="category-item__button"
          :aria-expanded="activeCategoryId === category.id"
          @click="selectCategory(category)"
        >
          <img :src="category.image" :alt="category.name" class="category-item__image" />
          <span class="category-item__name">{{ category.name }}</span>
          <svg
            class="category-item__chevron"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m5 3 4 4-4 4"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        <ul v-if="activeCategoryId === category.id" class="category-item__sublist">
          <li v-for="subcategory in category.subcategories" :key="subcategory.id">
            <button
              type="button"
              class="category-item__sub"
              :class="{ 'category-item__sub--active': activeSubcategoryId === subcategory.id }"
              @click="emit('select-subcategory', subcategory.id)"
            >
              {{ subcategory.name }}
            </button>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.category-nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 12px 14px;
  background: var(--color-surface);
  border-radius: 24px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.04);
}

.category-nav__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 8px;
}

.category-nav__title {
  color: var(--color-text);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.category-nav__reset {
  padding: 5px 10px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.09);
  border: 0;
  border-radius: 10px;
  transition: background-color 0.18s ease;
}

.category-nav__reset:hover {
  background: rgba(255, 59, 92, 0.16);
}

.category-nav__reset:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.category-nav__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.category-item {
  display: flex;
  flex-direction: column;
}

.category-item__button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 6px 10px 6px 8px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 14px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.category-item__button:hover {
  background: var(--color-control);
}

.category-item__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 1px;
}

.category-item__image {
  flex: none;
  width: 36px;
  height: 36px;
  object-fit: cover;
  pointer-events: none;
  user-select: none;
  border-radius: 11px;
}

.category-item__name {
  flex: 1;
  min-width: 0;
}

.category-item__chevron {
  flex: none;
  color: var(--color-muted);
  transition:
    color 0.18s ease,
    transform 0.2s ease;
}

.category-item--active > .category-item__button {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.08);
}

.category-item--active > .category-item__button .category-item__chevron {
  color: var(--color-brand);
  transform: rotate(90deg);
}

.category-item__sublist {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 6px 18px;
  margin: 0 0 0 26px;
  list-style: none;
  border-left: 2px solid rgba(255, 59, 92, 0.18);
}

.category-item__sub {
  width: 100%;
  padding: 9px 10px;
  color: #686b73;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 10px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.category-item__sub:hover {
  color: var(--color-text);
  background: var(--color-control);
}

.category-item__sub:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.category-item__sub--active {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.08);
}

.category-item__sub--active:hover {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.12);
}

@media (max-width: 1023px) {
  .category-nav {
    padding: 12px;
    border-radius: 20px;
  }

  .category-nav__head {
    padding: 0 4px;
  }

  .category-nav__list {
    flex-direction: row;
    align-items: flex-start;
    gap: 6px;
    padding-bottom: 2px;
    overflow-x: auto;
    scrollbar-width: thin;
  }

  .category-item {
    flex: 0 0 auto;
  }

  .category-item__button {
    width: auto;
    min-height: 44px;
    padding: 5px 12px 5px 6px;
    white-space: nowrap;
    background: var(--color-control);
  }

  .category-item__button:hover {
    background: var(--color-control-hover);
  }

  .category-item__image {
    width: 32px;
    height: 32px;
    border-radius: 10px;
  }

  .category-item--active > .category-item__button {
    background: rgba(255, 59, 92, 0.1);
  }

  .category-item__sublist {
    min-width: 210px;
    margin: 8px 0 0;
    padding: 4px 0 4px 8px;
  }
}
</style>
