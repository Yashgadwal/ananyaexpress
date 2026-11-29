/**
 * Ananya Express - Main UI Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }


  // 3. Navbar Sticky Scroll Effect
  const navbar = document.getElementById('main-navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('bg-white', 'shadow-md', 'py-1.5');
        navbar.classList.remove('bg-white/95', 'md:bg-transparent', 'py-3');
      } else {
        navbar.classList.remove('bg-white', 'shadow-md', 'py-1.5');
        navbar.classList.add('bg-white/95', 'md:bg-transparent', 'py-3');
      }
    });
  }

  // 4. FAQ Accordion Functionality
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answerEl = item.querySelector('.faq-answer');
    const iconEl = item.querySelector('.faq-icon');

    if (questionBtn && answerEl) {
      questionBtn.addEventListener('click', () => {
        const isOpen = !answerEl.classList.contains('hidden');

        // Close all other FAQs
        faqItems.forEach(other => {
          const otherAns = other.querySelector('.faq-answer');
          const otherIcon = other.querySelector('.faq-icon');
          if (otherAns) otherAns.classList.add('hidden');
          if (otherIcon) otherIcon.classList.remove('rotate-180');
        });

        if (!isOpen) {
          answerEl.classList.remove('hidden');
          if (iconEl) iconEl.classList.add('rotate-180');
        }
      });
    }
  });

  // 5. Fleet Category Filter (for fleet.html)
  const filterBtns = document.querySelectorAll('.fleet-filter-btn');
  const fleetCards = document.querySelectorAll('.fleet-card');

  if (filterBtns.length > 0 && fleetCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => {
          b.classList.remove('bg-secondary', 'text-white');
          b.classList.add('bg-white', 'text-gray-700', 'border-gray-200');
        });
        btn.classList.add('bg-secondary', 'text-white');
        btn.classList.remove('bg-white', 'text-gray-700', 'border-gray-200');

        const cat = btn.dataset.category;
        fleetCards.forEach(card => {
          if (cat === 'all' || card.dataset.category === cat) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  // 6. Dynamic Year in Footer
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.innerText = new Date().getFullYear();
  }
});
