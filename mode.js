/* 화면 모드: 다크와 화이트. 기기마다 따로 골라요. 첫 화면을 그리기 전에 읽어서 색이 번쩍이지 않아요 */
const MODE={get v(){return document.documentElement.dataset.theme||'dark'},show(v){document.documentElement.dataset.theme=v=='light'?'light':'dark';document.querySelector('meta[name=theme-color]')?.setAttribute('content',v=='light'?'#14264f':'#000000')},
 set(v){MODE.show(v);try{localStorage.setItem('duri-gagyebu.mode',MODE.v)}catch{}}};
try{MODE.show(localStorage.getItem('duri-gagyebu.mode'))}catch{MODE.show()}
