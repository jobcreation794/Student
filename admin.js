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

async function loadStudents() {
  const students = await request('/api/students');
  document.getElementById('count').textContent = students.length;
  list.replaceChildren(...students.map((s) => {
    const row = document.createElement('tr');
    for (const value of [s.fullName, s.email, s.phone, s.gender, s.department]) {
      // textContent keeps typed text from running as HTML
      row.insertCell().textContent = value;
    }
    const button = document.createElement('button');
    button.textContent = 'Delete';
    button.onclick = async () => {
      if (!confirm(`Delete ${s.fullName}?`)) return;
      try {
        await request(`/api/students/${s._id}`, { method: 'DELETE' });
        await loadStudents();
      } catch (err) {
        show(err.message);
      }
    };
    row.insertCell().append(button);
    return row;
  }));
}

loadStudents().catch((err) => show(err.message));
