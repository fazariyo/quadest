/**
 * Home page shop: filters and sorts the product cards already on the page.
 * Without JavaScript the filters stay hidden and every product is shown.
 */
class QuadhomeShop extends HTMLElement {
  #events;

  connectedCallback() {
    this.form = this.querySelector('[data-tools]');
    this.grid = this.querySelector('[data-grid]');
    if (!this.form || !this.grid) return;
    this.items = [...this.grid.querySelectorAll('[data-product]')];
    this.soon = this.grid.querySelector('[data-soon]');
    this.#events = new AbortController();
    const { signal } = this.#events;
    this.form.addEventListener('input', () => this.#update(), { signal });
    this.form.addEventListener('submit', (event) => event.preventDefault(), { signal });
    this.querySelector('[data-reset]').addEventListener(
      'click',
      () => {
        this.form.reset();
        this.#update();
        this.form.elements.q.focus();
      },
      { signal }
    );
    this.form.hidden = false;
    this.#update();
  }

  disconnectedCallback() {
    this.#events?.abort();
  }

  #update() {
    const data = new FormData(this.form);
    const words = data.get('q').toLowerCase().split(/\s+/).filter(Boolean);
    const type = data.get('type');
    const [min, max] = data.get('price').split('-').map(Number);
    const hasPrice = data.get('price') !== '';
    const sort = data.get('sort');

    const matches = ({ dataset }) => {
      const price = Number(dataset.price);
      return (
        words.every((word) => dataset.text.includes(word)) &&
        (!type || dataset.type === type) &&
        (!hasPrice || (price >= min && (!max || price < max))) &&
        (!data.has('sale') || Boolean(dataset.sale)) &&
        (!data.has('stock') || Boolean(dataset.stock))
      );
    };

    const compare = {
      new: (a, b) => b.dataset.date - a.dataset.date,
      low: (a, b) => a.dataset.price - b.dataset.price,
      high: (a, b) => b.dataset.price - a.dataset.price,
      name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
    }[sort];
    const ordered = compare ? [...this.items].sort(compare) : this.items;

    let shown = 0;
    for (const item of ordered) {
      item.hidden = !matches(item);
      if (!item.hidden) shown += 1;
      this.grid.append(item);
    }
    if (this.soon) {
      this.soon.hidden = shown !== this.items.length;
      this.grid.append(this.soon);
    }
    this.querySelector('[data-empty]').hidden = shown > 0;
    this.querySelector('[data-count]').textContent = `${shown} ${shown === 1 ? 'product' : 'products'}`;
  }
}

if (!customElements.get('quadhome-shop')) customElements.define('quadhome-shop', QuadhomeShop);
