import { playStripes } from './stripes.js';

const root = document.documentElement;
const theme = document.querySelector('.theme');
const updateTheme = () => {
  const light = root.dataset.theme === 'light';
  theme.title = light ? 'Dark mode' : 'Light mode';
  theme.setAttribute('aria-label',theme.title);
  document.querySelector('meta[name=theme-color]').content = light ? '#f8f7f2' : '#101110';
};
theme.hidden = false;
updateTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('portfolio-theme',root.dataset.theme); } catch {}
  updateTheme();
});
const fonts = document.querySelector('.fonts');
if (root.hasAttribute('data-preview')) {
  fonts.hidden = false;
  const choose = font => {
    root.dataset.font = font;
    for (const button of fonts.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.font === font);
    }
  };
  choose(root.dataset.font || 'garamond');
  fonts.addEventListener('click', event => {
    const option = event.target.closest('button');
    if (!option) return;
    choose(option.dataset.font);
    try { localStorage.setItem(root.dataset.preview, option.dataset.font); } catch {}
    fonts.open = false;
    fonts.querySelector('summary').focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!fonts.contains(event.target)) fonts.open = false;
  });
  fonts.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      fonts.open = false;
      fonts.querySelector('summary').focus();
    }
  });
}

const eventSwitch = document.querySelector('.event-switch');
if (eventSwitch) {
  eventSwitch.hidden = false;
  const years = document.querySelector('.years');
  const sections = document.querySelectorAll('.event-list section');
  const [all,withSlides] = eventSwitch.querySelectorAll('button');
  function filterEvents(slidesOnly) {
    all.setAttribute('aria-pressed',!slidesOnly);
    withSlides.setAttribute('aria-pressed',slidesOnly);
    years.hidden = slidesOnly;
    for (const section of sections) {
      section.hidden = slidesOnly && !section.querySelector('.has-slides');
      for (const row of section.querySelectorAll('li')) {
        row.hidden = slidesOnly && !row.classList.contains('has-slides');
      }
    }
    if (location.hash) history.replaceState(null,'',location.pathname+location.search);
    if (eventSwitch.getBoundingClientRect().top < 38) window.scrollTo(0,0);
  }
  all.addEventListener('click',()=>filterEvents(false));
  withSlides.addEventListener('click',()=>filterEvents(true));
}

const printCV = document.querySelector('.print');
if (printCV) {
  printCV.hidden = false;
  printCV.addEventListener('click', () => window.print());
}

if (document.querySelector('#work')) {
  setupWork();
  playStripes(document.querySelector('#stripes'));
}

function setupWork() {
  const links = document.querySelectorAll('nav a[href^="#"]');
  const research = document.getElementById('research');
  const updateNav = () => {
    const showResearch = research.getBoundingClientRect().top <= innerHeight * .42;
    for (const a of links) {
      if ((a.hash === '#research') === showResearch) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  };
  updateNav();
  addEventListener('scroll', updateNav, {passive:true});
  const modal = document.getElementById('demo');
  const panel = document.getElementById('panel');
  for (const button of document.querySelectorAll('[data-demo]')) {
    button.addEventListener('click', () => {
      const key = button.dataset.demo;
      const title = document.createElement('h2');
      title.id = 'demo-title';
      title.textContent = button.querySelector('.project-title').textContent;
      panel.replaceChildren(title, document.getElementById(key).content.cloneNode(true));
      setupViews(panel);
      modal.showModal();
      modal.scrollTop = 0;
    });
  }
  modal.querySelector('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', () => {
    panel.replaceChildren();
  });
}

function setupViews(panel) {
  const image = panel.querySelector('.detail img');
  const alt = image.alt;
  const width = Number(image.getAttribute('width'));
  const height = Number(image.getAttribute('height'));
  const buttons = panel.querySelectorAll('[data-view]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      // Coordinates are pixels in the source capture. Keep its aspect ratio at every size.
      const [x, y, span] = button.dataset.view.split(' ').map(Number);
      image.style.transform = `scale(${width / span}) translate(${-100*x/width}%, ${-100*y/height}%)`;
      image.alt = span === width ? alt : button.textContent;
      for (const view of buttons) view.setAttribute('aria-pressed', view === button);
    });
  }
}
