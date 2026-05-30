// SisTraM-ML · main.js

document.addEventListener('DOMContentLoaded', () => {
  // Animación de entrada del hero
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    heroContent.style.opacity = '0';
    heroContent.style.transform = 'translateY(30px)';
    setTimeout(() => {
      heroContent.style.transition = 'all 0.8s ease';
      heroContent.style.opacity = '1';
      heroContent.style.transform = 'translateY(0)';
    }, 100);
  }

  // Animación de stats
  const stats = document.querySelectorAll('.stat-num');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '0';
        setTimeout(() => {
          e.target.style.transition = 'opacity 0.5s ease';
          e.target.style.opacity = '1';
        }, 200);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  stats.forEach(s => observer.observe(s));

  // Animación de cards al scroll
  const cards = document.querySelectorAll('.step-card, .tramite-card, .ml-metric-card');
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => {
          e.target.style.transition = 'all 0.5s ease';
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }, i * 80);
        cardObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(c => {
    c.style.opacity = '0';
    c.style.transform = 'translateY(20px)';
    cardObserver.observe(c);
  });
});
