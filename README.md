# FAQ Forum

A lightweight internal FAQ website that lists shared questions and answers from JSON.

## Run locally

From this folder:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`.

## Configure FAQs

Edit `data/faqs.json`.

The JSON file uses one top-level `faqs` array. There is no category-wise split.

Each FAQ can define:

- `question`
- `answer`
- `tags`
- `images`: optional related images with `src`, `alt`, and `caption`
