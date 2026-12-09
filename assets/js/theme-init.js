try {
  const savedTheme = window.localStorage.getItem("simplesplitkeyboard-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
    document.documentElement.style.colorScheme = savedTheme;
  }
} catch (error) {
  console.error("Could not read the saved theme preference.", error);
}
