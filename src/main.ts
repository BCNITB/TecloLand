import { mount } from 'svelte';
import App from './App.svelte';
import { profiles } from './core/storage';
import { settings } from './core/settings';
import { followLocale, watchLocale } from './ui/theme/applyLocale';
import { watchAppearance } from './ui/theme/applySettings';
import './ui/theme/base.css';

const target = document.getElementById('app');
if (!target) throw new Error('Falta el elemento #app');

followLocale(settings);
watchLocale();
watchAppearance(settings);

// Si el navegador no responde, se empieza sin esperar a los datos guardados.
const LOAD_WAIT_MS = 1500;
await Promise.race([profiles.init(), new Promise((resolve) => setTimeout(resolve, LOAD_WAIT_MS))]);

export default mount(App, { target });
