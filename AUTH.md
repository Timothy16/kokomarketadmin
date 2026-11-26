# Authentication in fundvinemoneymarket

Reference for agents and developers working on auth in this Nuxt 4 app.

## TL;DR

- Auth uses **`@sidebase/nuxt-auth`** with the **`authjs` provider**, which wraps NextAuth v4. It has a single **Credentials** provider.
- The real identity provider is the **external backend API** (`runtimeConfig.apiBaseUrl`, env `API_BASE_URL`). That API issues an `accessToken` and a `refreshToken`.
- These tokens are stored inside the **NextAuth JWT session cookie**. They are never in localStorage.
- **Browser code never calls the backend directly.** Pages call this app's own Nitro routes (`/api/...`). Those routes read the token on the server with `getToken({ event })` and forward the request with `Authorization: Bearer <accessToken>`.
- The access token is refreshed **automatically and lazily** in the NextAuth `jwt` callback. The app assumes the token lives for 5 minutes.
- Get the current user from `useAuth().data.value.investor`, which is a login-time snapshot. For fresh data, use the Pinia store `useUserStore().investor`, which comes from `/api/user/me`.

## Key files

| File | Role |
|---|---|
| `nuxt.config.ts` | Registers `@sidebase/nuxt-auth` with `provider.type: 'authjs'` and `baseURL: AUTH_ORIGIN` (default `http://localhost:3000/api/auth`). `globalAppMiddleware` is **disabled**. Also sets `runtimeConfig.apiBaseUrl`. |
| `server/api/auth/[...].ts` | **The core of auth.** NextAuth handler: Credentials provider, `jwt` and `session` callbacks, and `refreshAccessToken()`. |
| `server/api/auth/login.post.ts` | Thin proxy to backend `/auth/login`. It is **not** used by the login page, which goes through `signIn`. |
| `server/api/auth/register.post.ts` | Proxy to backend `/auth/register`. It sends a magic link email. |
| `server/api/auth/verify-magic-link.get.ts` | Proxy to backend `/auth/verify-magic-link?token=`. It returns tokens and the investor. |
| `server/api/auth/resend-magic-link.post.ts` | Proxy to backend `/auth/resend-magic-link` with `purpose: 'ONBOARDING'`. |
| `server/api/auth/complete-onboarding.post.ts` | Authenticated proxy to backend `/auth/complete-onboarding`. |
| `server/api/user/me.get.ts` | Authenticated proxy to backend `/auth/me`. It returns the current investor. |
| `pages/login.vue` | Email and password login through `signIn('credentials', …)`. |
| `pages/auth/verify.vue` | Magic link landing page. It verifies the token, then calls `signIn('credentials', { magicLinkData })`. |
| `middleware/auth.ts` | Named route middleware. It redirects to `/login` when `status === 'unauthenticated'`. |
| `middleware/stocks-guard.ts` | Named middleware. It loads the user store and redirects to `/trading/create` if `!canTradeStocks`. |
| `stores/user.ts` | Pinia store `useUserStore`, holding `investor`, `fetched`, `canTradeStocks`, `fetchUser()` and `reset()`. |
| `app.vue` | Watches the auth `status`. It calls `userStore.fetchUser()` on `authenticated` and `userStore.reset()` otherwise. It also wires up inactivity logout. |
| `composables/useInactivityLogout.js` | Shows a warning after 3 minutes idle, then calls `signOut({ callbackUrl: '/login' })` 2 minutes later. |
| `components/Dashboard/Sidebar.vue` | Manual logout through `signOut({ callbackUrl: '/login' })`. |

## Sign-in flows

### 1. Email and password (`pages/login.vue`)

```
login.vue
  └─ signIn('credentials', { email, password, redirect: false })
       └─ POST /api/auth/callback/credentials   (NextAuth, server/api/auth/[...].ts)
            └─ authorize(): POST {apiBaseUrl}/auth/login
                 body: { email, password, deviceName: 'Web Browser', deviceType: 'web' }
                 ← { success, accessToken, refreshToken, investor }
            └─ returns user { id, email, accessToken, refreshToken, investor }
       └─ jwt() callback stores the tokens in the JWT cookie
  └─ on result.error → show message ('CredentialsSignin' → "Invalid email or password")
  └─ else navigateTo('/dashboard')
```

When the backend rejects the login, `authorize` throws `new Error(<backend message>)`. The message reaches the client as `result.error`.

### 2. Magic link: registration and onboarding (`pages/auth/verify.vue`)

```
register → POST /api/auth/register { email, isMobile }   → backend emails a link
user clicks link → /auth/verify?token=XYZ
verify.vue onMounted:
  ├─ GET /api/auth/verify-magic-link?token=XYZ  → { accessToken, refreshToken, investor }
  └─ signIn('credentials', {
        magicLinkData: JSON.stringify({ accessToken, refreshToken, investor }),
        redirect: false })
       └─ authorize() sees credentials.magicLinkData and builds the user from it
          without calling the backend login
then → onboarding form → POST /api/auth/complete-onboarding (Bearer token from the session)
```

> ⚠️ Any client can post arbitrary `magicLinkData` to the credentials callback, and `authorize` trusts it without checking it. The forged session only holds whatever tokens the caller supplied, so the backend still rejects invalid tokens. Even so, the session's `investor` data can be spoofed, so don't make authorization decisions from `session.investor`.

## Token storage and session shape

The NextAuth **JWT** is an encrypted cookie signed with `secret` in `[...].ts`. Its contents:

```ts
token = {
  ...defaultNextAuthFields,          // name, email, sub, iat, exp, jti
  accessToken: string,               // backend bearer token
  refreshToken: string,              // backend refresh token
  accessTokenExpires: number,        // ms epoch = issuedAt + 5 min (assumed client-side, not read from the API)
  investor: object,                  // investor object as returned at login
  error?: 'RefreshAccessTokenError'
}
```

The `session` callback copies these fields onto the **client-visible session**:

```ts
session = { user, expires, accessToken, refreshToken, investor, error }
```

So `useAuth().data.value.accessToken` and `.refreshToken` are readable in the browser. **New code should still use the server-side `getToken` pattern below** rather than sending the token from the browser.

## Refresh token logic (`server/api/auth/[...].ts`)

NextAuth runs the `jwt` callback whenever the session is read: on `getSession`/`useAuth` refreshes and on server `getToken` reads.

1. **Initial sign-in** (`user` is present): store the tokens and set `accessTokenExpires = Date.now() + 5 min`.
2. **`Date.now() < accessTokenExpires`**: return the token unchanged.
3. **Expired**: call `refreshAccessToken(token)`:
   - `POST {apiBaseUrl}/auth/refresh` with body `{ refreshToken }`
   - On `success`, replace `accessToken`, **keep the old `refreshToken`** (no rotation), push the expiry 5 minutes ahead and clear `error`.
   - On failure, return the token with `error: 'RefreshAccessTokenError'`. The stale `accessToken` remains.
4. **Concurrency lock**: a module-level `refreshPromise` makes concurrent requests in the same server process share one refresh call. The lock is per process, so it does not coordinate across multiple instances.

Things to know when changing this:
- The 5-minute lifetime is **hard-coded** in two places, `jwt()` and `refreshAccessToken()`. If the backend lifetime changes, update both. Better still, read `expiresIn` from the API response if it provides one.
- If the backend starts rotating refresh tokens, change `refreshToken: token.refreshToken` to `response.refreshToken ?? token.refreshToken`.
- **Nothing on the client currently reacts to `session.error === 'RefreshAccessTokenError'`.** The user stays "authenticated" until API calls start returning 401. A recommended addition is a watcher, for example in `app.vue`, that calls `signOut({ callbackUrl: '/login' })` when `data.value?.error === 'RefreshAccessTokenError'`.
- With a JWT strategy, a refreshed token returned from `jwt()` is only persisted to the cookie when the call came through a session endpoint. A refresh triggered only by a server route's `getToken()` is **not** written back. In practice, `useAuth` polling the session keeps the cookie current.

## Getting the authenticated user

### On the client (pages and components)

```ts
// Auth status and session (from nuxt-auth)
const { status, data: session, signIn, signOut } = useAuth()
// status.value: 'loading' | 'authenticated' | 'unauthenticated'
const firstName = computed(() => session.value?.investor?.firstName)
const email     = computed(() => session.value?.investor?.email)
```

`session.investor` is a **snapshot from login time** and does not update after profile or KYC changes. For current data, use the store:

```ts
import { useUserStore } from '~/stores/user'
const userStore = useUserStore()
await userStore.fetchUser()          // no-op if already fetched; app.vue already calls it on login
userStore.investor                   // fresh object from GET /api/user/me → backend /auth/me
userStore.canTradeStocks             // derived flag
userStore.reset(); await userStore.fetchUser()   // force a refetch after profile updates
```

Existing examples: `components/Dashboard/Header.vue` uses the session for the name and the store for the avatar. `components/Wallet/CardPayment.vue` uses the session for the email.

### On the server (Nitro API routes)

Every authenticated proxy route follows this pattern. Copy it for new endpoints:

```ts
// server/api/<feature>/<name>.<method>.ts
import { getToken } from '#auth'

export default defineEventHandler(async (event) => {
  const token = await getToken({ event })        // decrypts the NextAuth JWT cookie
  const config = useRuntimeConfig()

  if (!token?.accessToken) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  try {
    return await $fetch(`${config.apiBaseUrl}/<backend-path>`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token.accessToken}` },
      // query: getQuery(event), body: await readBody(event)
    })
  } catch (error: any) {
    throw createError({
      statusCode: error?.response?.status || 500,
      message: error?.response?._data?.message || 'Request failed'
    })
  }
})
```

`token.investor` is also available on the server, but it has the same staleness caveat as the client session.

The client then calls the route with a plain `$fetch('/api/<feature>/<name>')`. Do not attach headers, because the session cookie is sent automatically.

> ⚠️ **Inconsistent backend path prefixes.** `API_BASE_URL` already ends in `/v1`, yet routes build backend URLs three different ways:
> - `${apiBaseUrl}/auth/...` and `${apiBaseUrl}/investor/...`
> - `${apiBaseUrl}/api/v1/investor/...` (kyc, wallet, pin, cards, bank accounts)
> - `${apiBaseUrl}/api/investor/savings/...`
>
> Before adding a route, copy the prefix from a working route in the **same feature folder** and check it against the backend docs.

## Protecting pages

- `globalAppMiddleware` is **off**, so pages are **public by default**.
- To protect a page, add `definePageMeta({ middleware: 'auth' })`. Today only `pages/dashboard/index.vue` does this. Other pages rely on the layout or the API returning 401, so consider adding it to every logged-in page.
- `pages/login.vue` sets `definePageMeta({ auth: false, layout: false })`.
- Feature gates: `middleware: ['stocks-guard']` on `pages/stocks/index.vue` requires `canTradeStocks`.

## Logout

- Manual logout: `signOut({ callbackUrl: '/login' })` in `Sidebar.vue`.
- Inactivity logout: `useInactivityLogout` in `app.vue` is active only while authenticated. It shows `InactivityWarningModal` after 3 minutes of inactivity and signs out 2 minutes later. "Stay logged in" resets the timers.
- When status leaves `authenticated`, `app.vue` calls `userStore.reset()`.
- Logout only clears the NextAuth cookie. **The backend refresh token is not revoked**, because no `/auth/logout` call exists.

## Config and env

| Env var | Used for |
|---|---|
| `API_BASE_URL` | `runtimeConfig.apiBaseUrl`, the backend base URL (ends in `/api/v1`) |
| `AUTH_ORIGIN` | nuxt-auth `baseURL` / `originEnvKey` (e.g. `http://localhost:3000/api/auth`) |
| `API_SECRET` | `runtimeConfig.apiSecret`, currently unused by auth |

> ⚠️ The NextAuth `secret` is **hard-coded** as `'ofooooo'` in `server/api/auth/[...].ts`. Anyone with this secret can forge session cookies. Move it to an env var, for example `secret: process.env.AUTH_SECRET`, and rotate it for production.

## Known gaps and TODOs (summary)

1. Hard-coded NextAuth secret: move it to env.
2. `RefreshAccessTokenError` is never handled on the client: add an auto sign-out.
3. Refresh tokens are not rotated or revoked on logout.
4. Access token lifetime is assumed to be 5 minutes instead of being read from the API.
5. `authorize` trusts `magicLinkData` from the client.
6. Access and refresh tokens are exposed to the browser through the `session` callback. Remove them from `session()` if no client code needs them; currently none reads them.
7. Most pages lack `middleware: 'auth'`.
8. Backend URL prefixes are inconsistent across server routes.
