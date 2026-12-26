const DOMAIN = 'https://www.ananyaexpress.in';
const GBP_URL = 'https://share.google/eKSkWlv0mxRZNX9H1';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toIsoDate(dateStr) {
  const todayIso = new Date().toISOString().split('T')[0];
  if (!dateStr) return todayIso;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  return todayIso;
}

function renderBlogArticleHtml(article, relatedArticles = []) {
  const canonicalUrl = `${DOMAIN}/blog/${article.slug}`;
  const imgRel = (article.image || 'images/mahakal_lok.jpg').replace(/^\/+/, '');
  const imgAbs = `${DOMAIN}/${imgRel}`;
  const isoDate = toIsoDate(article.isoDate || article.date);
  const seoTitle = article.seoTitle || `${article.title} - Ananya Express`;
  const metaDesc = article.metaDescription || article.excerpt || '';
  const waText = encodeURIComponent(`Hello Ananya Express, I am planning a trip after reading: "${article.title}".`);

  const targetLocation = article.targetLocation || 'Ujjain';
  const serviceLinks = targetLocation === 'Indore'
    ? [
        { href: '/taxi-service-in-indore', label: 'Taxi Service in Indore' },
        { href: '/indore-to-ujjain-taxi', label: 'Indore to Ujjain Taxi' },
        { href: '/car-rental-in-indore', label: 'Car Rental in Indore' },
        { href: '/tours-and-travels-in-indore', label: 'Tours & Travels in Indore' }
      ]
    : targetLocation === 'Ujjain & Indore'
    ? [
        { href: '/taxi-service-in-ujjain', label: 'Taxi Service in Ujjain' },
        { href: '/taxi-service-in-indore', label: 'Taxi Service in Indore' },
        { href: '/indore-to-ujjain-taxi', label: 'Indore to Ujjain Taxi' },
        { href: '/ujjain-to-indore-taxi', label: 'Ujjain to Indore Taxi' }
      ]
    : [
        { href: '/taxi-service-in-ujjain', label: 'Taxi Service in Ujjain' },
        { href: '/ujjain-local-sightseeing', label: 'Ujjain Local Sightseeing' },
        { href: '/ujjain-to-indore-taxi', label: 'Ujjain to Indore Taxi' },
        { href: '/ujjain-to-omkareshwar-taxi', label: 'Ujjain to Omkareshwar Taxi' }
      ];

  const modifiedIsoDate = toIsoDate(article.updatedAt || article.isoDate || article.date);
  const plainWordCount = String(article.content || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const schemaKeywords = [article.primaryKeyword, ...(article.secondaryKeywords || [])].filter(Boolean);

  const schemaNodes = [
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: article.title,
      description: metaDesc,
      image: imgAbs,
      datePublished: isoDate,
      dateModified: modifiedIsoDate,
      articleSection: article.category || 'Travel Guide',
      wordCount: article.wordCount || plainWordCount,
      ...(schemaKeywords.length > 0 ? { keywords: schemaKeywords.join(', ') } : {}),
      author: {
        '@type': 'Organization',
        name: article.author || 'Ananya Express Editorial'
      },
      publisher: {
        '@type': 'Organization',
        name: 'Ananya Express',
        logo: {
          '@type': 'ImageObject',
          url: `${DOMAIN}/images/ananya_logo.png`
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Travel Blog', item: `${DOMAIN}/blog` },
        { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl }
      ]
    }
  ];

  if (Array.isArray(article.faqs) && article.faqs.length > 0) {
    schemaNodes.push({
      '@type': 'FAQPage',
      mainEntity: article.faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    });
  }

  const schemaJson = JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaNodes });

  const relatedHtml = relatedArticles.slice(0, 3).map(item => `
        <a href="/blog/${item.slug}" class="block p-4 bg-slate-50 hover:bg-amber-50/50 rounded-xl border border-gray-200 hover:border-secondary transition-all group">
          <span class="text-[10px] uppercase font-bold text-secondary block mb-1">${escapeHtml(item.category)}</span>
          <h4 class="text-xs sm:text-sm font-bold text-primary group-hover:text-secondary line-clamp-2 leading-snug">${escapeHtml(item.title)}</h4>
          <span class="text-[11px] text-gray-400 mt-2 block">${escapeHtml(item.readingTime || '6 min read')}</span>
        </a>`).join('');

  // Ensure contextual Maps link exists inside article body or dedicated local block
  const hasMapsLink = /share\.google\/eKSkWlv0mxRZNX9H1/i.test(article.content || '');
  const mapsBlock = hasMapsLink ? '' : `
      <div class="my-6 p-4 bg-slate-50 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs sm:text-sm text-gray-700">
          <strong class="text-primary">Ananya Express Head Office:</strong> B3/270 Adarsh Nagar, Dewas Road, Near Nagziri Thana, Ujjain — 24/7 dispatch for Ujjain &amp; Indore.
        </div>
        <a href="${GBP_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center shrink-0 text-xs font-bold text-secondary hover:underline">
          <i data-lucide="map-pin" class="h-3.5 w-3.5 mr-1"></i>
          <span>View Ananya Express on Google Maps</span>
        </a>
      </div>`;

  const serviceLinksHtml = serviceLinks.map(s => `
        <a href="${s.href}" class="px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:border-secondary text-xs font-bold text-primary hover:text-secondary transition-colors">${escapeHtml(s.label)}</a>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/logo.png">
  <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon">
  <link rel="apple-touch-icon" href="/images/logo.png">
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="index, follow">
  <meta name="google-site-verification" content="XxfmS1PqkmHPZfAPhIsuRGFDsFguRjaO12SHqtmL7hQ" />
  <meta name="google-site-verification" content="RuHfr66to71oRhw3_8jxL91KCHNP18-kABLElhjb08k" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(seoTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${imgAbs}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            'primary-dark': '#07162C',
            'primary': '#0F294A',
            'primary-light': '#1E3E62',
            'secondary': '#E65C00',
            'secondary-light': '#FF7A1A',
            'accent': '#FFB300',
            'accent-light': '#FFCA28',
            'whatsapp': '#25D366',
            'whatsapp-dark': '#128C7E',
            'cream': '#FAF8F5',
            'charcoal': '#1F2937',
            'light-bg': '#F4F6F9'
          },
          fontFamily: {
            display: ['Poppins', 'sans-serif'],
            sans: ['Inter', 'sans-serif']
          }
        }
      }
    }
  </script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link rel="stylesheet" href="/css/style.css">
  <script type="application/ld+json">${schemaJson}</script>
</head>
<body class="min-h-screen flex flex-col bg-slate-50 text-charcoal font-sans">

  <!-- Announcement Bar -->
  <div class="bg-primary text-white text-xs py-2 px-4 border-b border-white/10">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-4">
      <div class="flex items-center space-x-2 font-medium">
        <span class="inline-block w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
        <span>24/7 Taxi Booking Available in Ujjain &amp; Indore</span>
      </div>
      <div class="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1 sm:gap-x-4">
        <div class="inline-flex items-center space-x-1.5 font-bold text-accent">
          <i data-lucide="phone" class="h-3 w-3 mr-0.5 text-accent shrink-0"></i>
          <a href="tel:+918269743434" class="hover:underline">8269743434</a>
          <span class="text-white/40 font-normal px-0.5">|</span>
          <a href="tel:+917898328181" class="hover:underline">7898328181</a>
        </div>
        <span class="hidden sm:inline text-gray-400">|</span>
        <span class="text-[10px] uppercase font-bold tracking-wider text-secondary-light whitespace-nowrap">Open 24 Hours, 7 Days a Week</span>
      </div>
    </div>
  </div>

  <!-- Navbar -->
  <header id="navbar" class="sticky top-0 z-50 transition-all duration-300 bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-150 py-3">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      <a href="/" class="flex items-center space-x-2 shrink-0">
        <img src="/images/logo.png" alt="Ananya Express" class="h-10 w-10 sm:h-11 sm:w-11 object-contain rounded-lg bg-white p-0.5 shadow-sm border border-gray-150" />
        <div>
          <span class="text-base font-extrabold tracking-tight text-primary font-display block leading-none">Ananya</span>
          <span class="text-[9px] font-bold uppercase tracking-widest text-secondary block mt-0.5">Express</span>
        </div>
      </a>
      <nav class="hidden lg:flex space-x-5 items-center">
        <a href="/" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Home</a>
        <a href="/fleet" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Our Fleet</a>
        <a href="/packages" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Tour Packages</a>
        <a href="/blog" class="text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Travel Blog</a>
        <a href="/#contact" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Contact</a>
      </nav>
      <div class="hidden lg:flex items-center space-x-3 shrink-0">
        <a href="tel:+918269743434" class="flex items-center text-primary hover:text-secondary font-bold text-xs transition-colors">
          <i data-lucide="phone" class="h-3.5 w-3.5 mr-1 text-secondary"></i>
          <span>8269743434</span>
        </a>
        <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="bg-whatsapp hover:bg-whatsapp-dark text-white font-bold py-1.5 px-3.5 rounded-lg flex items-center shadow-sm text-xs transition-colors whitespace-nowrap">
          <i data-lucide="message-circle" class="h-3.5 w-3.5 mr-1.5"></i>
          <span>WhatsApp</span>
        </a>
        <button onclick="openBookingModal()" class="bg-secondary hover:bg-secondary-light text-white font-bold py-1.5 px-4 rounded-lg shadow-sm text-xs transition-all hover:scale-105 cursor-pointer whitespace-nowrap">
          Book Now
        </button>
      </div>
      <div class="flex lg:hidden items-center space-x-2">
        <a href="tel:+918269743434" class="p-2 text-primary-light hover:text-secondary" aria-label="Call Ananya Express">
          <i data-lucide="phone" class="h-5 w-5"></i>
        </a>
        <button type="button" id="mobile-menu-btn" onclick="toggleMobileMenu()" class="p-2 rounded-md text-charcoal hover:text-primary hover:bg-light-bg focus:outline-none cursor-pointer" aria-label="Toggle menu">
          <i data-lucide="menu" class="h-6 w-6"></i>
        </button>
      </div>
    </div>
    <div id="mobile-menu" class="hidden lg:hidden bg-white border-t border-gray-100 shadow-inner px-4 pt-2 pb-6 space-y-3 absolute top-full left-0 w-full">
      <a href="/" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Home</a>
      <a href="/fleet" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Our Fleet</a>
      <a href="/packages" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Tour Packages</a>
      <a href="/blog" class="block px-3 py-2.5 rounded-md text-base font-semibold text-secondary bg-orange-50">Travel Blog</a>
      <a href="/#contact" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Contact</a>
    </div>
  </header>

  <!-- Main Article Container -->
  <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
    <nav aria-label="Breadcrumb" class="flex items-center space-x-2 text-xs text-gray-500 mb-5">
      <a href="/" class="hover:text-secondary">Home</a>
      <span>/</span>
      <a href="/blog" class="hover:text-secondary">Travel Blog</a>
      <span>/</span>
      <span class="text-primary font-semibold truncate">${escapeHtml(article.title)}</span>
    </nav>

    <article class="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-150 space-y-6">
      <div class="space-y-4 pb-6 border-b border-gray-100">
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-block bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase">${escapeHtml(article.category)}</span>
          <span class="inline-block bg-orange-50 text-secondary text-xs font-bold px-3 py-1 rounded-full">${escapeHtml(targetLocation)}</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-primary font-display leading-tight">${escapeHtml(article.title)}</h1>
        <div class="flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
          <div class="flex items-center"><i data-lucide="user" class="h-4 w-4 mr-1 text-secondary"></i><span>Written by: ${escapeHtml(article.author || 'Ananya Express Editorial')}</span></div>
          <div class="flex items-center"><i data-lucide="calendar" class="h-4 w-4 mr-1 text-secondary"></i><span>Published: ${escapeHtml(article.date)}</span></div>
          <div class="flex items-center"><i data-lucide="clock" class="h-4 w-4 mr-1 text-secondary"></i><span>${escapeHtml(article.readingTime || '6 min read')}</span></div>
        </div>
      </div>

      <div class="rounded-2xl overflow-hidden shadow-md max-h-[460px] bg-slate-100 border border-gray-150 mb-6">
        <img src="/${imgRel}" alt="${escapeHtml(article.imageAlt || article.title)}" decoding="async" class="w-full h-full object-cover" />
      </div>

      <div id="blog-content" class="text-charcoal text-sm sm:text-base leading-relaxed space-y-4 font-normal">
        ${article.content}
      </div>

      ${mapsBlock}

      <!-- Service Internal Links -->
      <div class="p-5 bg-slate-50 rounded-xl border border-gray-200 space-y-3">
        <h3 class="text-sm font-bold text-primary uppercase tracking-wider">Explore Dedicated ${escapeHtml(targetLocation)} Cab Services</h3>
        <div class="flex flex-wrap gap-2.5">${serviceLinksHtml}</div>
      </div>

      <!-- CTA Box -->
      <div class="bg-cream rounded-xl p-6 sm:p-7 border border-amber-200 mt-8 space-y-4 shadow-sm">
        <div class="flex items-center space-x-2 text-secondary font-bold text-xs uppercase tracking-wider">
          <i data-lucide="sparkles" class="h-4 w-4"></i>
          <span>Official 24/7 Travel Assistance in Ujjain &amp; Indore</span>
        </div>
        <h3 class="text-lg sm:text-xl font-bold text-primary font-display">Book a Clean AC Cab with Verified Chauffeurs</h3>
        <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Ananya Express offers punctual Ujjain local sightseeing, early morning 4:00 AM Mahakal Bhasma Aarti pickups, Indore Airport (IDR) transfers, Omkareshwar tours, and 12–17 seater Tempo Travellers.
        </p>
        <div class="flex flex-wrap gap-3 pt-2">
          <a href="tel:+918269743434" class="bg-primary hover:bg-primary-light text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center space-x-2 shadow">
            <i data-lucide="phone" class="h-4 w-4 text-accent"></i><span>Call: 8269743434</span>
          </a>
          <a href="tel:+917898328181" class="bg-primary-light hover:bg-primary text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center space-x-2">
            <i data-lucide="phone" class="h-4 w-4 text-accent"></i><span>Call: 7898328181</span>
          </a>
          <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="bg-whatsapp hover:bg-whatsapp-dark text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center space-x-2 shadow">
            <i data-lucide="message-circle" class="h-4 w-4"></i><span>Chat on WhatsApp</span>
          </a>
          <a href="/fleet" class="bg-white hover:bg-gray-50 text-primary border border-gray-200 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center space-x-1.5">
            <i data-lucide="car" class="h-4 w-4 text-secondary"></i><span>View Fleet</span>
          </a>
        </div>
      </div>

      <!-- Related Guides -->
      <div class="pt-8 border-t border-gray-200 mt-10">
        <h3 class="text-lg font-bold text-primary font-display mb-4 flex items-center">
          <i data-lucide="book-open" class="h-4 w-4 mr-2 text-secondary"></i>
          <span>Related Travel Guides &amp; Itineraries</span>
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${relatedHtml}</div>
      </div>
    </article>
  </main>

  <!-- Footer -->
  <footer class="bg-primary text-gray-300 pt-10 pb-24 md:pb-8 border-t-4 border-secondary text-xs text-gray-400 px-4">
    <div class="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
      <p>&copy; 2026 Ananya Express. All rights reserved. • 24/7 Helpline: 8269743434 | 7898328181 • <a href="${GBP_URL}" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">View Ananya Express on Google Maps</a></p>
      <div class="flex flex-wrap justify-center gap-4 shrink-0">
        <a href="/" class="hover:text-white">Home</a>
        <a href="/taxi-service-in-ujjain" class="hover:text-white">Ujjain Taxi</a>
        <a href="/taxi-service-in-indore" class="hover:text-white">Indore Taxi</a>
        <a href="/fleet" class="hover:text-white">Fleet</a>
        <a href="/packages" class="hover:text-white">Packages</a>
        <a href="/sitemap" class="hover:text-white">Sitemap</a>
      </div>
    </div>
  </footer>

  <!-- Booking Modal -->
  <div id="booking-modal" class="fixed inset-0 z-50 hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 relative border border-gray-100">
      <button type="button" onclick="closeBookingModal()" class="absolute top-4 right-4 text-gray-400 hover:text-charcoal p-1.5 rounded-lg cursor-pointer" aria-label="Close modal">
        <i data-lucide="x" class="h-5 w-5"></i>
      </button>
      <div class="text-center mb-6">
        <h3 class="text-xl font-bold text-primary font-display">Book Your Taxi</h3>
        <p class="text-xs text-gray-600 mt-1">Connect with our 24/7 team in Ujjain &amp; Indore for instant confirmation.</p>
      </div>
      <div class="space-y-3">
        <a href="tel:+918269743434" class="flex items-center justify-between p-4 bg-primary text-white rounded-xl">
          <span>Call 8269743434</span><span class="text-xs font-bold bg-white/10 px-3 py-1 rounded">Call Now</span>
        </a>
        <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between p-4 bg-whatsapp text-white rounded-xl">
          <span>WhatsApp Instant Quote</span><span class="text-xs font-bold bg-white/10 px-3 py-1 rounded">Chat Now</span>
        </a>
      </div>
    </div>
  </div>

  <script src="/js/booking.js"></script>
  <script>if (window.lucide) lucide.createIcons();</script>
</body>
</html>`;
}

module.exports = { renderBlogArticleHtml, toIsoDate, DOMAIN, GBP_URL };
