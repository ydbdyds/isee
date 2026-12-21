// Shows the policies in one language: the one named in the address (privacy.html#en), otherwise the reader's earlier
// choice, otherwise Chinese for a Chinese browser and English for everyone else. Loaded in <head> so the page never
// flashes the other language first. Links to the other policies and to the home page follow the language shown.
(function () {
  var root = document.documentElement;
  var show = function (lang) {
    root.dataset.lang = lang;
    root.lang = lang === "zh" ? "zh-Hans" : "en";
    var title = document.querySelector("title");
    if (title && title.dataset[lang]) document.title = title.dataset[lang];
    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.setLang === lang));
    });
    document.querySelectorAll(".brand").forEach(function (a) { a.href = lang === "zh" ? "./" : "en/"; });
    document.querySelectorAll('a[href$=".html"], a[href*=".html#"]').forEach(function (a) {
      a.href = a.getAttribute("href").split("#")[0] + "#" + lang;
    });
  };
  var asked = function () {
    var hash = location.hash.slice(1);
    return hash === "zh" || hash === "en" ? hash : null;
  };
  var saved = null;
  try { saved = localStorage.getItem("isee-lang"); } catch (e) {}
  show(asked() || (saved === "zh" || saved === "en" ? saved : /^zh/i.test(navigator.language || "") ? "zh" : "en"));
  document.addEventListener("DOMContentLoaded", function () {
    show(root.dataset.lang);
    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        show(button.dataset.setLang);
        try { localStorage.setItem("isee-lang", button.dataset.setLang); } catch (e) {}
        if (asked()) history.replaceState(null, "", "#" + button.dataset.setLang);
      });
    });
  });
  window.addEventListener("hashchange", function () { if (asked()) show(asked()); });
})();
