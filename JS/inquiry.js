const form = document.querySelector('#inquiry-form');
const services = [...form.querySelectorAll('input[name="services"]')];
const status = document.querySelector('#inquiry-status');
const entry = document.querySelector('#inquiry-entry');
const confirmation = document.querySelector('#inquiry-confirmation');
const confirmationTitle = document.querySelector('#inquiry-confirmation-title');
const state = form.elements.state;
const city = form.elements.city;
const eventDate = form.elements.date;
const cityChoices = document.querySelector('#inquiry-cities');
const servicesGroup = form.querySelector('.inquiry-services');
const fieldsToValidate = [...form.querySelectorAll('.inquiry-fields input, .inquiry-fields select[name], .inquiry-services, #inquiry-notes')];
const fieldErrors = new Map();
const touchedFields = new Set();
let attemptedSubmit = false;

for (const field of fieldsToValidate) {
  const error = document.createElement('span');
  error.className = 'inquiry-field-error';
  error.id = 'inquiry-error-' + (field.name || 'services');
  error.hidden = true;
  const container = field === servicesGroup ? servicesGroup : field.closest('label');
  if (container) container.append(error);
  else field.after(error);
  field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));
  fieldErrors.set(field, error);
}

const requiredMessages = {
  name: 'Please enter your name.',
  email: 'Please enter your email address.',
  phone: 'Please enter your phone number.',
  eventType: 'Please select an event type.',
  date: 'Please select your event date.',
  state: 'Please select a state.',
  city: 'Please enter your city.',
};

function getFieldError(field) {
  if (field === servicesGroup) {
    return services.some(input => input.checked) ? '' : 'Please select at least one service.';
  }
  if (field === city && city.disabled) return 'Please select a state first, then enter your city.';
  const validity = field.validity;
  if (validity.badInput) return 'Please enter a valid value.';
  if (field.required && !field.value.trim()) return requiredMessages[field.name] || 'This field is required.';
  if (validity.typeMismatch && field.name === 'email') return 'Please enter a valid email address.';
  if (validity.patternMismatch && field.name === 'phone') return 'Please enter a valid 10-digit US phone number';
  if (field === eventDate && validity.rangeUnderflow) return 'Please select today or a future date.';
  if (validity.rangeUnderflow || validity.rangeOverflow || validity.stepMismatch) {
    if (field.name === 'hours') return 'Enter at least 0.5 hours, in half-hour increments.';
    if (field.name === 'guests') return 'Enter a whole number from 1 to 100,000.';
  }
  return validity.valid ? '' : field.validationMessage;
}

function updateFieldError(field, validate) {
  const message = validate ? getFieldError(field) : '';
  const error = fieldErrors.get(field);
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !message;
}

function validationField(target) {
  return services.includes(target) ? servicesGroup : target;
}

function refreshField(field) {
  if (fieldErrors.has(field) && (attemptedSubmit || touchedFields.has(field))) {
    updateFieldError(field, true);
  }
}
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
  cityChoices.disabled = !places.length;
  const placeholder = state.value ? 'Choose from the list' : 'Select a state first';
  cityChoices.replaceChildren(new Option(placeholder, ''), ...places.map(place => new Option(place, place)));
  cityChoices.value = places.includes(city.value) ? city.value : '';
}

state.addEventListener('change', () => {
  updateCityChoices(true);
  refreshField(city);
});
cityChoices.addEventListener('change', () => {
  if (!cityChoices.value) return;
  city.value = cityChoices.value;
  city.dispatchEvent(new Event('input', { bubbles: true }));
});
city.addEventListener('input', () => {
  cityChoices.value = (inquiryCitiesByState[state.value] || []).includes(city.value) ? city.value : '';
});

function updateDateMinimum() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  eventDate.min = `${today.getFullYear()}-${month}-${day}`;
}

updateCityChoices(false);
updateDateMinimum();
eventDate.addEventListener('focus', updateDateMinimum);
window.addEventListener('pageshow', () => {
  updateCityChoices(false);
  updateDateMinimum();
});

const submitButton = form.querySelector('button[type="submit"]');
form.noValidate = true;
submitButton.disabled = false;

function showStatus(message, state) {
  status.textContent = message;
  status.dataset.state = state;
}

form.addEventListener('focusout', event => {
  const field = validationField(event.target);
  if (!fieldErrors.has(field) || (field === servicesGroup && field.contains(event.relatedTarget))) return;
  touchedFields.add(field);
  updateFieldError(field, true);
});

form.addEventListener('input', event => {
  refreshField(validationField(event.target));
  if (!submitButton.disabled) showStatus('', '');
});

form.addEventListener('change', event => refreshField(validationField(event.target)));

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  updateDateMinimum();
  attemptedSubmit = true;
  const invalidFields = fieldsToValidate.filter(field => !updateFieldError(field, true));
  if (invalidFields.length) {
    showStatus('Please correct the highlighted fields and try again.', 'error');
    const first = invalidFields[0];
    (first === servicesGroup ? services[0] : first).focus();
    return;
  }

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
    attemptedSubmit = false;
    touchedFields.clear();
    fieldsToValidate.forEach(field => updateFieldError(field, false));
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
