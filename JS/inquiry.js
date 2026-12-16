const form = document.querySelector('#inquiry-form');
const services = [...form.querySelectorAll('input[name="services"]')];
const status = document.querySelector('#inquiry-status');
const entry = document.querySelector('#inquiry-entry');
const confirmation = document.querySelector('#inquiry-confirmation');
const confirmationTitle = document.querySelector('#inquiry-confirmation-title');
const state = form.elements.state;
const city = form.elements.city;
const cityChoices = document.querySelector('#inquiry-cities');
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const emailLabels = {
  name: 'Name',
  email: 'email',
  phone: 'Phone',
  eventType: 'Event type',
  date: 'Event date',
  hours: 'Total service hours',
  state: 'State',
  city: 'City',
  venue: 'Venue',
  guests: 'Estimated guest count',
  budget: 'Estimated budget',
  services: 'Requested services',
  notes: 'Additional details',
};

function formatEmailFields(data) {
  const formatted = {
    ...data,
    date: new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
      .format(new Date(data.date + 'T00:00:00Z')),
    services: data.services.join(', '),
  };
  return Object.fromEntries(
    Object.entries(emailLabels)
      .filter(([field]) => formatted[field]?.trim())
      .map(([field, label]) => [label, formatted[field].trim()]),
  );
}

function updateCityChoices(resetCity) {
  if (resetCity) city.value = '';
  city.disabled = !state.value;
  city.placeholder = state.value ? 'Choose or type a city' : 'Select a state first';
  const places = inquiryCitiesByState[state.value] || [];
  cityChoices.replaceChildren(...places.map(place => new Option(place, place)));
}

state.addEventListener('change', () => updateCityChoices(true));
updateCityChoices(false);
window.addEventListener('pageshow', () => updateCityChoices(false));

function validateServices() {
  services[0].setCustomValidity(services.some(input => input.checked) ? '' : 'Select at least one service.');
}

validateServices();

const submitButton = form.querySelector('button[type="submit"]');
submitButton.disabled = false;

function showStatus(message, state) {
  status.textContent = message;
  status.dataset.state = state;
}

form.addEventListener('input', () => {
  validateServices();
  if (!submitButton.disabled) showStatus('', '');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled || !form.reportValidity()) return;

  const fields = new FormData(form);
  const data = Object.fromEntries(fields);
  data.state = state.selectedOptions[0].textContent.trim();
  data.services = fields.getAll('services');
  submitButton.disabled = true;
  form.setAttribute('aria-busy', 'true');
  showStatus('Sending your inquiry…', '');

  try {
    const response = await fetch(localPreview ? '/api/inquiry' : form.action, {
      method: 'POST',
      headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(localPreview ? data : formatEmailFields(data)),
    });
    const result = await response.json();
    if (!response.ok || (!localPreview && result.ok !== true)) {
      showStatus(localPreview && result.message
        ? result.message
        : 'We couldn’t send your inquiry. Please try again or contact us by phone or email.', 'error');
      return;
    }
    form.reset();
    updateCityChoices(true);
    validateServices();
    showStatus('', '');
    entry.hidden = true;
    confirmation.hidden = false;
    confirmationTitle.focus();
  } catch {
    showStatus('Online delivery is unavailable. Please call or email us.', 'error');
  } finally {
    form.removeAttribute('aria-busy');
    submitButton.disabled = false;
  }
});
