// 六曜の簡易表示。旧暦変換を行う正式な暦ではなく目安です。
const Rokuyo = (() => {
  const names = ["先勝","友引","先負","仏滅","大安","赤口"];
  const base = new Date(2024,0,1);
  function get(date) {
    const day = Math.floor((new Date(date.getFullYear(),date.getMonth(),date.getDate()) - base) / 86400000);
    return names[((day % 6) + 6) % 6];
  }
  return { get };
})();
