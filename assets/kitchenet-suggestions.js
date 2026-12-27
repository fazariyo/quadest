const STORAGE_KEY = 'kitchenet:viewed';
const MAX_STORED = 12;

/**
 * Fetches a section and returns the parsed markup inside its wrapper.
 * @param {string} url
 */
async function fetchSection(url) {
  const response = await fetch(url);
  if (!response.ok) return null;
  const html = new DOMParser().parseFromString(await response.text(), 'text/html');
  return html.querySelector('.shopify-section') ?? html.body;
}

/** Handles of viewed products, newest first. Private browsing can block storage, so failures are ignored. */
function readViewed() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((handle) => typeof handle === 'string') : [];
  } catch {
    return [];
  }
}

/** Row of recently viewed products. Records the current product and hides itself when there is no history. */
class KitchenetRecentlyViewed extends HTMLElement {
  async connectedCallback() {
    const { handle, limit } = this.dataset;
    const others = readViewed().filter((item) => item !== handle);

    if (handle) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([handle, ...others].slice(0, MAX_STORED)));
      } catch {
        // Storage is unavailable: the row simply stays hidden.
      }
    }

    const root = window.Shopify?.routes?.root ?? '/';
    const cards = await Promise.all(
      others.slice(0, Number(limit) || 4).map((item) =>
        fetchSection(`${root}products/${encodeURIComponent(item)}?section_id=kitchenet-mini-card`)
          .then((section) => section?.querySelector('.kn-mini') ?? null)
          .catch(() => null)
      )
    );

    const items = cards.filter(Boolean).map((card) => {
      const item = document.createElement('li');
      item.append(card);
      return item;
    });
    this.querySelector('[data-list]').replaceChildren(...items);
    this.hidden = items.length === 0;
  }
}

/** Suggestions in the cart drawer, loaded the first time they come into view. */
class KitchenetCartRecs extends HTMLElement {
  static observedAttributes = ['data-url'];

  /** @type {IntersectionObserver | undefined} */
  #visible;
  /** @type {MutationObserver | undefined} */
  #emptied;
  /** @type {Element[]} */
  #content = [];
  #loadedUrl = '';

  connectedCallback() {
    this.#visible = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) this.#load();
    });
    this.#visible.observe(this);

    // Every cart update re-renders the drawer from the server and clears this element.
    this.#emptied = new MutationObserver(() => {
      if (!this.children.length && this.#content.length) this.append(...this.#content);
    });
    this.#emptied.observe(this, { childList: true });
  }

  disconnectedCallback() {
    this.#visible?.disconnect();
    this.#emptied?.disconnect();
  }

  attributeChangedCallback() {
    if (this.#loadedUrl) this.#load();
  }

  async #load() {
    const url = this.dataset.url;
    if (!url || url === this.#loadedUrl) return;
    this.#loadedUrl = url;

    const section = await fetchSection(url).catch(() => null);
    if (url !== this.#loadedUrl) return;

    const items = Array.from(section?.querySelectorAll('li') ?? []);
    if (items.length) {
      const heading = document.createElement('h3');
      heading.textContent = 'You may also like';
      const list = document.createElement('ul');
      list.setAttribute('role', 'list');
      list.append(...items);
      this.#content = [heading, list];
    } else {
      this.#content = [];
    }
    this.replaceChildren(...this.#content);
  }
}

if (!customElements.get('kitchenet-recently-viewed')) {
  customElements.define('kitchenet-recently-viewed', KitchenetRecentlyViewed);
}
if (!customElements.get('kitchenet-cart-recs')) customElements.define('kitchenet-cart-recs', KitchenetCartRecs);
