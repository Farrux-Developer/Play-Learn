import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import '@/styles/global.css';
import { initQualitySampler } from '@/engine/quality';
import { hydrateProgressFromIdb } from '@/engine/store';
import { App } from './App';

initQualitySampler();
void hydrateProgressFromIdb();

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
}

const root = document.getElementById('app');
if (root) {
  render(<App />, root);
}
