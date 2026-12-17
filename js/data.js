/**
 * Ananya Express - Central Data Source
 */

const websiteSettings = {
  businessName: 'Ananya Express',
  tagline: 'Reliable Taxi & Tour Services in Ujjain & Indore',
  phone: '8269743434',
  whatsApp: '8269743434',
  email: 'ananyaexpress.8181@gmail.com',
  address: 'B3/270 Adarsh Nagar, Dewas Road, Landmark Near Nagziri Thana, Ujjain, Madhya Pradesh, India.',
  landmark: 'Near Nagziri Thana, Dewas Road, Ujjain',
  businessHours: 'Open 24 Hours, 7 Days a Week',
  heroHeading: 'Reliable Taxi & Tour Services in Ujjain & Indore',
  heroDescription: 'Book clean cars, professional chauffeurs, and customized travel services for local sightseeing, Mahakal Darshan, Indore Airport transfers, and outstation trips.',
  aboutText: 'Ananya Express provides dependable taxi, car rental, and tour services across Ujjain, Indore, Omkareshwar, and Madhya Pradesh from our head office in Ujjain. With professional drivers, clean vehicles, and 24-hour support, we help individuals, families, and groups travel safely and comfortably.',
  experienceYears: 10,
  tripsCompleted: 15000,
  fleetSize: 25,
  socialFacebook: 'https://facebook.com/ananyaexpress',
  socialInstagram: 'https://instagram.com/ananyaexpress',
  socialTwitter: 'https://twitter.com/ananyaexpress',
  googleMaps: 'https://share.google/eKSkWlv0mxRZNX9H1',
  whatsappDefaultMsg: 'Hello, I want to book a taxi in Ujjain. Please share the details.'
};

const vehicles = [
  {
    id: 'veh-1',
    name: 'Maruti Suzuki Dzire',
    category: 'Sedan',
    image: 'images/sedan.jpg',
    passengerCapacity: 4,
    luggageCapacity: 3,
    hasAc: true,
    fuelType: 'CNG/Petrol',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    description: 'Our top-rated sedan for swift, comfortable Ujjain city sightseeing, Mahakal temple darshan, and round-the-clock Indore Airport transfers.',
    features: ['Chilled Air Conditioning', 'Clean & Sanitized Interiors', 'Experienced Local Chauffeur', 'Mobile Charging Ports', 'Ample Boot Space']
  },
  {
    id: 'veh-2',
    name: 'Maruti Suzuki Ertiga',
    category: 'SUV',
    image: 'images/suv.jpg',
    passengerCapacity: 6,
    luggageCapacity: 4,
    hasAc: true,
    fuelType: 'Petrol/CNG',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    description: 'Spacious 6-passenger MUV/SUV perfect for family temple tours, Omkareshwar excursions, and airport transfers with luggage.',
    features: ['Dual AC Roof Blowers for All Rows', 'Flexible Reclining Seats', 'Professional Verified Chauffeur', 'High Ground Clearance', 'Smooth Highway Ride']
  },
  {
    id: 'veh-3',
    name: 'Toyota Innova Crysta',
    category: 'Premium SUV',
    image: 'images/premium_suv.jpg',
    passengerCapacity: 7,
    luggageCapacity: 4,
    hasAc: true,
    fuelType: 'Diesel',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    description: 'The premier luxury choice for highway trips and VIP pilgrimage. Ergonomic captain seats, superior suspension, and unmatched safety.',
    features: ['Plush Leather Captain Seats', 'Triple-Zone Climate AC', 'Superior Shock Absorption', 'Experienced Highway Chauffeur', 'Large Luggage Boot']
  },
  {
    id: 'veh-4',
    name: 'Force Traveller (Tempo Traveller)',
    category: 'Tempo Traveller',
    image: 'images/tempo.jpg',
    passengerCapacity: 14,
    luggageCapacity: 8,
    hasAc: true,
    fuelType: 'Diesel',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    description: '12 to 17 seater high-roof luxury Tempo Traveller with 2x1 pushback leatherette seats, standing cabin clearance, and overhead luggage racks.',
    features: ['2x1 Luxury Pushback Seats with Neck Rest', 'High Roof Standup Clearance', 'Powerful Dual AC', 'Spacious Center Aisle', 'Dedicated Tour Driver']
  },
  {
    id: 'veh-5',
    name: 'Force Urbania (Luxury Executive Van)',
    category: 'Luxury Van',
    image: 'images/urbania_side.jpg',
    passengerCapacity: 13,
    luggageCapacity: 8,
    hasAc: true,
    fuelType: 'Diesel',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    description: 'Next-generation luxury van designed with world-class European styling. Reclining contoured bucket seats, individual AC consoles, panoramic tinted windows, and car-like comfort.',
    features: ['Individual Aircraft-Style AC Louvers', 'Contoured Reclining Bucket Seats', 'Panoramic Sealed Windows', 'USB Fast Charger at Every Seat', 'Monocoque Smooth Suspension']
  }
];

const tourPackages = [
  {
    id: 'pkg-1',
    name: 'Mahakal Darshan & Ujjain Local Sightseeing',
    duration: '1 Day (8-10 Hours)',
    featuredImage: 'images/mahakal.jpg',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    placesCovered: [
      'Mahakaleshwar Temple',
      'Harsiddhi Temple',
      'Kal Bhairav Temple',
      'Ram Ghat & Shipra River',
      'Mangalnath Temple',
      'Sandipani Ashram',
      'Gadkalika & Bhartrihari Caves'
    ],
    inclusions: [
      'Private AC Cab for Entire Day',
      'Fuel & Chauffeur Charges',
      'Doorstep Hotel/Station Pick & Drop',
      'Local Sightseeing Guidance'
    ],
    exclusions: [
      'Toll & Parking Fees',
      'Temple VIP Entry / Bhasma Aarti Passes',
      'Meals & Personal Expenses'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Complete Ujjain Pilgrimage Tour',
        description: 'Start early morning with Mahakaleshwar Temple Darshan. Visit the divine Harsiddhi Shaktipeeth, unique Kal Bhairav temple, sacred Ram Ghat on Shipra river, Mangalnath temple, and historical Sandipani Ashram. Evening visit to the grand Mahakal Lok corridor before return.'
      }
    ]
  },
  {
    id: 'pkg-2',
    name: 'Ujjain & Omkareshwar Jyotirlinga Tour',
    duration: '2 Days / 1 Night',
    featuredImage: 'images/omkareshwar.jpg',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    placesCovered: [
      'Mahakaleshwar Jyotirlinga',
      'Kal Bhairav Temple',
      'Mahakal Lok Corridor',
      'Omkareshwar Jyotirlinga',
      'Mamleshwar Temple',
      'Narmada River Boat Ride'
    ],
    inclusions: [
      'AC Sedan/SUV for 2 Full Days',
      'Driver Allowance & Night Stay',
      'Fuel Charges',
      'All Sightseeing as per Itinerary'
    ],
    exclusions: [
      'Toll, State Tax & Parking',
      'Hotel Accommodation',
      'Temple Protocol / Boat Ride Tickets'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Ujjain Darshan & Mahakal Lok',
        description: 'Pick up from Ujjain Station/Hotel. Visit Mahakaleshwar Jyotirlinga, Harsiddhi, and Kal Bhairav. Spend a peaceful evening exploring the magnificently lit Mahakal Lok Corridor. Overnight in Ujjain.'
      },
      {
        day: 2,
        title: 'Omkareshwar Pilgrimage Excursion',
        description: 'Early morning scenic drive to Omkareshwar (140 km). Take a holy boat ride across the Narmada River to Mandhata Island. Offer prayers at Omkareshwar and Mamleshwar Jyotirlingas. Return to Ujjain/Indore in the evening.'
      }
    ]
  },
  {
    id: 'pkg-3',
    name: 'Ujjain - Maheshwar - Mandu Heritage Tour',
    duration: '3 Days / 2 Nights',
    featuredImage: 'images/maheshwar.jpg',
    pricingText: 'Contact Us for Pricing',
    quoteText: 'Get a Custom Quote',
    placesCovered: [
      'Ujjain Mahakal & Temples',
      'Maheshwar Ahilya Fort & Narmada Ghat',
      'Mandu Jahaz Mahal & Hindola Mahal',
      'Rani Roopmati Pavilion & Baz Bahadur Palace'
    ],
    inclusions: [
      'Dedicated AC Cab for 3 Days',
      'Fuel, Chauffeur Allowance & Highway Permits',
      'Sightseeing across Ujjain, Maheshwar & Mandu'
    ],
    exclusions: [
      'Monument Entry Fees & Camera Passes',
      'Hotel Stay & Meals',
      'Tolls & Parking'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Holy City Ujjain',
        description: 'Arrival, hotel check-in, and full day holy darshan of Mahakaleshwar, Kal Bhairav, and evening Aarti at Ram Ghat.'
      },
      {
        day: 2,
        title: 'Royal Maheshwar on Narmada',
        description: 'Drive to Maheshwar. Tour the magnificent Ahilya Fort, handloom Maheshwari saree weavers, and enjoy sunset boat ride on Narmada Ghats.'
      },
      {
        day: 3,
        title: 'Romantic Ruins of Mandu & Departure',
        description: 'Ascend to the fort city of Mandu. Marvel at Jahaz Mahal, Hindola Mahal, and the panoramic views from Rani Roopmati Pavilion. Evening drop at Indore Airport / Ujjain Station.'
      }
    ]
  }
];

const faqs = [
  {
    question: 'Is taxi service available 24 hours in Ujjain?',
    answer: 'Yes, Ananya Express provides 24/7 taxi booking services. You can call us at 8269743434 or message us on WhatsApp anytime.'
  },
  {
    question: 'How can I get taxi rates and customized package pricing?',
    answer: 'Simply click "Book Your Taxi" or "Get a Custom Quote" to connect with our team on Call or WhatsApp at 8269743434. We provide transparent, best-in-market custom quotes instantly based on your specific travel dates and vehicle preference.'
  },
  {
    question: 'Can you assist with Mahakal Darshan and Bhasma Aarti?',
    answer: 'We assist with seamless pickup/drop schedules, route navigation, and local guidance to ensure you reach on time for Bhasma Aarti (4:00 AM) or general darshan. Official darshan passes must be registered on the temple trust website.'
  },
  {
    question: 'Do you provide airport transfers to Indore (IDR) Airport?',
    answer: 'Yes, we provide round-the-clock airport pickup and drop services between Ujjain and Indore Devi Ahilyabai Holkar Airport with reliable service and verified drivers. Contact us for instant quotes.'
  },
  {
    question: 'Can I book a Tempo Traveller for family or group tours?',
    answer: 'Yes! We have comfortable 12 to 17-seater air-conditioned Tempo Travellers available for group pilgrimages, family functions, and outstation holiday tours.'
  }
];

const reviews = [
  {
    customerName: 'Amit Sharma',
    rating: 5,
    reviewText: 'Very professional service. The driver was polite, knew all the routes in Ujjain, and the Ertiga was clean. Highly recommended for family travel.',
    travelType: 'Ujjain Sightseeing',
    dateText: 'June 2026'
  },
  {
    customerName: 'Rajesh Patel',
    rating: 5,
    reviewText: 'Booked a one-way cab from Indore Airport to Ujjain. The cab arrived right on time. Smooth ride and very courteous driver.',
    travelType: 'Airport Transfer',
    dateText: 'May 2026'
  },
  {
    customerName: 'Pooja Verma',
    rating: 5,
    reviewText: 'Excellent service for Omkareshwar trip. The driver made sure we had a safe travel and helped us with local details. Will book again.',
    travelType: 'Outstation Travel',
    dateText: 'July 2026'
  }
];

const blogPosts = [
  {
    id: 'blog-1',
    slug: 'ujjain-sightseeing-guide',
    title: 'Complete Ujjain Sightseeing Guide: Top Places to Visit',
    date: 'June 2026',
    author: 'Ananya Travel Desk',
    readTime: '5 min read',
    image: 'images/mahakal_lok.jpg',
    excerpt: 'Ujjain is one of the most sacred pilgrimage centers in India. Discover must-visit temples including Mahakaleshwar, Kal Bhairav, and Harsiddhi.',
    content: `
      <p class="mb-4">Ujjain, located on the sacred banks of the Shipra River in Madhya Pradesh, is celebrated as one of the seven holy moksha-puris in India. Famous for the world-renowned Shri Mahakaleshwar Jyotirlinga, the city attracts millions of spiritual travelers and seekers every year.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">1. Shri Mahakaleshwar Temple & Mahakal Lok</h3>
      <p class="mb-4">The crown jewel of Ujjain, this temple houses the only south-facing (Dakshinmukhi) Jyotirlinga. The grand Mahakal Lok corridor features over 190 statues, mural walls depicting Shiv Leela, and tranquil lotus fountains illuminated beautifully at night.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">2. Kal Bhairav Temple</h3>
      <p class="mb-4">Famous for its unique tradition where devotees offer liquor to the presiding deity, Kal Bhairav is believed to be the guardian protector of Ujjain.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">3. Maa Harsiddhi Temple</h3>
      <p class="mb-4">One of the revered 51 Shaktipeethas where the elbow of Mata Sati fell. The twin lamp towers (Deepstambha) illuminated with hundreds of clay lamps at sunset are a mesmerizing sight.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">4. Ram Ghat & Evening Aarti</h3>
      <p class="mb-4">The oldest bathing ghat on the Shipra River. Experiencing the serene Shipra Aarti at dusk brings deep peace and spiritual rejuvenation.</p>
      
      <div class="bg-amber-50 border-l-4 border-secondary p-4 my-6 rounded-r-lg">
        <p class="font-semibold text-secondary">Travel Tip from Ananya Express:</p>
        <p class="text-sm text-gray-700 mt-1">Hire a local AC cab for the day to avoid parking bottlenecks in temple alleys. Call or WhatsApp 8269743434 to get a custom quote and plan your itinerary.</p>
      </div>
    `
  },
  {
    id: 'blog-2',
    slug: 'mahakal-darshan-guide',
    title: 'How to Plan Your Mahakaleshwar Jyotirlinga Darshan',
    date: 'May 2026',
    author: 'Ananya Travel Desk',
    readTime: '6 min read',
    image: 'images/temple_darshan.jpg',
    excerpt: 'Essential tips for booking Bhasma Aarti, VIP entry passes, dress code rules, and transportation for a smooth Mahakal Darshan experience.',
    content: `
      <p class="mb-4">Visiting the revered Mahakaleshwar Jyotirlinga is an uplifting experience. However, planning ahead is key to avoiding endless queues and confusion.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">Bhasma Aarti Registration</h3>
      <p class="mb-4">The world-famous Bhasma Aarti takes place between 4:00 AM and 6:00 AM daily. Online quota opens 3 months in advance on the official temple trust portal. Offline tokens are also distributed a day prior near the temple administration building.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">Dress Code Rules</h3>
      <p class="mb-4">For entering the sanctum sanctorum (Garbhagriha) during rituals, traditional attire is mandatory: unstitched Dhoti and Shola/Angavastra for men, and traditional Saree for women.</p>
      
      <h3 class="text-xl font-bold text-primary mt-6 mb-3">Sheeghra Darshan (VIP Passes)</h3>
      <p class="mb-4">If you are short on time, Sheeghra Darshan tickets are available online and at designated temple ticket counters, reducing wait times significantly.</p>
    `
  }
];

// Helper functions for easy querying
function getVehicleById(id) {
  return vehicles.find(v => v.id === id) || vehicles[0];
}

function getPackageById(id) {
  return tourPackages.find(p => p.id === id) || tourPackages[0];
}

function getBlogBySlug(slug) {
  return blogPosts.find(b => b.slug === slug) || blogPosts[0];
}
