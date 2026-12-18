<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="admin-page">
    <div class="admin-shell">
      <header class="admin-topbar">
        <div class="admin-topbar__brand">
          <RouterLink class="admin-logo" to="/" aria-label="Вкусность Маркет — на главную">
            Вкусность маркет
          </RouterLink>
          <span class="admin-topbar__badge">Панель администратора</span>
        </div>
        <RouterLink class="admin-topbar__home" to="/">На сайт</RouterLink>
      </header>

      <div class="admin-layout">
        <aside class="admin-sidebar" aria-label="Навигация администратора">
          <nav class="admin-nav">
            <RouterLink class="admin-nav__link" :to="{ name: 'admin-dashboard' }">
              <span class="admin-nav__icon" aria-hidden="true">◈</span>
              <span>Обзор</span>
            </RouterLink>
            <RouterLink class="admin-nav__link" :to="{ name: 'admin-orders' }">
              <span class="admin-nav__icon" aria-hidden="true">≡</span>
              <span>Заказы</span>
            </RouterLink>
            <RouterLink class="admin-nav__link" :to="{ name: 'admin-products' }">
              <span class="admin-nav__icon" aria-hidden="true">▦</span>
              <span>Товары</span>
            </RouterLink>
          </nav>
        </aside>

        <main class="admin-content">
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 12px 24px 48px;
  background: var(--color-background);
}

.admin-shell {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
}

.admin-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
  padding: 0 24px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.admin-topbar__brand {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.admin-logo {
  color: var(--color-brand);
  font-size: clamp(22px, 2vw, 30px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.06em;
  text-decoration: none;
  white-space: nowrap;
  border-radius: 10px;
}

.admin-logo:focus-visible,
.admin-topbar__home:focus-visible,
.admin-nav__link:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 3px;
}

.admin-topbar__badge {
  padding: 7px 12px;
  color: #5d6068;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  background: var(--color-control);
  border-radius: 99px;
}

.admin-topbar__home {
  flex: none;
  padding: 9px 14px;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  background: rgba(255, 59, 92, 0.08);
  border-radius: 99px;
  transition: background-color 0.18s ease;
}

.admin-topbar__home:hover {
  background: rgba(255, 59, 92, 0.15);
}

.admin-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.admin-sidebar {
  position: sticky;
  top: 16px;
  padding: 12px;
  background: var(--color-surface);
  border-radius: 24px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.admin-nav__link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 14px;
  color: #5d6068;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  border-radius: 14px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.admin-nav__link:hover {
  color: var(--color-text);
  background: var(--color-control);
}

.admin-nav__link.router-link-exact-active {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
}

.admin-nav__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  font-size: 15px;
  line-height: 1;
}

.admin-content {
  min-width: 0;
}

@media (max-width: 900px) {
  .admin-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .admin-sidebar {
    position: static;
    padding: 8px;
  }

  .admin-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .admin-nav__link {
    flex: 1;
    justify-content: center;
    min-width: 120px;
  }
}

@media (max-width: 600px) {
  .admin-page {
    padding: 8px 12px 28px;
  }

  .admin-topbar {
    flex-wrap: wrap;
    min-height: 60px;
    padding: 12px 14px;
    border-radius: 22px;
  }

  .admin-topbar__badge {
    padding: 6px 10px;
    font-size: 11px;
  }

  .admin-sidebar {
    border-radius: 20px;
  }

  .admin-nav__link {
    min-width: 0;
    padding: 0 10px;
    font-size: 13px;
  }
}
</style>
