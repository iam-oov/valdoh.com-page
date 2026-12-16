const ES = JSON.parse(document.getElementById("i18n-es").textContent);
const textNodes = [...document.querySelectorAll("[data-i18n]")];
const htmlNodes = [...document.querySelectorAll("[data-i18n-html]")];
const metaDescription = document.querySelector('meta[name="description"]');
const EN = {
  ...Object.fromEntries(textNodes.map((el) => [el.dataset.i18n, el.textContent.trim()])),
  ...Object.fromEntries(htmlNodes.map((el) => [el.dataset.i18nHtml, el.innerHTML.trim()])),
  copied: "Copied",
  meta: metaDescription.content,
};
const dictionaries = { en: EN, es: ES };
let lang = "en";
const t = (key) => dictionaries[lang][key] ?? EN[key];

const setLanguage = (next) => {
  lang = next;
  document.documentElement.lang = next;
  textNodes.forEach((el) => (el.textContent = t(el.dataset.i18n)));
  htmlNodes.forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  metaDescription.content = t("meta");
  document.querySelectorAll(".lang-btn").forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.lang === next))
  );
  localStorage.setItem("lang", next);
};

document.querySelector(".lang").addEventListener("click", (event) => {
  const button = event.target.closest(".lang-btn");
  if (button) setLanguage(button.dataset.lang);
});

const tabs = [...document.querySelectorAll(".tab")];
const selectTab = (tab) => {
  tabs.forEach((other) => {
    const selected = other === tab;
    other.setAttribute("aria-selected", String(selected));
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
  });
};
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

document.querySelectorAll(".copy-btn").forEach((button) =>
  button.addEventListener("click", async () => {
    const command = button.closest(".cmd").querySelector("code").textContent;
    await navigator.clipboard.writeText(command);
    button.textContent = t("copied");
    button.classList.add("is-copied");
    setTimeout(() => {
      button.textContent = t("copy");
      button.classList.remove("is-copied");
    }, 1500);
  })
);

setLanguage(localStorage.getItem("lang") === "es" ? "es" : "en");

const header = document.querySelector(".header");
const spacer = document.createElement("div");
header.before(spacer);
let fullHeight = header.offsetHeight;

const placeBar = () => {
  const main = document.querySelector("main");
  const style = getComputedStyle(main);
  const box = main.getBoundingClientRect();
  const left = box.left + parseFloat(style.paddingLeft);
  const width = box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  header.style.setProperty("--bar-left", `${left}px`);
  header.style.setProperty("--bar-width", `${width}px`);
};

const syncHeader = () => {
  const stuck = header.classList.contains("is-stuck");
  if (!stuck) fullHeight = header.offsetHeight;
  const shouldStick = window.scrollY > fullHeight;
  if (shouldStick === stuck) return;
  spacer.style.height = shouldStick ? `${fullHeight}px` : "";
  header.classList.toggle("is-stuck", shouldStick);
  if (shouldStick) placeBar();
};

window.addEventListener("scroll", syncHeader, { passive: true });
window.addEventListener("resize", () => {
  if (header.classList.contains("is-stuck")) placeBar();
});
syncHeader();
