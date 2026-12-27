# Mahendra Sharma | Data Analyst portfolio

Personal Next.js portfolio with six projects, a résumé, photo uploads and a password-protected editor. The website, fonts and images are in this folder. You can publish it on your own Vercel account without a ChatGPT login.

## Vercel par publish kaise karein

1. **ZIP extract karo.** Jis folder mein `package.json`, `app`, `public` aur `lib` ek saath hain, wahi project root hai. Publish karne se pehle photos, contact details, résumé aur project numbers review kar lo. Ye details visitors ko dikhengi.
2. [GitHub](https://github.com/new) par ek **private** repository banao. GitHub ke **Upload files** se project root ke andar ke files aur folders upload karo. ZIP upload mat karna. Repository ki pehli screen par `package.json` dikhna chahiye. Local setup kiya ho to `.env.local`, `.portfolio-local`, `.next` aur `node_modules` kabhi upload mat karna.
3. [Vercel New Project](https://vercel.com/new) mein GitHub repository import karo. Framework **Next.js** rakho. Root directory wahi hai jahan `package.json` hai. Build command `npm run build` hai. Output directory default rakho.
4. **Environment Variables** mein `ADMIN_PASSWORD` add karo. Production ke liye password manager se ek unique 20+ character password banao aur save karo. Editor 16 se 128 characters accept karta hai. Code mein koi default password nahi hai. Password ko `NEXT_PUBLIC_` prefix mat do. **Deploy** karo.
5. Vercel dashboard mein **Storage** se naya **Blob** store banao. Access **Private** select karo. Store ka **Projects** tab kholo, **Connect Project** se apna portfolio select karo aur **Production** connect karo. Default variable names aur default prefix rakho. Is portfolio ke liye ek alag private store use karo. Storage setup tak public homepage chalega aur editor locked rahega.
6. **Deployments** mein latest deployment ke menu se **Redeploy** karo. Production URL kholo. Address ke end mein `/admin` lagao aur step 4 ka password enter karo. Homepage par admin link intentionally hidden hai.

Vercel ke connected private store se app ko `BLOB_STORE_ID` aur runtime identity milti hai. Legacy connection mein `BLOB_READ_WRITE_TOKEN` bhi supported hai. Inmein se koi secret GitHub par mat daalna. Vercel par `PORTFOLIO_LOCAL` set karne ki zarurat nahi hai.

## Admin panel

| Kaam | Kahan jana hai |
| --- | --- |
| Name, photo, job title, location, résumé PDF | Profile |
| New project | Projects → Add project |
| Project cover, screenshots, code and demo links | Projects → Edit |
| Show, hide, reorder or remove a project | Projects list |
| Tools, skills and education | Skills aur About |
| Email, GitHub, LinkedIn | Contact |
| Logo initials and accent color | Design |

**Save draft** sirf editor mein save karta hai. **Preview** mein desktop aur mobile check karo. **Publish changes** se visitors ko changes dikhte hain. Har update par redeploy nahi karna padega. **Discard changes** saved draft aur unsaved changes hata deta hai. 

- Naye project ke liye name aur category zaroor bharo. Code aur demo ke liye complete `https://` links use karo.
- Ek file ki limit 4 MB hai. JPG, PNG, WebP aur résumé ke liye PDF supported hain. Har project mein ek cover aur 12 gallery images add kar sakte ho. Cover ke liye 3:2 ratio aur profile ke liye square photo achhi rahegi.
- Studio dobara khologe to password maangega. Ek time par ek editor session active rahega. Session 1 hour baad expire hota hai. Tab close ya reload karne se pehle draft save karo. Shared device par **Log out** karo.
- Password change ya reset karne ke liye Vercel project settings mein `ADMIN_PASSWORD` update karo aur redeploy karo. Purane session ka access band ho jayega. Kisi ko password mat bhejna.
- Public URL ko Incognito mein check karo. Home par published projects aur `/admin` par login screen dikhni chahiye. Agar poori site par Vercel sign-in aaye to production URL aur Deployment Protection settings check karo.

## Windows par local test (optional)

Node.js 22.13+ ya 24 LTS install karo. Project folder mein Command Prompt kholo.

```bat
npm ci
copy .env.example .env.local
notepad .env.local
```

`ADMIN_PASSWORD=` ke baad alag local password likho aur save karo. `PORTFOLIO_LOCAL=1` rehne do. Terminal mein ye command chalao.

```bat
npm run dev
```

[Local homepage](http://localhost:3000) aur [local editor](http://localhost:3000/admin) kholo. Local data `.portfolio-local` mein rahega. Local changes automatically Vercel par sync nahi hote. Existing hosted portfolio bhi independent hai.

## Build and check

```bat
npm run build
npm run check
npm test
```

The tests call the compiled Next.js handlers against a temporary local store. They cover sign-in, logout, upload permissions, draft privacy, publication, stale edits and hidden content. They do not require a real password or an external account.

## Storage and maintenance

- `lib/default.ts` contains the initial text and project links. `lib/assets` contains the two portraits and résumé. `public/images` holds the illustrative case-study covers. The PDF can be replaced separately in the editor. It will not automatically change when you edit web text.
- Published data, a private draft, session verification data and uploads live in the private Blob store under `mahendra-portfolio/v1/`. Keep this store connected when redeploying. The server checks whether a personal file is published before serving it to a visitor. Removing a reference hides the uploaded file from visitors after publishing. It does not erase old objects from the store or remove copies already downloaded.
- Production and development should use separate credentials and storage. Never expose production secrets to untrusted preview builds. For higher traffic, use a shared Vercel Firewall rate limit on POST requests to `/api/access`. The included cooldown is per server instance. Check the storage and usage dashboard on your plan.
- If admin says locked, check the exact password variable name, minimum length, private Blob connection, Production scope and redeploy. If an upload fails, check file type and size. If a conflict appears, copy unsaved text before refreshing.
- Use a private repository if you want to keep the original assets out of public source history. Before sharing the production URL, confirm that the supplied project claims and contact details are current.

## Official guides

[Vercel Git deployment](https://vercel.com/docs/git) · [Environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Private Blob storage](https://vercel.com/docs/vercel-blob/private-storage) · [Connect a Blob store](https://vercel.com/docs/vercel-blob)

# MAHENDRAS_PORTFOLIO-
