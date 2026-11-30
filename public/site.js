const form = document.getElementById('contact');
if (form) {
  const english = document.documentElement.lang === 'en';
  const draft = document.getElementById('draft');
  const feedback = document.getElementById('feedback');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    draft.value = [
      (english ? 'Hello, I’d like a demo of CHAM.' : 'Bonjour, je souhaite une démonstration de CHAM.'),
      '',
      (english ? 'Name: ' : 'Nom : ') + fields.get('nom'),
      (english ? 'Email: ' : 'E-mail : ') + fields.get('email'),
      (english ? 'Property: ' : 'Établissement : ') + fields.get('hotel'),
      (english ? 'Number of rooms: ' : 'Nombre de chambres : ') + (fields.get('chambres') || (english ? 'to be confirmed' : 'à préciser')),
      (english ? 'Priority: ' : 'Priorité : ') + (fields.get('priorite') || (english ? 'to discuss' : 'à échanger ensemble'))
    ].join('\n');
    document.getElementById('draft-area').hidden = false;
    feedback.textContent = '';
    draft.focus();
  });
  document.getElementById('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      feedback.textContent = (english ? 'Request copied.' : 'Demande copiée.');
    } catch {
      draft.focus();
      draft.select();
      feedback.textContent = (english ? 'Your request is selected. You can copy it.' : 'Votre demande est sélectionnée. Vous pouvez la copier.');
    }
  });
}