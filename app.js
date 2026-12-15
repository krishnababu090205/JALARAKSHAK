const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const toast = (message) => {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => node.classList.remove('show'), 2800);
};

// All readings in this frontend are fixtures. Keep the demonstration label
// visible; a future IoT adapter can replace this module without changing UI.
const demoData = {
  mode: 'simulated',
  village: 'Alluru',
  resources: [
    { name: 'North Ridge Tank', type: 'Community tank', available: 72000, capacity: 100000, status: 'MEDIUM' },
    { name: 'Central Borewell', type: 'Borewell', available: 18200, capacity: 20000, status: 'FULL' },
    { name: 'School Rooftop', type: 'Rainwater tank', available: 2400, capacity: 10000, status: 'LOW' },
  ],
};
window.JalaRakshakDemo = demoData;

const numberFormat = new Intl.NumberFormat('en-IN');
$$('.count-up').forEach((element) => {
  const target = Number(element.dataset.target);
  const started = performance.now();
  const duration = 900;
  const tick = (now) => {
    const progress = Math.min((now - started) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = numberFormat.format(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

const sidebar = $('#sidebar');
$('#menu-toggle').addEventListener('click', () => sidebar.classList.toggle('open'));
$$('.nav-item[data-section]').forEach((link) => link.addEventListener('click', () => {
  $$('.nav-item').forEach((item) => item.classList.remove('active'));
  link.classList.add('active');
  const heading = link.textContent.trim().replace(/\d+$/, '').trim();
  $('#page-crumb').textContent = heading;
  sidebar.classList.remove('open');
}));
$$('[data-scroll]').forEach((button) => button.addEventListener('click', () => {
  const section = document.getElementById(button.dataset.scroll);
  section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

const savedTheme = localStorage.getItem('jala-theme');
if (savedTheme === 'light') document.body.classList.add('light-mode');
$('#theme-toggle').addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  localStorage.setItem('jala-theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
});

$('#dismiss-notice').addEventListener('click', () => $('.demo-notice').remove());
$('#motor-switch').addEventListener('click', (event) => {
  const button = event.currentTarget;
  button.classList.toggle('on');
  const running = button.classList.contains('on');
  $('#motor-state').innerHTML = `${running ? 'ON' : 'OFF'} <small>· manual demo</small>`;
  $('.motor-dot').style.background = running ? 'var(--green)' : '#708c8a';
  toast(`Demonstration pump motor ${running ? 'started' : 'stopped'}. No real pump is connected.`);
});

$('#chart-period').addEventListener('change', (event) => {
  const monthly = event.target.value === 'month';
  const chart = $('.usage-chart');
  const path = $('.chart-line', chart);
  const fill = $('.chart-fill', chart);
  const monthlyLine = 'M0,128 C55,112 85,86 130,99 S205,126 255,83 S325,98 370,66 S450,91 490,48 S560,74 600,40 S660,52 700,24';
  const weeklyLine = 'M0,108 C40,100 55,124 100,94 S160,83 200,100 S255,130 300,90 S365,55 400,83 S460,102 500,66 S565,73 600,49 S660,68 700,29';
  path.setAttribute('d', monthly ? monthlyLine : weeklyLine);
  fill.setAttribute('d', `${monthly ? monthlyLine : weeklyLine} V190 H0Z`);
  $('.chart-summary > strong').innerHTML = monthly ? '18,640 <small>L</small>' : '18,640 <small>L</small>';
  $('.chart-footer > span:first-child').textContent = monthly ? 'DAILY AVERAGE · LITRES (THIS MONTH)' : 'DAILY WATER USAGE · LITRES';
});

const reportDialog = $('#report-dialog');
const openReport = () => reportDialog.showModal();
$('#report-top').addEventListener('click', openReport);
$('#report-leak').addEventListener('click', openReport);
$('#issue-location').value = 'East field junction';
$('#submit-report').addEventListener('click', (event) => {
  event.preventDefault();
  const title = $('#issue-type').value;
  const location = $('#issue-location').value.trim();
  if (!location) return $('#issue-location').focus();
  const row = document.createElement('div');
  row.className = 'complaint-row';
  const avatar = document.createElement('span');
  avatar.className = 'complaint-avatar avatar-alt';
  avatar.textContent = 'YOU';
  const copy = document.createElement('div');
  const headline = document.createElement('strong');
  headline.textContent = `${title} reported`;
  const detail = document.createElement('small');
  detail.textContent = `Reported just now · ${location} · demonstration report`;
  copy.append(headline, detail);
  const status = document.createElement('span');
  status.className = 'complaint-status pending';
  status.textContent = 'IN REVIEW';
  row.append(avatar, copy, status);
  $('.complaints-panel').append(row);
  reportDialog.close();
  $('#issue-details').value = '';
  toast('Your demonstration report was added to community reports.');
});

const tankDialog = $('#tank-dialog');
$('#add-tank').addEventListener('click', () => tankDialog.showModal());
$('#submit-tank').addEventListener('click', (event) => {
  event.preventDefault();
  const name = $('#new-tank-name').value.trim();
  const capacity = Number($('#new-tank-capacity').value);
  if (!name || capacity < 1) return;
  const row = document.createElement('tr');
  const values = [name, 'Community tank', null, `${numberFormat.format(capacity)} L`, 'LOW', 'Just now'];
  const resourceCell = document.createElement('td');
  const resource = document.createElement('span');
  resource.className = 'table-resource';
  const icon = document.createElement('i');
  icon.className = 'table-icon tank-tint';
  icon.textContent = '▤';
  const resourceName = document.createElement('span');
  resourceName.textContent = name;
  resource.append(icon, resourceName);
  resourceCell.append(resource);
  row.append(resourceCell);
  row.insertAdjacentHTML('beforeend', '<td>Community tank</td>');
  const availability = document.createElement('td');
  availability.innerHTML = `<div class="table-progress"><i style="width:0%"></i></div><small>0 L</small>`;
  row.append(availability);
  const capacityCell = document.createElement('td');
  capacityCell.textContent = values[3];
  row.append(capacityCell);
  const statusCell = document.createElement('td');
  statusCell.innerHTML = '<span class="state-badge state-low"><i></i> LOW</span>';
  row.append(statusCell);
  const timeCell = document.createElement('td');
  timeCell.textContent = 'Just now ';
  const sample = document.createElement('small');
  sample.textContent = '(sample)';
  timeCell.append(sample);
  row.append(timeCell);
  $('#resource-table').append(row);
  demoData.resources.push({ name, type: 'Community tank', available: 0, capacity, status: 'LOW' });
  $('#resource-count').textContent = demoData.resources.length;
  tankDialog.close();
  $('#new-tank-name').value = '';
  $('#new-tank-capacity').value = '';
  toast(`${name} added as an empty sample tank.`);
});

$('#resource-table').addEventListener('click', (event) => {
  const cell = event.target.closest('td:nth-child(3)');
  if (!cell) return;
  const row = cell.closest('tr');
  const index = [...$('#resource-table').rows].indexOf(row);
  const resource = demoData.resources[index];
  if (!resource) return;
  const next = window.prompt(`Update sample availability for ${resource.name} (litres):`, String(resource.available));
  if (next === null) return;
  const available = Number(next);
  if (!Number.isFinite(available) || available < 0) return toast('Enter a valid non-negative water quantity.');
  resource.available = Math.min(available, resource.capacity);
  const percent = Math.round((resource.available / resource.capacity) * 100);
  resource.status = percent >= 80 ? 'FULL' : percent >= 35 ? 'MEDIUM' : 'LOW';
  cell.querySelector('.table-progress i').style.width = `${percent}%`;
  cell.querySelector('small').textContent = `${numberFormat.format(resource.available)} L`;
  const badge = row.querySelector('.state-badge');
  badge.className = `state-badge state-${resource.status.toLowerCase()}`;
  badge.innerHTML = `<i></i> ${resource.status}`;
  toast(`${resource.name} sample availability updated.`);
});

$$('.resolve-button').forEach((button) => button.addEventListener('click', () => {
  const row = button.closest('.complaint-row');
  row.querySelector('.complaint-status').className = 'complaint-status pending';
  row.querySelector('.complaint-status').textContent = 'RESOLVED';
  button.remove();
  toast('Complaint marked resolved in this demonstration.');
}));

// Highlight the section currently in view in the sidebar.
const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  const link = $(`.nav-item[data-section="${visible.target.id}"]`);
  if (!link) return;
  $$('.nav-item').forEach((item) => item.classList.remove('active'));
  link.classList.add('active');
  $('#page-crumb').textContent = link.textContent.trim().replace(/\d+$/, '').trim();
}, { rootMargin: '-18% 0px -68% 0px', threshold: [0, 0.1, 0.4] });
$$('#overview, #rainwater, #tanks, #agriculture, #leakage, #quality, #greywater, #village-map, #admin, #complaints').forEach((section) => sectionObserver.observe(section));
