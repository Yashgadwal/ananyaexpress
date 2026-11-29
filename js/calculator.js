/**
 * Ananya Express - Live Fare Estimate Calculator
 * Exact replica of FareCalculator.tsx logic from original website
 */

function initFareCalculator() {
  const tabOutstation = document.getElementById('calc-tab-outstation');
  const tabLocal = document.getElementById('calc-tab-local');
  if (!tabOutstation || !tabLocal) return;

  const outstationWrapper = document.getElementById('calc-outstation-type-wrapper');
  const btnOneWay = document.getElementById('calc-btn-oneway');
  const btnRound = document.getElementById('calc-btn-round');
  const vehicleSelect = document.getElementById('calc-vehicle');
  const distanceWrapper = document.getElementById('calc-distance-wrapper');
  const distanceSlider = document.getElementById('calc-distance-slider');
  const distanceVal = document.getElementById('calc-distance-val');
  const daysWrapper = document.getElementById('calc-days-wrapper');
  const daysInput = document.getElementById('calc-days');
  const checkToll = document.getElementById('calc-toll');
  const checkNight = document.getElementById('calc-night');

  // Outputs
  const elTotalFare = document.getElementById('calc-total-fare');
  const elBaseFare = document.getElementById('calc-base-fare');
  const elDriverAllowance = document.getElementById('calc-driver-allowance');
  const elRowDriver = document.getElementById('calc-row-driver');
  const elTollCharge = document.getElementById('calc-toll-charge');
  const elRowToll = document.getElementById('calc-row-toll');
  const elNightCharge = document.getElementById('calc-night-charge');
  const elRowNight = document.getElementById('calc-row-night');
  const elRuleMinKm = document.getElementById('calc-rule-minkm');
  const elRuleChargedKm = document.getElementById('calc-rule-chargedkm');
  const waBtn = document.getElementById('calc-wa-btn');

  let serviceType = 'Outstation';
  let tripType = 'Round Trip';

  tabOutstation.addEventListener('click', () => {
    serviceType = 'Outstation';
    tabOutstation.className = 'calc-tab py-2.5 px-4 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-primary text-white border-primary shadow-sm';
    tabLocal.className = 'calc-tab py-2.5 px-4 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-white text-charcoal border-gray-200 hover:bg-gray-50';
    outstationWrapper.classList.remove('hidden');
    distanceWrapper.classList.remove('hidden');
    if (tripType === 'Round Trip') {
      daysWrapper.classList.remove('hidden');
    }
    recalculate();
  });

  tabLocal.addEventListener('click', () => {
    serviceType = 'Local';
    tabLocal.className = 'calc-tab py-2.5 px-4 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-primary text-white border-primary shadow-sm';
    tabOutstation.className = 'calc-tab py-2.5 px-4 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-white text-charcoal border-gray-200 hover:bg-gray-50';
    outstationWrapper.classList.add('hidden');
    distanceWrapper.classList.add('hidden');
    daysWrapper.classList.add('hidden');
    recalculate();
  });

  btnOneWay.addEventListener('click', () => {
    tripType = 'One Way';
    btnOneWay.className = 'calc-subtab py-2 px-3 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-secondary text-white border-secondary shadow-sm';
    btnRound.className = 'calc-subtab py-2 px-3 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-white text-charcoal border-gray-200 hover:bg-gray-50';
    daysWrapper.classList.add('hidden');
    recalculate();
  });

  btnRound.addEventListener('click', () => {
    tripType = 'Round Trip';
    btnRound.className = 'calc-subtab py-2 px-3 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-secondary text-white border-secondary shadow-sm';
    btnOneWay.className = 'calc-subtab py-2 px-3 font-semibold text-xs sm:text-sm rounded-lg border transition-all bg-white text-charcoal border-gray-200 hover:bg-gray-50';
    daysWrapper.classList.remove('hidden');
    recalculate();
  });

  distanceSlider.addEventListener('input', () => {
    distanceVal.textContent = distanceSlider.value;
    recalculate();
  });

  daysInput.addEventListener('input', recalculate);
  vehicleSelect.addEventListener('change', recalculate);
  checkToll.addEventListener('change', recalculate);
  checkNight.addEventListener('change', recalculate);

  function recalculate() {
    const selectedOpt = vehicleSelect.options[vehicleSelect.selectedIndex];
    const localFare = parseFloat(selectedOpt.dataset.local) || 1800;
    const kmRate = parseFloat(selectedOpt.dataset.km) || 11;
    const driverRate = parseFloat(selectedOpt.dataset.allowance) || 300;
    const minKmRule = parseFloat(selectedOpt.dataset.minkm) || 250;
    const vehicleName = selectedOpt.textContent.split('(')[0].trim();

    const distance = parseInt(distanceSlider.value) || 150;
    const days = Math.max(1, parseInt(daysInput.value) || 1);
    const includeToll = checkToll.checked;
    const includeNight = checkNight.checked;

    let baseFare = 0;
    let driverAllowance = 0;
    let tollParking = 0;
    let nightCharge = 0;
    let chargedKms = distance;

    if (serviceType === 'Local') {
      baseFare = localFare;
      driverAllowance = 0;
      tollParking = includeToll ? 150 : 0;
      nightCharge = includeNight ? 250 : 0;
      elRuleMinKm.textContent = '8 Hours / 80 KMs local package';
      elRuleChargedKm.textContent = '80 km included';
      elRowDriver.classList.add('hidden');
    } else {
      elRowDriver.classList.remove('hidden');
      if (tripType === 'Round Trip') {
        const minKmsTotal = minKmRule * days;
        chargedKms = Math.max(distance, minKmsTotal);
        baseFare = chargedKms * kmRate;
        driverAllowance = driverRate * days;
        tollParking = includeToll ? 300 * days : 0;
        nightCharge = includeNight ? 250 * days : 0;
        elRuleMinKm.textContent = `${minKmRule} km/day × ${days} day(s) = ${minKmsTotal} km min`;
        elRuleChargedKm.textContent = `${chargedKms} km`;
      } else {
        chargedKms = distance;
        baseFare = chargedKms * kmRate;
        driverAllowance = driverRate;
        tollParking = includeToll ? 300 : 0;
        nightCharge = includeNight ? 250 : 0;
        elRuleMinKm.textContent = `One Way standard rate`;
        elRuleChargedKm.textContent = `${chargedKms} km`;
      }
    }

    elTotalFare.textContent = 'Get a Custom Quote';
    elBaseFare.textContent = 'Best Custom Rate';
    elDriverAllowance.textContent = serviceType === 'Local' ? 'N/A (Local Trip)' : 'Included in Quote';
    elTollCharge.textContent = includeToll ? 'Assistance Included' : 'Transparent Billing';
    elNightCharge.textContent = includeNight ? '24/7 Night Pickup' : 'Standard Daytime';

    const tripSummaryText = serviceType === 'Local' ? 'Local Sightseeing (8h/80km)' : `${tripType} (${distance} km, ${days} day${days > 1 ? 's' : ''})`;
    const waText = `Hello Ananya Express, I want to request a custom quote for a ${vehicleName} for ${tripSummaryText}. Please share the best pricing.`;
    waBtn.href = `https://wa.me/918269743434?text=${encodeURIComponent(waText)}`;
  }

  // Initial calculation run
  recalculate();
}

document.addEventListener('DOMContentLoaded', initFareCalculator);
