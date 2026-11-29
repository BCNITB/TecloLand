import { mount } from 'svelte';
import App from './App.svelte';
import './ui/theme/base.css';

const target = document.getElementById('app');
if (!target) throw new Error('Falta el elemento #app');

export default mount(App, { target });
