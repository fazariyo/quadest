/** Row of muted looping demonstration videos: click to pause or play, dots on small screens. */
class KitchenetVideos extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('[data-track]');
    this.dots = Array.from(this.querySelectorAll('[data-dot]'));
    this.addEventListener('click', this.#onClick);
    this.track.addEventListener('scroll', this.#onScroll, { passive: true });

    // Videos load and play only while visible. With reduced motion they wait for a click.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) target.pause();
          else if (!target.dataset.stopped) target.play().catch(() => {});
        }
      },
      { threshold: 0.25 }
    );
    this.querySelectorAll('video').forEach((video) => this.observer.observe(video));
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  #onClick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('[data-dot]')) {
      const item = this.track.children[Number(button.dataset.dot)];
      this.track.scrollTo({ left: item.offsetLeft - this.track.children[0].offsetLeft, behavior: 'smooth' });
      return;
    }
    const video = button.querySelector('video');
    if (!video) return;
    if (video.paused) {
      delete video.dataset.stopped;
      video.play().catch(() => {});
    } else {
      video.dataset.stopped = 'true';
      video.pause();
    }
  };

  #onScroll = () => {
    const items = Array.from(this.track.children);
    const left = this.track.scrollLeft;
    const atEnd = left + this.track.clientWidth >= this.track.scrollWidth - 2;
    const offsets = items.map((item) => Math.abs(item.offsetLeft - items[0].offsetLeft - left));
    const active = atEnd ? items.length - 1 : offsets.indexOf(Math.min(...offsets));
    this.dots.forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };
}

if (!customElements.get('kitchenet-videos')) customElements.define('kitchenet-videos', KitchenetVideos);
