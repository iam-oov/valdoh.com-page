const LANG_SWITCH = `
  <div class="lang" role="group" aria-label="Language">
    <svg class="icon lang-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </svg>
    <span class="lang-track">
      <span class="lang-thumb" aria-hidden="true"></span>
      <button type="button" class="lang-btn" data-lang="en" aria-pressed="true">EN</button>
      <button type="button" class="lang-btn" data-lang="es" aria-pressed="false">ES</button>
    </span>
  </div>`;

const CRUMBS = `
  <div class="crumbs">
    <a href="/">valdoh.com</a>
    <span class="crumbs-sep" aria-hidden="true">/</span>
  </div>`;

const fromMarkup = (markup) => {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
};

const takeSlot = (host, name) =>
  [...host.querySelectorAll(`:scope > [slot="${name}"]`)].map((element) => {
    element.removeAttribute("slot");
    return element;
  });

class SiteHeader extends HTMLElement {
  connectedCallback() {
    if (this.querySelector(":scope > header")) return;

    const title = document.createElement("h1");
    title.className = ["title", this.getAttribute("title-class")].filter(Boolean).join(" ");
    title.textContent = this.getAttribute("page-title");

    const brand = document.createElement("div");
    brand.className = "brand";
    if (this.hasAttribute("home")) {
      brand.append(title);
    } else {
      const crumbs = fromMarkup(CRUMBS);
      crumbs.append(title);
      brand.append(crumbs);
    }
    brand.append(...takeSlot(this, "brand"));

    const tools = document.createElement("div");
    tools.className = "tools";
    tools.append(fromMarkup(LANG_SWITCH), ...takeSlot(this, "tools"));

    const header = document.createElement("header");
    header.className = "header home-header";
    header.append(brand, tools);
    this.replaceChildren(header);
  }
}

customElements.define("site-header", SiteHeader);
