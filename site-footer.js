const FOOTER_TEXT = {
  en: "I run my agents with Orca, alongside Claude Code and Antigravity CLI.",
  es: "Uso Orca para mis agentes, junto con Claude Code y Antigravity CLI.",
};

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="contact contact-centered">
        <p class="contact-note">
          <span class="contact-text"></span>
          <svg class="icon flame" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 3c.6 3.2 4.6 5.2 4.6 10a4.6 4.6 0 0 1-9.2 0c0-2.3 1.1-3.7 2.2-4.6.1 1.7.9 2.8 2 3.3-.3-2.8-.4-5.6.4-8.7Z" />
          </svg>
        </p>
      </footer>`;
    this.render();
    this.observer = new MutationObserver(() => this.render());
    this.observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  render() {
    const lang = document.documentElement.lang === "es" ? "es" : "en";
    this.querySelector(".contact-text").textContent = FOOTER_TEXT[lang];
  }
}

customElements.define("site-footer", SiteFooter);
