import { Studio, Sound } from './studio.js';
import { createLilies } from './lilies.js';
import { createMango } from './mango.js';
import { createWaffles } from './waffles.js';
import { createMaggi } from './maggi.js';

const workshop = document.querySelector('#workshop');
const copyHost = document.querySelector('.workshop-copy');
const sceneCaption = document.querySelector('#scene-caption');
const letter = document.querySelector('#letter');
const factories = {lilies: createLilies, mango: createMango, waffles: createWaffles, maggi: createMaggi};
const titles = {lilies: 'Your tiny flower shop', mango: 'The khatta corner', waffles: 'Your waffle atelier', maggi: 'Our little Maggi kitchen'};
const sound = new Sound();
const studio = new Studio(document.querySelector('#scene'), sound);
const sessions = new Map();
const storageKey = 'a-little-world-picnic-v2';
let activeId = null;
let creations = {};
let origin = null;
let hugTimeout;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (saved && typeof saved === 'object') {
    for (const id of Object.keys(factories)) {
      if (typeof saved[id] === 'string' && saved[id].startsWith('data:image/webp;base64,') && saved[id].length < 180000) {
        creations[id] = saved[id];
      }
    }
  }
} catch { /* Browser-local saving is optional. The activities still work. */ }

function saveCreations() {
  try { localStorage.setItem(storageKey, JSON.stringify(creations)); } catch { /* Keep this session's creations in memory. */ }
}

function updatePicnic() {
  for (const id of Object.keys(factories)) {
    const card = document.querySelector('[data-activity="' + id + '"]');
    card.classList.toggle('is-complete', Boolean(creations[id]));
    card.setAttribute('aria-label', titles[id] + (creations[id] ? ', made with love. Play again' : '. Open activity'));
    const place = document.querySelector('[data-keepsake="' + id + '"]');
    if (creations[id]) {
      const image = document.createElement('img');
      image.src = creations[id];
      image.alt = 'Your creation from ' + titles[id].toLowerCase();
      place.replaceChildren(image);
      place.classList.add('filled');
    }
  }
  const count = Object.keys(creations).length;
  document.querySelector('#picnic-status').textContent = count === 4
    ? 'Everything’s here. Come sit with me.'
    : count ? count + ' of 4 little things made with love.' : 'Your creations will find a home here.';
  document.querySelector('#picnic-finale').hidden = count < 4;
}

function createView(session) {
  const view = document.createElement('div');
  view.innerHTML = '<div class="step-track" aria-label="Activity steps"></div><h2 id="workshop-title"></h2><p class="instruction"></p><div class="toolbox"></div><p class="feedback" aria-live="polite"></p><div class="workshop-actions"></div><p class="gesture-help"></p>';
  const elements = {
    steps: view.querySelector('.step-track'),
    title: view.querySelector('h2'),
    instruction: view.querySelector('.instruction'),
    toolbox: view.querySelector('.toolbox'),
    feedback: view.querySelector('.feedback'),
    actions: view.querySelector('.workshop-actions'),
    help: view.querySelector('.gesture-help'),
  };
  session.view = view;

  function actions(items) {
    elements.actions.replaceChildren();
    for (const item of items) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = item.secondary ? 'secondary' : 'primary';
      button.textContent = item.label;
      button.addEventListener('click', () => {
        sound.resume();
        item.action();
      });
      elements.actions.append(button);
    }
  }

  function caption(value) {
    session.caption = value;
    if (activeId === session.id) sceneCaption.textContent = value;
  }

  return {
    stage({title, instruction, steps, step, caption: sceneText = '', help = ''}) {
      elements.title.textContent = title;
      elements.instruction.textContent = instruction;
      elements.help.textContent = help;
      elements.feedback.textContent = '';
      elements.toolbox.replaceChildren();
      elements.actions.replaceChildren();
      elements.steps.replaceChildren();
      steps.forEach((label, index) => {
        const mark = document.createElement('span');
        mark.className = index === step ? 'current' : index < step ? 'done' : '';
        mark.setAttribute('aria-label', label + (index < step ? ', complete' : index === step ? ', current step' : ''));
        if (index === step) mark.setAttribute('aria-current', 'step');
        elements.steps.append(mark);
      });
      caption(sceneText);
      if (!studio.reducedMotion) view.animate([{opacity: .35, transform: 'translateY(6px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 260, easing: 'ease-out'});
    },
    tools(items, selected, choose) {
      elements.toolbox.replaceChildren();
      for (const item of items) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tool';
        button.setAttribute('aria-pressed', String(item.value === selected));
        if (item.swatch) {
          const swatch = document.createElement('span');
          swatch.className = 'swatch';
          swatch.style.backgroundColor = item.swatch;
          swatch.setAttribute('aria-hidden', 'true');
          button.append(swatch);
        }
        button.append(document.createTextNode(item.label));
        button.addEventListener('click', () => {
          elements.toolbox.querySelectorAll('button').forEach(tool => tool.setAttribute('aria-pressed', String(tool === button)));
          choose(item.value);
        });
        elements.toolbox.append(button);
      }
    },
    actions,
    caption,
    instruction(value) { elements.instruction.textContent = value; },
    help(value) { elements.help.textContent = value; },
    feedback(value) {
      if (elements.feedback.textContent !== value) elements.feedback.textContent = value;
    },
    complete(message, title, image = null, extra = []) {
      elements.title.textContent = title;
      elements.instruction.textContent = message;
      elements.feedback.textContent = '';
      elements.help.textContent = 'Your creation is waiting on our picnic blanket.';
      elements.toolbox.replaceChildren();
      elements.steps.querySelectorAll('span').forEach(mark => {
        mark.className = 'done';
        mark.setAttribute('aria-label', mark.getAttribute('aria-label').split(',')[0] + ', complete');
        mark.removeAttribute('aria-current');
      });
      creations[session.id] = image || studio.snapshot();
      saveCreations();
      updatePicnic();
      actions([
        {label: 'See our picnic', action: () => {
          workshop.close();
          document.querySelector('#picnic').scrollIntoView({behavior: studio.reducedMotion ? 'instant' : 'smooth', block: 'center'});
        }},
        ...extra,
        {label: 'Make another', secondary: true, action: () => openActivity(session.id, true)},
      ]);
    },
  };
}

function openActivity(id, restart = false) {
  studio.stop();
  activeId = id;
  if (restart) sessions.delete(id);
  let session = sessions.get(id);
  if (!session) {
    session = {id, caption: ''};
    const ui = createView(session);
    session.game = factories[id](studio, ui);
    sessions.set(id, session);
  }
  copyHost.replaceChildren(session.view);
  sceneCaption.textContent = session.caption;
  document.querySelector('#workshop-label').textContent = titles[id];
  document.querySelector('#scene').setAttribute('aria-label', titles[id] + '. Use touch gestures on this canvas, or the action buttons below.');
  if (!workshop.open) workshop.showModal();
  workshop.scrollTop = 0;
  studio.start(session.game);
}

for (const card of document.querySelectorAll('[data-activity]')) {
  card.addEventListener('click', () => {
    origin = card;
    openActivity(card.dataset.activity);
  });
}
document.querySelector('#restart').addEventListener('click', () => openActivity(activeId, true));
document.querySelector('#leave-workshop').addEventListener('click', () => workshop.close());
workshop.addEventListener('close', () => {
  if (workshop.open) return;
  studio.stop();
  activeId = null;
  origin?.focus({preventScroll: true});
});
workshop.addEventListener('click', event => {
  if (event.target === workshop) {
    const box = workshop.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) workshop.close();
  }
});
document.querySelectorAll('[data-letter]').forEach(button => button.addEventListener('click', () => letter.showModal()));
document.querySelector('#close-letter').addEventListener('click', () => letter.close());

document.querySelector('#sound').addEventListener('click', event => {
  sound.enabled = !sound.enabled;
  sound.resume();
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(sound.enabled));
  button.innerHTML = sound.enabled ? 'Sound on <span aria-hidden="true">♪</span>' : 'Sound off <span aria-hidden="true">♪</span>';
  sound.play('bloom');
});

document.querySelector('#hug').addEventListener('click', () => {
  clearTimeout(hugTimeout);
  const overlay = document.querySelector('#hug-overlay');
  overlay.hidden = true;
  requestAnimationFrame(() => {
    overlay.hidden = false;
    document.querySelector('#hug-message').textContent = 'Here. A little closer. Stay as long as you like. ♡';
    sound.play('bloom');
    hugTimeout = setTimeout(() => { overlay.hidden = true; }, studio.reducedMotion ? 900 : 3000);
  });
});

updatePicnic();
