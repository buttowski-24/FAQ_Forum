# FAQ Forum

A simple static FAQ library for teams and internal documentation.

FAQ Forum loads shared questions and answers from a JSON file and displays them as an accessible searchable FAQ board. It is built with plain HTML, CSS, and JavaScript so it can be hosted on any static web server.

## Features

- Searchable FAQ list
- Expand/collapse answers
- Tag support for filtering and metadata
- Optional images in answers
- Live result count and total FAQ count
- Works from a static website or local server

## Run locally

From this folder:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Customize FAQs

Edit `data/faqs.json`.

The JSON file expects a top-level `faqs` array. Each entry supports:

- `question`
- `answer`
- `tags` (optional array)
- `images` (optional array of objects with `src`, `alt`, and `caption`)

### Example entry

```json
{
  "question": "How do I run the FAQ Forum locally?",
  "answer": "Start a local web server like `python -m http.server 8000` and open the page in your browser.",
  "tags": ["setup", "local"],
  "images": [
    {
      "src": "data/Images/example.png",
      "alt": "Example screenshot",
      "caption": "FAQ Forum running locally"
    }
  ]
}
```

## Notes

- The app loads `data/faqs.json` dynamically, so it needs to be served over HTTP rather than opened directly from the file system in most browsers.
- No build step required.
