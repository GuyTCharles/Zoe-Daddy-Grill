'use strict';
const menus = {
  haitian: [['Griot', 'A Haitian favorite: richly seasoned pork.'], ['Tassot', 'Seasoned fried meat with bold island flavor.'], ['Diri djon djon', 'Fragrant rice with Haitian black mushrooms.'], ['Diri kole', 'Classic Haitian rice and beans.'], ['Haitian mac & cheese', 'Baked, comforting and ready to share.'], ['Your family favorites', 'Ask about a dish you’d love at your table.']],
  grill: [['Lamb chops', 'A flavorful centerpiece for your gathering.'], ['Salmon', 'A seafood favorite, tailored to your menu.'], ['Ribs', 'Big grill flavor for a table full of friends.'], ['Steak', 'Discuss cuts, preparation and portions.'], ['Grilled chicken', 'Versatile, crowd-friendly and full of flavor.'], ['Seafood', 'Ask about available seafood options.']],
  comfort: [['Wings', 'Party-ready bites. Ask about flavors.'], ['American mac & cheese', 'A creamy comfort-food classic.'], ['Chicken', 'Build your meal around a familiar favorite.'], ['American-style favorites', 'Share the dishes your crowd loves.'], ['Mix & match', 'Pair comfort classics with Caribbean sides.'], ['A menu for your people', 'Discuss kids’ preferences and dietary needs.']]
};
const menuTabs = [...document.querySelectorAll('[data-category]')];
function showMenu(tab) {
  menuTabs.forEach(button => { const active = button === tab; button.setAttribute('aria-selected', active); button.tabIndex = active ? 0 : -1; });
  const panel = document.querySelector('#menu-panel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.replaceChildren(...menus[tab.dataset.category].map(([title, description]) => {
    const article = document.createElement('article'); article.className = 'dish';
    const heading = document.createElement('h3'); heading.textContent = title;
    const paragraph = document.createElement('p'); paragraph.textContent = description;
    article.append(heading, paragraph); return article;
  }));
}
menuTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showMenu(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % menuTabs.length;
    if (event.key === 'ArrowLeft') next = (index + menuTabs.length - 1) % menuTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = menuTabs.length - 1;
    if (next !== undefined) { event.preventDefault(); menuTabs[next].focus(); showMenu(menuTabs[next]); }
  });
});
showMenu(menuTabs[0]);
const toggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#navigation');
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', open); navigation.classList.toggle('open', open); });
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { toggle.setAttribute('aria-expanded', false); navigation.classList.remove('open'); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('open')) { navigation.classList.remove('open'); toggle.setAttribute('aria-expanded', false); toggle.focus(); } });
let requestType = 'event';
const form = document.querySelector('#request-form');
const result = document.querySelector('#request-result');
const requestStatus = document.querySelector('#request-status');
function setRequestType(type) {
  requestType = type;
  document.querySelectorAll('[data-request]').forEach(button => button.setAttribute('aria-pressed', button.dataset.request === type));
  document.querySelector('#event-fields').hidden = type === 'food';
  document.querySelector('#service-options').hidden = type === 'food';
  const quantityLabel = document.querySelector('#quantity-label');
  quantityLabel.firstChild.textContent = type === 'food' ? 'Approximate servings' : 'Number of guests';
  form.hidden = false; result.hidden = true; requestStatus.textContent = '';
}
document.querySelectorAll('[data-request]').forEach(button => button.addEventListener('click', () => setRequestType(button.dataset.request)));
document.querySelectorAll('[data-path]').forEach(link => link.addEventListener('click', () => setRequestType(link.dataset.path)));
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const dateValue = data.get('date');
  const date = dateValue ? new Date(dateValue + 'T12:00:00').toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'}) : 'Flexible / to discuss';
  const lines = ['Hi Chef Stéph!', '', requestType === 'event' ? 'I’d like to discuss a private chef / catering experience.' : 'I’d like to ask about a food order.', '', `Name: ${data.get('name').trim()}`, `Reply to: ${data.get('contact').trim()}`, `Preferred date: ${date}`, `${requestType === 'event' ? 'Guests' : 'Approximate servings'}: ${data.get('quantity')}`];
  if (requestType === 'event') lines.push(`Occasion: ${data.get('occasion')}`, `Event area: ${data.get('area').trim() || 'To discuss'}`, `Services to discuss: ${data.getAll('services').join(', ') || 'To discuss'}`);
  lines.push('', 'Dishes, dietary needs, allergies and questions:', data.get('details').trim(), '', 'Please let me know about availability, pricing and next steps.');
  document.querySelector('#request-message').value = lines.join('\n');
  form.hidden = true; result.hidden = false;
  requestStatus.textContent = 'Preview created on this device. Your request has not been sent.';
  document.querySelector('#request-message').focus();
});
document.querySelector('#edit-request').addEventListener('click', () => { result.hidden = true; form.hidden = false; requestStatus.textContent = ''; form.elements.name.focus(); });
document.querySelector('#copy-request').addEventListener('click', async () => {
  const message = document.querySelector('#request-message');
  try { await navigator.clipboard.writeText(message.value); requestStatus.textContent = 'Copied! Your request has not been sent. Paste it into a message when the chef’s contact method is available.'; }
  catch { message.focus(); message.select(); requestStatus.textContent = 'Select and copy the message above using your device’s copy command. Your request has not been sent.'; }
});
document.querySelector('#year').textContent = new Date().getFullYear();
