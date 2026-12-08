// Сразу применяем сохранённую тему до отрисовки страницы (чтобы не мигал белый фон)
(function () {
  const savedTheme = localStorage.getItem('museum_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();

// Вешаем один обработчик на кнопку после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = html.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', newTheme);
      localStorage.setItem('museum_theme', newTheme);
    });
  }
});






