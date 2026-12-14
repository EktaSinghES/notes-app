// Browser code: loads, adds and deletes notes through the REST API.
const $ = id => document.getElementById(id);

function render(notes) {
  $('list').innerHTML = '';
  for (const n of notes) {
    const li = document.createElement('li');
    const p = document.createElement('p');
    p.textContent = n.text;
    const when = document.createElement('small');
    when.textContent = new Date(n.createdAt).toLocaleString();
    p.appendChild(when);
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = async () => { await fetch(`/api/notes/${n.id}`, { method: 'DELETE' }); load(); };
    li.append(p, del);
    $('list').appendChild(li);
  }
  $('empty').hidden = notes.length > 0;
  $('count').textContent = `${notes.length} note${notes.length === 1 ? '' : 's'}`;
}

async function load() {
  render(await (await fetch('/api/notes')).json());
}

$('form').onsubmit = async e => {
  e.preventDefault();
  const text = $('text').value.trim();
  if (!text) return;
  await fetch('/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
  $('text').value = '';
  load();
};

fetch('/health').then(r => r.json()).then(h => { $('status').textContent = `Storage: ${h.storage}`; }).catch(() => {});
load();
