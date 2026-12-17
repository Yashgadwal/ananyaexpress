const fs = require('fs');
const path = require('path');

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

function renderLocationPage(page) {
  const canonicalUrl = `${DOMAIN}/${page.slug}`;
  const ogImg = `${DOMAIN}/${page.image || 'images/ujjain_temple_hero_bg.jpg'}`;
  const waText = encodeURIComponent(page.whatsappMsg || `Hello Ananya Express, I want to enquire about ${page.h1}.`);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TaxiService',
        '@id': `${canonicalUrl}#service`,
        name: `${page.h1} - Ananya Express`,
        serviceType: page.serviceType,
        url: canonicalUrl,
        description: page.metaDescription,
        provider: {
          '@type': 'LocalBusiness',
          '@id': `${DOMAIN}/#business`,
          name: 'Ananya Express',
          telephone: '+91-8269743434',
          email: 'ananyaexpress.8181@gmail.com',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'B3/270 Adarsh Nagar, Dewas Road, Landmark Near Nagziri Thana',
            addressLocality: 'Ujjain',
            addressRegion: 'Madhya Pradesh',
            postalCode: '456010',
            addressCountry: 'IN'
          },
          hasMap: GBP_URL
        },
        areaServed: page.areasServed.map(name => ({ '@type': 'Place', name }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: page.breadcrumbLabel || page.h1, item: canonicalUrl }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const highlightsHtml = page.highlights.map(h => `
        <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
          <div class="w-10 h-10 rounded-xl bg-orange-50 text-secondary flex items-center justify-center mb-3">
            <i data-lucide="${h.icon}" class="h-5 w-5"></i>
          </div>
          <h3 class="text-base font-bold text-primary font-display mb-1.5">${h.title}</h3>
          <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">${h.desc}</p>
        </div>`).join('');

  const sectionsHtml = page.sections.map(sec => `
      <section class="space-y-4">
        <h2 class="text-2xl sm:text-3xl font-bold text-primary font-display">${sec.heading}</h2>
        ${sec.body}
      </section>`).join('\n');

  const faqsHtml = page.faqs.map(f => `
        <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 class="font-bold text-primary text-sm sm:text-base mb-2 font-display">${escapeHtml(f.q)}</h3>
          <p class="text-xs sm:text-sm text-gray-600 leading-relaxed pl-3 border-l-2 border-secondary">${f.a}</p>
        </div>`).join('');

  const relatedLinksHtml = page.relatedServices.map(link => `
        <a href="/${link.slug}" class="p-4 bg-white rounded-xl border border-gray-200 hover:border-secondary hover:shadow-md transition-all flex items-center justify-between group">
          <div>
            <span class="text-[10px] uppercase font-bold text-secondary tracking-wider block">${link.city}</span>
            <span class="text-sm font-bold text-primary group-hover:text-secondary transition-colors">${link.title}</span>
          </div>
          <i data-lucide="arrow-right" class="h-4 w-4 text-gray-400 group-hover:text-secondary group-hover:translate-x-0.5 transition-all"></i>
        </a>`).join('');

  const relatedBlogsHtml = (page.relatedBlogs || []).map(b => `
        <a href="/blog/${b.slug}" class="p-4 bg-slate-50 rounded-xl border border-gray-200 hover:border-secondary hover:bg-amber-50/40 transition-all block group">
          <span class="text-[10px] uppercase font-bold text-secondary block mb-1">${b.tag}</span>
          <span class="text-sm font-bold text-primary group-hover:text-secondary leading-snug block">${b.title}</span>
        </a>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="/images/logo.png">
  <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon">
  <link rel="apple-touch-icon" href="/images/logo.png">
  <title>${escapeHtml(page.seoTitle)}</title>
  <meta name="description" content="${escapeHtml(page.metaDescription)}">
  <meta name="robots" content="index, follow">
  <meta name="google-site-verification" content="XxfmS1PqkmHPZfAPhIsuRGFDsFguRjaO12SHqtmL7hQ" />
  <meta name="google-site-verification" content="RuHfr66to71oRhw3_8jxL91KCHNP18-kABLElhjb08k" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(page.seoTitle)}" />
  <meta property="og:description" content="${escapeHtml(page.metaDescription)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${ogImg}" />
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
  <link rel="stylesheet" href="/css/style.css">
  <script src="https://unpkg.com/lucide@latest"></script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
</head>
<body class="min-h-screen flex flex-col bg-slate-50 text-charcoal font-sans">

  <!-- Announcement Bar -->
  <div class="bg-primary text-white text-xs py-2 px-4 border-b border-white/10">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-4">
      <div class="flex items-center space-x-2 font-medium">
        <span class="inline-block w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
        <span>24/7 Taxi &amp; Tour Service Across Ujjain &amp; Indore</span>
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
        <img src="/images/logo.png" alt="Ananya Express Logo" class="h-10 w-10 sm:h-11 sm:w-11 object-contain rounded-lg bg-white p-0.5 shadow-sm border border-gray-150" />
        <div>
          <span class="text-base font-extrabold tracking-tight text-primary font-display block leading-none">Ananya</span>
          <span class="text-[9px] font-bold uppercase tracking-widest text-secondary block mt-0.5">Express</span>
        </div>
      </a>
      <nav class="hidden lg:flex space-x-5 items-center">
        <a href="/" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Home</a>
        <a href="/fleet" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Our Fleet</a>
        <a href="/packages" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Tour Packages</a>
        <a href="/blog" class="text-primary hover:text-secondary font-bold text-xs uppercase tracking-wider transition-colors">Travel Blog</a>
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
      <a href="/blog" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Travel Blog</a>
      <a href="/#contact" class="block px-3 py-2.5 rounded-md text-base font-semibold text-charcoal hover:bg-light-bg hover:text-primary">Contact</a>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="relative bg-primary text-white py-14 sm:py-20 overflow-hidden border-b-4 border-secondary">
    <div class="absolute inset-0 opacity-20">
      <img src="/${page.image || 'images/ujjain_temple_hero_bg.jpg'}" alt="${escapeHtml(page.imageAlt || page.h1)}" class="w-full h-full object-cover" />
    </div>
    <div class="absolute inset-0 bg-gradient-to-r from-primary-dark via-primary/90 to-primary/75"></div>
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" class="text-xs text-gray-300 mb-4 flex items-center space-x-2">
        <a href="/" class="hover:text-accent">Home</a>
        <span>/</span>
        <span class="text-accent font-semibold">${escapeHtml(page.breadcrumbLabel || page.h1)}</span>
      </nav>
      <div class="max-w-3xl space-y-4">
        <span class="inline-flex items-center space-x-1.5 bg-white/10 border border-white/15 text-accent text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          <i data-lucide="shield-check" class="h-3.5 w-3.5"></i>
          <span>${escapeHtml(page.badge)}</span>
        </span>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display leading-tight">${escapeHtml(page.h1)}</h1>
        <p class="text-sm sm:text-base text-gray-200 leading-relaxed font-light">${page.heroSubtitle}</p>
        <div class="flex flex-wrap gap-3 pt-2">
          <a href="tel:+918269743434" class="bg-secondary hover:bg-secondary-light text-white font-bold py-3 px-6 rounded-xl text-xs sm:text-sm shadow-lg flex items-center space-x-2 transition-all">
            <i data-lucide="phone-call" class="h-4 w-4 text-accent"></i>
            <span>Call 8269743434</span>
          </a>
          <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="bg-whatsapp hover:bg-whatsapp-dark text-white font-bold py-3 px-6 rounded-xl text-xs sm:text-sm shadow-lg flex items-center space-x-2 transition-all">
            <i data-lucide="message-circle" class="h-4 w-4"></i>
            <span>Get Instant WhatsApp Quote</span>
          </a>
          <button onclick="openBookingModal()" class="bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold py-3 px-5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer">
            Quick Booking Options
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Main Content -->
  <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 space-y-14">

    <!-- Key Highlights -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      ${highlightsHtml}
    </section>

    <!-- Detailed Editorial Sections -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-8 space-y-10 bg-white rounded-2xl p-6 sm:p-10 border border-gray-200 shadow-sm">
        ${sectionsHtml}

        <!-- Fleet Overview Box -->
        <section class="space-y-4 pt-4 border-t border-gray-100">
          <h2 class="text-2xl font-bold text-primary font-display">Available AC Fleet for ${escapeHtml(page.cityLabel)}</h2>
          <p class="text-sm sm:text-base text-gray-600 leading-relaxed">
            Every vehicle in the Ananya Express fleet is regularly serviced, GPS-monitored, and driven by experienced, polite chauffeurs familiar with Ujjain, Indore, and Madhya Pradesh highways.
          </p>
          <div class="overflow-x-auto">
            <table class="min-w-full text-xs sm:text-sm text-left border border-gray-200 rounded-xl overflow-hidden">
              <thead class="bg-primary text-white">
                <tr>
                  <th class="p-3">Vehicle Model</th>
                  <th class="p-3">Category</th>
                  <th class="p-3">Seating</th>
                  <th class="p-3">Best For</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 bg-white">
                <tr>
                  <td class="p-3 font-semibold"><a href="/vehicle-detail.html?id=veh-1" class="text-primary hover:text-secondary underline">Maruti Suzuki Dzire</a></td>
                  <td class="p-3">AC Sedan</td>
                  <td class="p-3">Up to 4 Pax</td>
                  <td class="p-3">Couples, solo flyers, local &amp; airport drops</td>
                </tr>
                <tr>
                  <td class="p-3 font-semibold"><a href="/vehicle-detail.html?id=veh-2" class="text-primary hover:text-secondary underline">Maruti Suzuki Ertiga</a></td>
                  <td class="p-3">Family SUV</td>
                  <td class="p-3">Up to 6 Pax</td>
                  <td class="p-3">Family darshan, airport luggage, Omkareshwar day trips</td>
                </tr>
                <tr>
                  <td class="p-3 font-semibold"><a href="/vehicle-detail.html?id=veh-3" class="text-primary hover:text-secondary underline">Toyota Innova Crysta</a></td>
                  <td class="p-3">Premium SUV</td>
                  <td class="p-3">Up to 7 Pax</td>
                  <td class="p-3">Senior citizens, corporate travel, long highway comfort</td>
                </tr>
                <tr>
                  <td class="p-3 font-semibold"><a href="/vehicle-detail.html?id=veh-4" class="text-primary hover:text-secondary underline">Force Tempo Traveller</a></td>
                  <td class="p-3">Group Van</td>
                  <td class="p-3">12–17 Pax</td>
                  <td class="p-3">Joint family yatras, wedding &amp; pilgrimage groups</td>
                </tr>
                <tr>
                  <td class="p-3 font-semibold"><a href="/vehicle-detail.html?id=veh-5" class="text-primary hover:text-secondary underline">Force Urbania</a></td>
                  <td class="p-3">Executive Van</td>
                  <td class="p-3">Up to 13 Pax</td>
                  <td class="p-3">VIP group tours, corporate delegations</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-xs text-gray-500">Compare full interior photos and specifications on our <a href="/fleet" class="text-secondary font-bold hover:underline">Fleet Page</a> or explore <a href="/packages" class="text-secondary font-bold hover:underline">Madhya Pradesh Tour Packages</a>.</p>
        </section>
      </div>

      <!-- Sticky Booking & Local Trust Sidebar -->
      <aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
        <div class="bg-primary text-white rounded-2xl p-6 shadow-xl space-y-4">
          <span class="text-[10px] uppercase font-bold tracking-wider text-accent block">24/7 Dispatch Desk</span>
          <h3 class="text-xl font-bold font-display">Book ${escapeHtml(page.breadcrumbLabel || page.h1)}</h3>
          <p class="text-xs text-gray-300 leading-relaxed">Share your pickup point, date, and passenger count for a clear, upfront custom quote with zero hidden charges.</p>
          <div class="space-y-2.5 pt-1">
            <a href="tel:+918269743434" class="w-full bg-secondary hover:bg-secondary-light text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors">
              <i data-lucide="phone" class="h-4 w-4 text-accent"></i>
              <span>Call 8269743434</span>
            </a>
            <a href="tel:+917898328181" class="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors">
              <i data-lucide="phone" class="h-4 w-4 text-accent"></i>
              <span>Alternate: 7898328181</span>
            </a>
            <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="w-full bg-whatsapp hover:bg-whatsapp-dark text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors">
              <i data-lucide="message-circle" class="h-4 w-4"></i>
              <span>WhatsApp Instant Quote</span>
            </a>
          </div>
          <div class="pt-4 border-t border-white/15 text-xs text-gray-300 space-y-2">
            <p class="font-semibold text-white">Head Office (Ujjain):</p>
            <p>B3/270 Adarsh Nagar, Dewas Road, Near Nagziri Thana, Ujjain, MP</p>
            <a href="${GBP_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center text-accent hover:underline font-bold pt-1">
              <i data-lucide="map-pin" class="h-3.5 w-3.5 mr-1"></i>
              <span>View Ananya Express on Google Maps</span>
            </a>
          </div>
        </div>

        ${relatedBlogsHtml ? `<div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
          <h3 class="text-base font-bold text-primary font-display">Helpful Travel Guides</h3>
          <div class="space-y-3">${relatedBlogsHtml}</div>
        </div>` : ''}
      </aside>
    </div>

    <!-- FAQs Section -->
    <section class="max-w-4xl space-y-5">
      <div>
        <span class="text-xs uppercase font-bold text-secondary tracking-wider block mb-1">Frequently Asked Questions</span>
        <h2 class="text-2xl sm:text-3xl font-bold text-primary font-display">FAQs About ${escapeHtml(page.breadcrumbLabel || page.h1)}</h2>
      </div>
      <div class="space-y-4">
        ${faqsHtml}
      </div>
    </section>

    <!-- Related Services Internal Linking -->
    <section class="space-y-5 pt-4 border-t border-gray-200">
      <h2 class="text-xl sm:text-2xl font-bold text-primary font-display">Explore More Ujjain &amp; Indore Taxi Services</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${relatedLinksHtml}
      </div>
    </section>

  </main>

  <!-- Footer -->
  <footer class="bg-primary text-gray-300 pt-12 pb-24 md:pb-10 border-t-4 border-secondary">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
      <div>
        <strong class="text-white">Ananya Express Tours &amp; Travels</strong> • B3/270 Adarsh Nagar, Dewas Road, Near Nagziri Thana, Ujjain, MP •
        <a href="${GBP_URL}" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">View Ananya Express on Google Maps</a>
      </div>
      <div class="flex flex-wrap gap-4">
        <a href="/" class="hover:text-white">Home</a>
        <a href="/fleet" class="hover:text-white">Fleet</a>
        <a href="/packages" class="hover:text-white">Packages</a>
        <a href="/blog" class="hover:text-white">Blog</a>
        <a href="/sitemap" class="hover:text-white">Sitemap</a>
      </div>
    </div>
  </footer>

  <!-- Sticky Mobile Bar -->
  <div class="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg grid grid-cols-3 md:hidden h-16">
    <a href="tel:+918269743434" class="flex flex-col items-center justify-center text-primary hover:text-secondary border-r border-gray-100">
      <i data-lucide="phone" class="h-5 w-5 text-secondary"></i>
      <span class="text-[10px] font-bold mt-1">Call Now</span>
    </a>
    <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="flex flex-col items-center justify-center text-whatsapp border-r border-gray-100">
      <i data-lucide="message-circle" class="h-5 w-5"></i>
      <span class="text-[10px] font-bold mt-1">WhatsApp</span>
    </a>
    <button onclick="openBookingModal()" class="flex flex-col items-center justify-center bg-secondary text-white cursor-pointer">
      <i data-lucide="calendar" class="h-5 w-5 text-accent"></i>
      <span class="text-[10px] font-bold mt-1">Book Taxi</span>
    </button>
  </div>

  <!-- Booking Modal -->
  <div id="booking-modal" class="fixed inset-0 z-50 hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 relative border border-gray-100">
      <button type="button" onclick="closeBookingModal()" class="absolute top-4 right-4 text-gray-400 hover:text-charcoal p-1.5 rounded-lg cursor-pointer" aria-label="Close modal">
        <i data-lucide="x" class="h-5 w-5"></i>
      </button>
      <div class="text-center mb-6">
        <div class="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-200">
          <i data-lucide="car" class="h-7 w-7 text-secondary"></i>
        </div>
        <h3 class="text-xl font-bold text-primary font-display">Book Your Taxi</h3>
        <p class="text-xs text-gray-600 mt-1">24/7 dispatch across Ujjain &amp; Indore for instant confirmation.</p>
      </div>
      <div class="space-y-3">
        <a href="tel:+918269743434" class="flex items-center justify-between p-4 bg-primary hover:bg-primary-light text-white rounded-xl transition-all shadow-md">
          <div><span class="text-xs text-gray-300 block">Call Directly</span><span class="text-sm font-bold">8269743434</span></div>
          <span class="text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-lg">Call Now</span>
        </a>
        <a href="https://wa.me/918269743434?text=${waText}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between p-4 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-xl transition-all shadow-md">
          <div><span class="text-xs text-green-100 block">WhatsApp Now</span><span class="text-sm font-bold">Instant Chat &amp; Quote</span></div>
          <span class="text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-lg">Chat Now</span>
        </a>
      </div>
    </div>
  </div>

  <script src="/js/booking.js"></script>
  <script>if (window.lucide) lucide.createIcons();</script>
</body>
</html>`;
}

module.exports = { renderLocationPage, DOMAIN, GBP_URL };
