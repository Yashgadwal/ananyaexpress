/**
 * Ananya Express - Quick Booking & Contact Actions
 * Handles direct WhatsApp triggers, Call actions, and Booking Modal popup.
 */

const BOOKING_PHONE = '8269743434';

function openBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  } else {
    // Fallback if modal element not on page: trigger WhatsApp
    window.open(`https://wa.me/91${BOOKING_PHONE}?text=${encodeURIComponent('Hello, I want to book a taxi in Ujjain. Please share the details.')}`, '_blank');
  }
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) {
    menu.classList.toggle('hidden');
  }
}

function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu && !menu.classList.contains('hidden')) {
    menu.classList.add('hidden');
  }
}

// Close modal on Escape key or backdrop click
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeBookingModal();
    closeMobileMenu();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeBookingModal();
      }
    });
  }

  // Setup mobile menu link auto-closing
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('click', () => {
        closeMobileMenu();
      });
    });
  }
});

// Safe backward-compatible handler if any form exists
function initHeroBookingWidget() {
  const form = document.getElementById('hero-quick-form');
  if (!form) return;

  const tabButtons = document.querySelectorAll('.tab-trip-type');
  const inputTripType = document.getElementById('input-trip-type');
  const wrapperReturnDate = document.getElementById('wrapper-return-date');
  const errorMsg = document.getElementById('booking-error-msg');
  const btnWaSubmit = document.getElementById('btn-wa-submit');
  const formContent = document.getElementById('booking-form-content');
  const successBox = document.getElementById('booking-success-box');
  const refDisplay = document.getElementById('booking-ref-display');
  const btnReset = document.getElementById('btn-reset-form');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => {
        b.className = 'tab-trip-type px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all bg-light-bg text-charcoal hover:bg-gray-200';
      });
      btn.className = 'tab-trip-type px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all bg-primary text-white shadow-md';

      const type = btn.dataset.type;
      if (inputTripType) inputTripType.value = type;

      if (wrapperReturnDate) {
        if (type === 'Round Trip') {
          wrapperReturnDate.classList.remove('hidden');
        } else {
          wrapperReturnDate.classList.add('hidden');
        }
      }
    });
  });

  function validateForm() {
    const pickup = document.getElementById('pickup-location')?.value.trim();
    const destination = document.getElementById('destination-location')?.value.trim();
    const pickupDate = document.getElementById('pickup-date')?.value;
    const pickupTime = document.getElementById('pickup-time')?.value;
    const custName = document.getElementById('cust-name')?.value.trim();
    const custPhone = document.getElementById('cust-phone')?.value.trim();

    if (!pickup || !destination || !pickupDate || !pickupTime || !custName || !custPhone) {
      if (errorMsg) {
        errorMsg.textContent = 'Please fill in all required fields.';
        errorMsg.classList.remove('hidden');
      }
      return false;
    }

    const phoneClean = custPhone.replace(/[\s+-]/g, '');
    const phoneRegex = /^(\+?91)?[6-9]\d{9}$/;
    if (!phoneRegex.test(phoneClean)) {
      if (errorMsg) {
        errorMsg.textContent = 'Please enter a valid 10-digit Indian mobile number.';
        errorMsg.classList.remove('hidden');
      }
      return false;
    }

    if (errorMsg) errorMsg.classList.add('hidden');
    return true;
  }

  function handleBooking(isWhatsApp) {
    if (!validateForm()) return;

    const tripType = inputTripType ? inputTripType.value : 'Local';
    const pickup = document.getElementById('pickup-location').value.trim();
    const destination = document.getElementById('destination-location').value.trim();
    const pickupDate = document.getElementById('pickup-date').value;
    const pickupTime = document.getElementById('pickup-time').value;
    const returnDate = document.getElementById('return-date')?.value;
    const passengers = document.getElementById('passenger-count').value;
    const vehicle = document.getElementById('vehicle-choice').value;
    const custName = document.getElementById('cust-name').value.trim();
    const custPhone = document.getElementById('cust-phone').value.trim();
    const notes = document.getElementById('cust-notes')?.value.trim();

    const refCode = 'AE-' + Math.floor(10000 + Math.random() * 90000);

    if (isWhatsApp) {
      const returnText = (tripType === 'Round Trip' && returnDate) ? `\nReturn Date: ${returnDate}` : '';
      const notesText = notes ? `\nNotes: ${notes}` : '';
      const waMsg = `Hello, I want to book a taxi in Ujjain. Please share the details.\n\nTrip Type: ${tripType}\nPickup: ${pickup}\nDestination: ${destination}\nDate: ${pickupDate}\nTime: ${pickupTime}${returnText}\nPassengers: ${passengers}\nVehicle: ${vehicle}\nCustomer Name: ${custName}\nMobile: ${custPhone}${notesText}\nBooking Ref: ${refCode}`;
      const waUrl = `https://wa.me/91${BOOKING_PHONE}?text=${encodeURIComponent(waMsg)}`;
      window.open(waUrl, '_blank');
    }

    if (formContent && successBox && refDisplay) {
      refDisplay.textContent = refCode;
      formContent.classList.add('hidden');
      successBox.classList.remove('hidden');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleBooking(false);
  });

  if (btnWaSubmit) {
    btnWaSubmit.addEventListener('click', (e) => {
      e.preventDefault();
      handleBooking(true);
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      form.reset();
      if (errorMsg) errorMsg.classList.add('hidden');
      if (formContent && successBox) {
        successBox.classList.add('hidden');
        formContent.classList.remove('hidden');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', initHeroBookingWidget);
