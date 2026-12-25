// İlk boyamadan önce kayıtlı tema: pencere yanlış renkte açılıp değişmesin.
(function () {
  try {
    var tema = JSON.parse(localStorage.getItem('paratoner_ayarlar') || '{}').tema;
    if (tema === 'sistem') tema = matchMedia('(prefers-color-scheme: light)').matches ? 'bugra-light' : 'bugra';
    if (tema === 'light') tema = 'bugra-light';
    if (/^[a-z0-9-]+$/.test(tema || '') && tema !== 'dark') document.documentElement.setAttribute('data-theme', tema);
  } catch {
    // Kayıt okunamazsa index.html'deki varsayılan tema kalır.
  }
})();
