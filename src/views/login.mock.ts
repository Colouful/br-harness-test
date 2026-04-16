/** 演示用 mock 登录，不发起真实网络请求 */
const DELAY_MS = 650

export type MockLoginResult = { ok: true; message: string } | { ok: false; message: string }

/** 文档化演示凭据，便于冒烟 */
export const DEMO_CREDENTIALS = {
  username: 'demo',
  password: 'demo123',
} as const

export async function mockLogin(username: string, password: string): Promise<MockLoginResult> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, DELAY_MS)
  })

  const u = username.trim()
  const p = password.trim()

  if (u === DEMO_CREDENTIALS.username && p === DEMO_CREDENTIALS.password) {
    return { ok: true, message: '登录成功（演示环境）' }
  }

  return {
    ok: false,
    message: `账号或密码不正确。演示账号：${DEMO_CREDENTIALS.username} / ${DEMO_CREDENTIALS.password}`,
  }
}
