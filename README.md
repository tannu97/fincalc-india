# FinCalc India 🇮🇳

**Free Indian Finance Toolkit — GST Calculator, EMI Calculator & Bill Splitter**

Live tool: [your-vercel-url.vercel.app]  
Built for: [Digital Heroes](https://digitalheroesco.com)

---

## What it does

A clean, single-page web tool with three calculators:

1. **GST Calculator** — Add or remove GST at 5%, 12%, 18%, 28% or custom rate. Shows CGST/SGST split + IGST.
2. **EMI Calculator** — Monthly payment, total interest, and a visual donut chart breakdown for any loan.
3. **Bill Splitter** — Split restaurant or shared bills with custom names, share ratios, and tip percentage.

---

## ⚡ DEPLOYMENT GUIDE (Step by Step)

### Step 1 — Personalise the files

Open `index.html` and find these two lines in the footer and replace them:

```html
<p class="author-name">Built by <strong>YOUR FULL NAME HERE</strong></p>
<p class="author-email"><a href="mailto:your@email.com">your@email.com</a></p>
```

Replace with your real name and email.

---

### Step 2 — Create a GitHub account (if you don't have one)

1. Go to [github.com](https://github.com) → Sign Up (free)
2. Verify your email

---

### Step 3 — Push code to GitHub

**Option A: GitHub Desktop (easiest)**
1. Download [GitHub Desktop](https://desktop.github.com) — free
2. File → New Repository → name it `fincalc-india`
3. Copy these 3 files (`index.html`, `style.css`, `script.js`) into the new repo folder
4. Commit → Publish Repository → make it **Public**

**Option B: Command line**
```bash
git init
git add .
git commit -m "Initial commit - FinCalc India"
gh repo create fincalc-india --public --push
```

---

### Step 4 — Deploy on Vercel (free, no card needed)

1. Go to [vercel.com](https://vercel.com) → Sign Up with GitHub (free Hobby plan)
2. Click **"Add New Project"**
3. Import your `fincalc-india` repo
4. Framework Preset: **Other** (plain HTML)
5. Click **Deploy**
6. Vercel gives you a live URL like: `fincalc-india.vercel.app`

**That's it. Live in ~60 seconds.**

---

### Step 5 — Update the copy button URL

Open `script.js`, find the line:
```
`\nCalculated using FinCalc India — https://fincalcindia.vercel.app`
```
Replace with your actual Vercel URL.

Commit and push — Vercel auto-deploys.

---

### Step 6 — Add to your portfolio

Screenshot the live tool and add it to your portfolio site with:
- The live Vercel URL
- The GitHub repo link
- One line: "Free Indian finance calculator — GST, EMI, and bill splitting"

---

## Submission checklist

- [ ] Live URL works and shows real output
- [ ] "Built for Digital Heroes" button links to digitalheroesco.com
- [ ] Your full name and email visible on the page
- [ ] Deployed on Vercel free plan
- [ ] GitHub repo is public
- [ ] Added to portfolio
- [ ] ₹0 spent

---

## Tech stack

- Plain HTML + CSS + JavaScript — no frameworks, no dependencies
- Google Fonts (Inter + Space Grotesk)
- Vanilla Canvas API for the EMI donut chart

Deploys on Vercel, Netlify, GitHub Pages, or any static host.
