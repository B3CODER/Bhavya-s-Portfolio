import './styles/base.css';
import './styles/loader-nav.css';
import './styles/hero.css';
import './styles/stack.css';
import './styles/experience.css';
import './styles/sections.css';
import './styles/projects.css';
import './styles/footer.css';

import { initScroll } from './js/scroll.js';
import { initCursor } from './js/cursor.js';
import { initRoom } from './js/room.js';
import { initStack } from './js/stack/stack.js';
import { initExperience } from './js/experience/experience.js';
import { initWork } from './js/work/work.js';
import { initFooter } from './js/footer.js';
import { initLoader } from './js/loader.js';
import { renderIcons } from './js/icons.js';

initScroll();
const cursor = initCursor();
const heroIntro = initRoom();
initStack();
initExperience();
initWork(cursor);
initFooter();
renderIcons();
initLoader(heroIntro); // starts last: when it finishes it plays the hero intro
document.body.classList.add('ready'); // styles are applied: reveal the page (see the inline style in index.html)
