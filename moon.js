// 平均朔望月から求める月齢・月相の概算です。
const Moon = (() => {
  const SYNODIC_MONTH = 29.530588;
  const KNOWN_NEW_MOON = Date.UTC(2000,0,6,18,14);
  function get(date) {
    const days = (Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) - KNOWN_NEW_MOON) / 86400000;
    const age = ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
    const phases = ["🌑 新月","🌒 三日月","🌓 上弦","🌔 十三夜","🌕 満月","🌖 寝待月","🌗 下弦","🌘 有明月"];
    const index = Math.floor(age / SYNODIC_MONTH * 8 + .5) % 8;
    return { age: age.toFixed(1), phase: phases[index] };
  }
  return { get };
})();
