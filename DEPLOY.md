# Deploy guide — GitHub par push karein aur live karein

> **Pehle seedhi baat:** main aapke GitHub ya Vercel account mein push/deploy **nahi** kar sakta,
> kyunki mere paas aapka GitHub token, SSH key ya host login nahi hai (aur aisa access share karna
> bhi safe nahi hai). Isliye maine repo ko **poori tarah push-ready** bana diya hai:
> `.gitignore`, local git commit, CI workflow, environment-aware Drizzle config aur ye guide.
> Aapko sirf 4 commands chalane hain — neeche step-by-step hai.

---

## Overview (recommended stack, free tier)

```
GitHub repo  ──►  Vercel (Next.js hosting)
                    │
                    ├── Supabase Postgres  (DATABASE_URL)   ← products/orders/users
                    └── Supabase Auth      (URL + anon key) ← login/signup verify
```

Aap Supabase ki jagah **Neon** ya **Render Postgres** bhi use kar sakte hain — app sirf
`DATABASE_URL` chahta hai. Supabase optional sirf tab hai jab aap chahte hain ki password
verification Supabase kare (warna built-in scrypt flow chalega).

---

## Step 1 — GitHub repo banayein

**Web se (sabse aasan):**

1. [github.com/new](https://github.com/new) kholein.
2. Repository name: `meridian-store` · Visibility: **Private** ya **Public**.
3. **README / .gitignore / license add na karein** (repo empty chahiye — hum sab push karenge).
4. **Create repository** dabayein.

**Ya GitHub CLI se:**

```bash
gh auth login
gh repo create meridian-store --private --source=. --remote=origin --push
```

---

## Step 2 — Code push karein

Is sandbox mein repo already initialize ho chuka hai aur first commit ho chuka hai. Aapko sirf
remote add karke push karna hai:

```bash
git remote add origin https://github.com/<YOUR-USERNAME>/meridian-store.git
git branch -M main
git push -u origin main
```

> Agar GitHub password maange to **Personal Access Token** use karein:
> GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens →
> repo access: **Contents: Read and write**. Password field mein token paste karein.
>
> SSH pasand ho to: `git remote set-url origin git@github.com:<user>/meridian-store.git`

`.env` intentionally gitignored hai — aapke secrets kabhi push nahi honge. Secrets sirf host
dashboard mein daalne hain (Step 5).

Push hone ke baad GitHub par **Actions** tab kholein: CI automatically Postgres service ke saath
`schema push → typegen → tsc → next build` chalayega. Green tick = sab theek.

---

## Step 3 — Production database banayein (Supabase Postgres)

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Name: `meridian` · strong database password save karein · region apne users ke paas.
3. Project ready hone ke baad: **Project Settings → Database → Connection string → URI**.
4. Session pooler / direct connection string copy karein aur `sslmode=require` add karein:

   ```bash
   postgresql://postgres.<ref>:<PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
   ```

5. Tables banayein (local machine se, ek hi baar):

   ```bash
   DATABASE_URL="postgresql://postgres.<ref>:<PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require" \
     npx drizzle-kit push
   ```

   `drizzle-kit` default mein `drizzle.config.ts` padhta hai, jo `process.env.DATABASE_URL` use karta
   hai — isliye koi file edit karne ki zaroorat nahi.

6. Product catalogue apne aap seed hoga: pehli page request par 14 products insert ho jayenge.

**Neon / Render Postgres** use karna ho to bas connection string `DATABASE_URL` mein daalein —
baaki steps same hain.

---

## Step 4 — Supabase Auth enable karein (optional, aapke original request ke liye)

1. Supabase dashboard → **Project Settings → API** → copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. **Authentication → Providers → Email**: enabled rakhein.
3. **Authentication → Sign In / Providers → Email**: *Confirm email* **off** kar dein agar aap chahte
   hain ki signup ke turant baad login seedha chale (warna user ko email confirm karna hoga).
4. Dono variables host ke environment mein add karein (Step 5). App khud detect kar legi —
   `/login` page par `Auth provider · Supabase` dikhne lagega.

> Important: Supabase client sirf server-side route handlers mein import hota hai
> (`src/lib/supabase.ts`), isliye database password ya service-role key kabhi browser bundle mein
> nahi jaati. `NEXT_PUBLIC_` prefix sirf isliye hai kyunki Supabase anon key public hone ke liye hi
> bani hai (RLS aapke data ko protect karta hai) — yahan hum use sirf server par `signInWithPassword`
> ke liye karte hain.

---

## Step 5 — Vercel par live karein

1. [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → apna GitHub repo select karein.
2. Framework preset automatically **Next.js** detect hoga. Build command `npm run build`,
   output default — **kuch change na karein**.
3. **Environment Variables** section mein (Production + Preview dono):

   | Key | Value | Required |
   | --- | --- | --- |
   | `DATABASE_URL` | Supabase/Neon Postgres URI | **Haan** |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | Optional |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key | Optional |

4. **Deploy** dabayein. Pehla build ~1 minute.
5. Deploy ke baad URL kholein, e.g. `https://meridian-store.vercel.app`.

**Render / Railway / VPS** par bhi chal sakta hai:

```bash
npm ci
npm run build
npm run start        # PORT env var respect karta hai
```

---

## Step 6 — Live checklist (2 minute)

- [ ] `https://<your-domain>/api/health` → `{"status":"ok"}`
- [ ] Home page par hero + 8 product cards dikh rahe hain
- [ ] `/products` par filters/sort kaam kar rahe hain
- [ ] Ek product Add to bag → `/cart` → promo `MERIDIAN10` → `/checkout` → order place
- [ ] Order confirmation page `MRD-XXXXX` number dikhata hai
- [ ] `/login` → **Use the demo account** → `/account` par order history dikhti hai
- [ ] `/signup` se naya account banao (8+ char password) → dobara order → history mein aaye
- [ ] Demo login ke baad **Sign out** work karta hai

Demo account live par pehli login attempt par automatically create hota hai:
`demo@meridian.store` / `meridian123`. **Public site par demo account use karna ho to password
badal dein** — `src/lib/auth.ts` mein `DEMO_PASSWORD` update karein.

---

## Environment variables — poora reference

| Variable | Kahan se | Kya karta hai |
| --- | --- | --- |
| `DATABASE_URL` | Supabase/Neon connection string | Postgres (Drizzle) — products, orders, users, sessions |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API | Supabase Auth client (server-side) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API | Supabase Auth client (server-side) |

Local `.env` ka template `.env.example` mein hai.

---

## Common problems

| Symptom | Fix |
| --- | --- |
| Deploy OK, par page 500 deta hai | `DATABASE_URL` missing/wrong hai. Supabase string mein `sslmode=require` add karein; password URL-encode karein (`@` → `%40`). |
| `relation "products" does not exist` | Step 3.5 nahi chala. `DATABASE_URL=... npx drizzle-kit push` chalayein. |
| Login page **Local** provider dikhata hai | Supabase env vars set nahi hain ya deploy ke baad restart nahi hua. Vercel par Redeploy karein. |
| Signup ke baad login fail | Supabase mein *Confirm email* on hai. Off karein ya email confirm karein. |
| Images blank | `next.config.ts` mein `images.pexels.com` allow hai; apna CDN use karein to wahan host add karein. |
| Cookie login ke baad bhi nahi tikta | Private/incognito ya third-party cookie blocking. `src/lib/session-cookie.ts` mein `secure: true` karke HTTPS par test karein. |
| CI red | Actions log kholein — schema push/typecheck/build mein se koi step fail hua hai. |

---

## Aage kya add kar sakte hain

- **Payments:** `src/components/checkout-form.tsx` mein Stripe Elements add karein aur
  `/api/checkout` mein PaymentIntent create karein (order insert se pehle).
- **Order emails:** Resend/Postmark se confirmation bhejein — `/api/checkout` ke success branch mein.
- **Stock:** `products.stock` ko order place hote waqt decrement karein.
- **Custom domain:** Vercel → Settings → Domains.
- **CI database:** GitHub Actions already Postgres service container spin karta hai, isliye CI
  ke liye koi secret zaroori nahi. Agar aap CI ko production DB se jodna chahein to repo secret
  `DATABASE_URL` add karein aur workflow mein `${{ secrets.DATABASE_URL }}` use karein.
