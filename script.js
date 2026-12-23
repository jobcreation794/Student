const form = document.getElementById('form');
const list = document.getElementById('list');
const message = document.getElementById('message');

function show(text, ok) {
  message.textContent = text;
  message.style.color = ok ? 'green' : 'crimson';
}

async function request(url, options) {
  const res = await fetch(url, options);
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

form.onsubmit = async (event) => {
  event.preventDefault();
  try {
    await request('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    form.reset();
    show('Student registered successfully!', true);
  } catch (err) {
    show(err.message);
  }
};

