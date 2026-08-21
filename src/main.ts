import { createApp } from 'vue'
// 思源黑体（Noto Sans SC，简体中文版），本地打包无网络依赖
import '@fontsource/noto-sans-sc/400.css'
import '@fontsource/noto-sans-sc/600.css'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')
