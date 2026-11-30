const form = document.getElementById('contact');
if (form) {
  const english = document.documentElement.lang === 'en';
  const feedback = document.getElementById('feedback');
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const fields = new FormData(form);
    const payload = {
      name: fields.get('nom'),
      email: fields.get('email'),
      hotel: fields.get('hotel'),
      rooms: fields.get('chambres'),
      priority: fields.get('priorite'),
      website: fields.get('website'),
      language: english ? 'en' : 'fr',
    };

    submitButton.disabled = true;
    feedback.textContent = english ? 'Sending your request…' : 'Envoi de votre demande…';

    try {
      const response = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Request failed');

      feedback.textContent = english
        ? 'Thank you. Your demo request has been sent to the CHAM team.'
        : 'Merci. Votre demande de démonstration a bien été envoyée à l’équipe CHAM.';
      form.reset();
    } catch (error) {
      feedback.textContent = error.message || (english
        ? 'We could not send your request. Please try again.'
        : 'Votre demande n’a pas pu être envoyée. Veuillez réessayer.');
    } finally {
      submitButton.disabled = false;
    }
  });
}