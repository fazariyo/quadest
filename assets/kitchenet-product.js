import { CartLinesUpdateEvent, CartErrorEvent } from '@shopify/events';
import { fetchConfig } from '@theme/utilities';

/**
 * Product page for the Kitchenet scissors: gallery, set picker, colour controls,
 * sticky quick-add bar and add to cart.
 *
 * Every set (1, 2 or 3 pairs) is a real Shopify product. This element only decides which
 * variant ID is submitted, so the cart always charges the price set in the admin.
 */
class KitchenetProduct extends HTMLElement {
  /** @type {AbortController | undefined} */
  #controller;
  /** @type {IntersectionObserver | undefined} */
  #observer;
  #slide = 0;
  #busy = false;

  connectedCallback() {
    this.#controller = new AbortController();
    const { signal } = this.#controller;

    this.data = JSON.parse(this.#one('[data-product-json]').textContent);
    this.form = this.#one('form[data-kn-form]');
    this.idInput = this.form.querySelector('[name="id"]');
    this.mainButton = this.#one('[data-add]');
    this.track = this.#one('[data-track]');

    this.addEventListener('change', this.#onChange, { signal });
    this.addEventListener('click', this.#onClick, { signal });
    this.form.addEventListener('submit', this.#onSubmit, { signal });
    this.track.addEventListener('scroll', this.#onScroll, { signal, passive: true });

    // Show the bar once the main button has scrolled past, and move it out of the way of the
    // legal links at the very end of the page.
    const bar = this.#one('[data-sticky]');
    let passed = false;
    let atLegalLinks = false;
    this.#observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === this.mainButton) passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        else atLegalLinks = entry.isIntersecting;
      }
      const visible = passed && !atLegalLinks;
      bar.classList.toggle('is-visible', visible);
      bar.inert = !visible;
    });
    this.#observer.observe(this.mainButton);
    const legalLinks = document.querySelector('.footer-utilities');
    if (legalLinks) this.#observer.observe(legalLinks);

    this.#update();
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#observer?.disconnect();
  }

  #one(selector) {
    return this.querySelector(selector);
  }

  #all(selector) {
    return Array.from(this.querySelectorAll(selector));
  }

  get #count() {
    return Number(this.#one('[data-set]:checked')?.value ?? 1);
  }

  get #color() {
    return this.#one('[data-color]')?.value;
  }

  /** The variant matching the current set and colours. */
  get #variant() {
    const set = this.data.sets.find((item) => item.count === this.#count);
    if (!set) return undefined;
    if (set.count === 1) {
      return set.variants.find((variant) => variant.color === this.#color) ?? set.variants[0];
    }
    const colors = this.#all('[data-pair]')
      .slice(0, set.count)
      .map((pair) => pair.querySelector('input:checked')?.value);
    // Variant titles are the option values joined with " / ", whether the bundle was set up
    // with one option per pair or a single "Blue / Green" option.
    const title = colors.join(' / ');
    return set.variants.find((variant) => variant.title === title);
  }

  #onChange = (event) => {
    if (event.target.matches('[data-color]')) {
      this.#goTo(0);
      const variant = this.#variant;
      if (variant && !window.Shopify?.designMode) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        history.replaceState(history.state, '', url);
      }
    }
    if (event.target.matches('[data-color], [data-set], [data-pair] input')) this.#update();
  };

  #update() {
    const count = this.#count;
    const bundle = count > 1;
    const variant = this.#variant;
    const available = Boolean(variant?.available);

    for (const element of this.#all('[data-single-only]')) element.hidden = bundle;
    this.#one('[data-pairs]').hidden = !bundle;
    this.#all('[data-pair]').forEach((pair, index) => (pair.hidden = index >= count));

    this.#all('[data-hero]').forEach((hero) => (hero.hidden = hero.dataset.hero !== this.#color));
    this.#all('[data-sticky-image]').forEach((image) => (image.hidden = image.dataset.stickyImage !== this.#color));

    if (variant) this.idInput.value = variant.id;
    this.mainButton.disabled = !available;
    this.#one('[data-sticky-add]').disabled = !available;

    const price = variant?.price ?? '';
    let label = this.data.labels.add;
    if (!available) label = this.data.labels.soldOut;
    else if (bundle) label = `Add ${count} pairs to cart · ${price}`;
    this.#one('[data-add-label]').textContent = label;
    this.#one('[data-sticky-label]').textContent = available ? this.data.labels.add : this.data.labels.soldOut;

    if (variant) {
      if (!bundle) this.#one('[data-price]').textContent = price;
      this.#one('[data-sticky-variant]').textContent = bundle ? `${count} pairs: ${variant.title}` : variant.title;
      this.#one('[data-sticky-price]').textContent = price;
      const compare = this.#one('[data-sticky-compare]');
      compare.textContent = variant.compare ?? '';
      compare.hidden = !variant.compare;
    }
    this.#showError('');
  }

  #onClick = (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    const slides = this.track.children.length;
    if (target.matches('[data-prev]')) this.#goTo((this.#slide - 1 + slides) % slides);
    else if (target.matches('[data-next]')) this.#goTo((this.#slide + 1) % slides);
    else if (target.matches('[data-dot]')) this.#goTo(Number(target.dataset.dot));
    else if (target.matches('[data-sticky-add]')) this.form.requestSubmit(this.mainButton);
  };

  #goTo(index) {
    const slide = this.track.children[index];
    if (!slide) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.track.scrollTo({
      left: slide.offsetLeft - this.track.children[0].offsetLeft,
      behavior: smooth ? 'smooth' : 'instant',
    });
  }

  #onScroll = () => {
    const index = Math.round(Math.abs(this.track.scrollLeft) / this.track.clientWidth);
    if (index === this.#slide) return;
    this.#slide = index;
    this.#all('[data-dot]').forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  #showError(message) {
    const error = this.#one('[data-error]');
    error.textContent = message;
    error.hidden = !message;
  }

  #onSubmit = async (event) => {
    // Dynamic checkout buttons live in the same form and handle themselves.
    event.preventDefault();
    if (this.#busy || !this.#variant?.available) return;

    this.#busy = true;
    this.#showError('');
    const buttons = [this.mainButton, this.#one('[data-sticky-add]')];
    buttons.forEach((button) => button.setAttribute('aria-busy', 'true'));

    const body = new FormData(this.form);
    const sections = Array.from(document.querySelectorAll('cart-items-component'), (item) => item.dataset.sectionId);
    body.set('sections', sections.filter(Boolean).join(','));

    const deferred = CartLinesUpdateEvent.createPromise();
    this.dispatchEvent(
      new CartLinesUpdateEvent({
        action: 'add',
        context: 'product',
        lines: [{ merchandiseId: String(body.get('id')), quantity: Number(body.get('quantity')) || 1 }],
        promise: deferred.promise,
      })
    );

    try {
      const response = await fetch(Theme.routes.cart_add_url, fetchConfig('javascript', { body }));
      const result = await response.json();
      const failed = Boolean(result.status);

      if (failed) {
        const message = result.description || result.message || 'Could not add this to your cart.';
        this.#showError(message);
        this.dispatchEvent(new CartErrorEvent({ error: message, code: 'INVALID' }));
      }

      const cart = await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } }).then((r) =>
        r.json()
      );
      deferred.resolve({
        cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
        detail: {
          items: cart.items,
          source: 'kitchenet-product',
          sourceId: this.id,
          itemCount: Number(body.get('quantity')) || 1,
          productId: this.dataset.productId,
          sections: result.sections,
          didError: failed,
        },
      });
    } catch (error) {
      console.error(error);
      deferred.reject(error);
      this.#showError('Something went wrong. Please check your connection and try again.');
      this.dispatchEvent(new CartErrorEvent({ error: String(error), code: 'SERVICE_UNAVAILABLE' }));
    } finally {
      this.#busy = false;
      buttons.forEach((button) => button.removeAttribute('aria-busy'));
    }
  };
}

if (!customElements.get('kitchenet-product')) customElements.define('kitchenet-product', KitchenetProduct);
