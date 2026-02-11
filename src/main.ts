import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { monitorVConsole } from './tools/v-console.ts';

createApp(App).mount('#app')

monitorVConsole();
