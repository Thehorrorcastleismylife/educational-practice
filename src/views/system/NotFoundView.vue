<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="system-page">
    <section class="system-card" aria-labelledby="not-found-title">
      <span class="system-card__code" aria-hidden="true">404</span>
      <h1 id="not-found-title" class="system-card__title">Страница не найдена</h1>
      <p class="system-card__text">
        Возможно, адрес набран с ошибкой или страница была перемещена. Проверьте ссылку
        или вернитесь к каталогу.
      </p>
      <div class="system-card__actions">
        <RouterLink class="primary-button system-card__button" to="/">
          На главную
        </RouterLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
.system-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 32px 20px;
  background:
    radial-gradient(circle at 12% 10%, rgba(255, 59, 92, 0.08), transparent 28rem),
    radial-gradient(circle at 88% 92%, rgba(255, 59, 92, 0.06), transparent 26rem),
    var(--color-background);
}

.system-card {
  width: min(100%, 560px);
  padding: 44px 36px;
  text-align: center;
  background: var(--color-surface);
  border-radius: 30px;
  box-shadow: 0 8px 32px rgba(31, 32, 36, 0.08);
}

.system-card__code {
  display: block;
  color: var(--color-brand);
  font-size: clamp(64px, 14vw, 104px);
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.08em;
}

.system-card__title {
  margin: 18px 0 0;
  color: var(--color-text);
  font-size: clamp(24px, 4vw, 32px);
  font-weight: 900;
  letter-spacing: -0.04em;
}

.system-card__text {
  max-width: 400px;
  margin: 12px auto 0;
  color: var(--color-muted);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
}

.system-card__actions {
  display: flex;
  justify-content: center;
  margin-top: 26px;
}

.system-card__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 0 24px;
  text-decoration: none;
  border-radius: 16px;
}

@media (max-width: 520px) {
  .system-card {
    padding: 34px 22px;
    border-radius: 24px;
  }

  .system-card__button {
    width: 100%;
  }
}
</style>
