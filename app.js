const state = {
  faqs: [],
  query: ""
};

const els = {
  faqCount: document.querySelector("#faqCount"),
  faqList: document.querySelector("#faqList"),
  pageTitle: document.querySelector("#pageTitle"),
  resultCount: document.querySelector("#resultCount"),
  searchInput: document.querySelector("#searchInput"),
  template: document.querySelector("#faqTemplate")
};

async function loadFaqs() {
  try {
    const response = await fetch("data/faqs.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Could not load FAQ data: ${response.status}`);
    }

    const data = await response.json();
    state.faqs = normalizeFaqData(data);
    render();
  } catch (error) {
    els.faqList.innerHTML = `
      <div class="empty-state">
        FAQ data could not be loaded. Start a local web server and confirm data/faqs.json is valid JSON.
      </div>
    `;
    console.error(error);
  }
}

function normalizeFaqData(data) {
  return Array.isArray(data.faqs) ? data.faqs : [];
}

function getFilteredFaqs() {
  const query = state.query.trim().toLowerCase();

  return state.faqs.filter((faq) => {
    const searchableText = [
      faq.question,
      faq.answer,
      ...(faq.tags || [])
    ].join(" ").toLowerCase();

    return !query || searchableText.includes(query);
  });
}

function render() {
  renderSummary();
  renderFaqList();
}

function renderSummary() {
  const visibleFaqs = getFilteredFaqs();

  els.faqCount.textContent = state.faqs.length;
  els.resultCount.textContent = visibleFaqs.length;
  els.pageTitle.textContent = "Frequently Asked Questions";
}

function renderFaqList() {
  const faqs = getFilteredFaqs();
  els.faqList.innerHTML = "";

  if (!faqs.length) {
    els.faqList.innerHTML = `<div class="empty-state">No FAQs matched the current search.</div>`;
    return;
  }

  faqs.forEach((faq, index) => {
    const fragment = els.template.content.cloneNode(true);
    const button = fragment.querySelector(".faq-question");
    const answer = fragment.querySelector(".faq-answer");
    const question = fragment.querySelector(".question-text");
    const answerText = fragment.querySelector(".answer-text");
    const tagRow = fragment.querySelector(".tag-row");
    const imageGrid = fragment.querySelector(".image-grid");
    const answerId = `faq-answer-${index}`;

    button.setAttribute("aria-controls", answerId);
    answer.id = answerId;
    renderFormattedText(question, faq.question, { paragraph: false });
    renderFormattedText(answerText, faq.answer, { paragraph: true });

    (faq.tags || []).forEach((tag) => {
      const tagEl = document.createElement("span");
      tagEl.className = "tag";
      tagEl.textContent = tag;
      tagRow.appendChild(tagEl);
    });

    if (!faq.tags?.length) {
      tagRow.remove();
    }

    (faq.images || []).forEach((image) => {
      const figure = document.createElement("figure");
      figure.className = "image-card";
      figure.innerHTML = `
        <img src="${escapeAttribute(image.src)}" alt="${escapeAttribute(image.alt || image.caption || faq.question)}" loading="lazy">
        <figcaption>${escapeHtml(image.caption || "")}</figcaption>
      `;
      imageGrid.appendChild(figure);
    });

    if (!faq.images?.length) {
      imageGrid.remove();
    }

    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isOpen));
      answer.hidden = isOpen;
    });

    els.faqList.appendChild(fragment);
  });
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value = "") {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function renderFormattedText(element, value = "", { paragraph = false } = {}) {
  if (!element) {
    return;
  }

  element.textContent = "";
  const blocks = String(value).replace(/\r\n?/g, "\n").split(paragraph ? /\n+/ : "\n");

  blocks.forEach((block, index) => {
    if (index > 0 && !paragraph) {
      element.appendChild(document.createElement("br"));
    }

    const target = paragraph ? document.createElement("p") : element;
    appendSafeInlineHtml(target, block);

    if (paragraph) {
      element.appendChild(target);
    }
  });
}

function appendSafeInlineHtml(parent, html) {
  const template = document.createElement("template");
  template.innerHTML = escapeStandaloneAnchors(html);

  Array.from(template.content.childNodes).forEach((node) => {
    appendSafeNode(parent, node);
  });
}

function appendSafeNode(parent, node) {
  if (node.nodeType === Node.TEXT_NODE) {
    parent.appendChild(document.createTextNode(node.textContent));
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return;
  }

  const tagName = node.tagName.toLowerCase();
  const allowedTags = new Map([
    ["a", "a"],
    ["b", "strong"],
    ["strong", "strong"],
    ["i", "i"],
    ["em", "em"],
    ["u", "u"],
    ["br", "br"]
  ]);

  if (!allowedTags.has(tagName)) {
    Array.from(node.childNodes).forEach((child) => appendSafeNode(parent, child));
    return;
  }

  const safeNode = document.createElement(allowedTags.get(tagName));

  if (tagName === "a") {
    if (!node.textContent.trim()) {
      parent.appendChild(document.createTextNode(node.outerHTML));
      return;
    }

    const href = normalizeUrl(node.getAttribute("href"));
    if (href) {
      safeNode.href = href;
      safeNode.target = "_blank";
      safeNode.rel = "noopener noreferrer";
    }
  }

  Array.from(node.childNodes).forEach((child) => appendSafeNode(safeNode, child));
  parent.appendChild(safeNode);
}

function escapeStandaloneAnchors(html = "") {
  return String(html).replace(/<a\b[^>]*>(?!.*<\/a>)/gi, (match) => escapeHtml(match));
}

function normalizeUrl(value = "") {
  const href = String(value).trim();

  if (!href) {
    return "";
  }

  if (/^https?:\/\//i.test(href)) {
    return href;
  }

  if (/^https?:[^/]/i.test(href)) {
    return href.replace(/^(https?):/i, "$1://");
  }

  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(href)) {
    return `https://${href}`;
  }

  return "";
}

els.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

loadFaqs();
