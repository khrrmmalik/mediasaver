(function () {
  try {
    var key = "mediasaver_theme_v1";
    var stored = localStorage.getItem(key);
    var pref =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : "system";
    var dark =
      pref === "dark" ||
      (pref === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch {
    /* ignore */
  }
})();