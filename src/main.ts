import { mount } from 'svelte';
import App from './App.svelte';
import { settings } from './core/settings';
import { watchAppearance } from './ui/theme/applySettings';
import './ui/theme/base.css';

const target = document.getElementById('app');
if (!target) throw new Error('Falta el elemento #app');

watchAppearance(settings);

export default mount(App, { target });
