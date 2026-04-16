<script setup lang="ts">
import { computed, ref } from 'vue'
import { DEMO_CREDENTIALS, mockLogin } from './login.mock'

const username = ref('')
const password = ref('')
const fieldError = ref<string | null>(null)
const submitError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const loading = ref(false)

const canSubmit = computed(
  () => username.value.trim().length > 0 && password.value.trim().length > 0 && !loading.value,
)

function validate(): boolean {
  fieldError.value = null
  const u = username.value.trim()
  const p = password.value.trim()
  if (!u || !p) {
    fieldError.value = '请输入账号和密码'
    return false
  }
  if (p.length < 4) {
    fieldError.value = '密码至少 4 个字符'
    return false
  }
  return true
}

async function onSubmit() {
  submitError.value = null
  successMessage.value = null
  if (!validate()) return

  loading.value = true
  try {
    const result = await mockLogin(username.value, password.value)
    if (result.ok) {
      successMessage.value = result.message
    } else {
      submitError.value = result.message
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-backdrop" aria-hidden="true" />
    <section class="login-card" aria-labelledby="login-title">
      <header class="login-card__head">
        <p class="login-card__eyebrow">演示环境</p>
        <h1 id="login-title" class="login-card__title">欢迎回来</h1>
        <p class="login-card__sub">
          使用下方演示账号登录，数据均为本地 mock。
        </p>
      </header>

      <form class="login-form" @submit.prevent="onSubmit">
        <div class="login-field">
          <label class="login-label" for="login-user">账号</label>
          <input
            id="login-user"
            v-model="username"
            class="login-input"
            type="text"
            name="username"
            autocomplete="username"
            :disabled="loading"
            placeholder="例如 demo"
          />
        </div>

        <div class="login-field">
          <label class="login-label" for="login-pass">密码</label>
          <input
            id="login-pass"
            v-model="password"
            class="login-input"
            type="password"
            name="password"
            autocomplete="current-password"
            :disabled="loading"
            placeholder="至少 4 位"
          />
        </div>

        <p v-if="fieldError" class="login-msg login-msg--error" role="alert">
          {{ fieldError }}
        </p>
        <p v-else-if="submitError" class="login-msg login-msg--error" role="alert">
          {{ submitError }}
        </p>
        <p v-else-if="successMessage" class="login-msg login-msg--ok" role="status">
          {{ successMessage }}
        </p>

        <button
          class="login-submit"
          type="submit"
          :disabled="!canSubmit"
          :aria-busy="loading"
        >
          {{ loading ? '登录中…' : '登录' }}
        </button>

        <p class="login-hint">
          演示账号：<strong>{{ DEMO_CREDENTIALS.username }}</strong> /
          <strong>{{ DEMO_CREDENTIALS.password }}</strong>
        </p>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: min(720px, calc(100vh - 4rem));
  padding: 1.5rem 0;
}

.login-backdrop {
  position: absolute;
  inset: -2rem -2rem auto;
  height: 280px;
  border-radius: 24px;
  background:
    radial-gradient(1200px 400px at 10% 0%, hsla(160, 80%, 42%, 0.18), transparent 55%),
    radial-gradient(900px 360px at 90% 20%, hsla(210, 70%, 50%, 0.12), transparent 50%);
  pointer-events: none;
}

.login-card {
  position: relative;
  width: min(100%, 400px);
  padding: 2rem 1.75rem 1.75rem;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--color-background-soft);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.08),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;
}

.login-card__head {
  margin-bottom: 1.5rem;
}

.login-card__eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text);
  opacity: 0.65;
  margin-bottom: 0.35rem;
}

.login-card__title {
  font-size: 1.5rem;
  font-weight: 650;
  color: var(--color-heading);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.login-card__sub {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--color-text);
  opacity: 0.78;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.login-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.login-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-heading);
}

.login-input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.login-input:focus-visible {
  border-color: hsla(160, 100%, 32%, 0.85);
  box-shadow: 0 0 0 3px hsla(160, 100%, 37%, 0.2);
}

.login-input:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-msg {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.45;
}

.login-msg--error {
  color: #c0392b;
}

.login-msg--ok {
  color: hsla(160, 90%, 28%, 1);
}

.login-submit {
  margin-top: 0.25rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 10px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  color: var(--vt-c-white);
  background: linear-gradient(135deg, hsl(160 55% 38%), hsl(170 50% 32%));
  box-shadow: 0 10px 22px hsla(160, 60%, 30%, 0.28);
  transition:
    transform 0.15s ease,
    filter 0.15s ease,
    opacity 0.15s ease;
}

.login-submit:hover:not(:disabled) {
  filter: brightness(1.05);
  transform: translateY(-1px);
}

.login-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.login-hint {
  margin: 0;
  font-size: 0.8rem;
  text-align: center;
  color: var(--color-text);
  opacity: 0.72;
}

.login-hint strong {
  font-weight: 650;
  color: var(--color-heading);
}
</style>
