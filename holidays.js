// 日本の祝日（基本ルールを計算。振替休日・国民の休日にも対応）
const Holidays = (() => {
  const nthWeekday = (year, month, weekday, nth) => {
    const first = new Date(year, month - 1, 1).getDay();
    return 1 + ((weekday - first + 7) % 7) + (nth - 1) * 7;
  };
  const vernal = y => Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
  const autumnal = y => Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
  function getYear(year) {
    const map = new Map();
    const add = (m,d,n) => map.set(`${year}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`, n);
    add(1,1,"元日"); add(2,11,"建国記念の日"); add(2,23,"天皇誕生日");
    add(3,vernal(year),"春分の日"); add(4,29,"昭和の日"); add(5,3,"憲法記念日");
    add(5,4,"みどりの日"); add(5,5,"こどもの日"); add(8,11,"山の日");
    add(11,3,"文化の日"); add(11,23,"勤労感謝の日");
    if (year >= 2000) add(1,nthWeekday(year,1,1,2),"成人の日");
    else add(1,15,"成人の日");
    if (year >= 2003) add(7,nthWeekday(year,7,1,3),"海の日"); else add(7,20,"海の日");
    if (year >= 2003) add(9,nthWeekday(year,9,1,3),"敬老の日"); else add(9,15,"敬老の日");
    if (year >= 2000) add(10,nthWeekday(year,10,1,2),"スポーツの日"); else add(10,10,"体育の日");
    add(9,autumnal(year),"秋分の日");
    // 2020・2021年の特例移動
    if (year === 2020) { map.delete(`${year}-07-20`); map.delete(`${year}-10-12`); add(7,23,"海の日"); add(7,24,"スポーツの日"); }
    if (year === 2021) { map.delete(`${year}-07-19`); map.delete(`${year}-10-11`); add(7,22,"海の日"); add(7,23,"スポーツの日"); }
    // 祝日が日曜なら次の平日を振替休日にする
    for (const [key, name] of [...map.entries()]) {
      const date = new Date(key + "T00:00:00");
      if (date.getDay() === 0) {
        let d = new Date(date); d.setDate(d.getDate()+1);
        while (map.has(Holidays.key(d))) d.setDate(d.getDate()+1);
        map.set(Holidays.key(d), "振替休日");
      }
    }
    // 祝日に挟まれた平日は国民の休日（現行制度の簡易対応）
    for (let m=1;m<=12;m++) {
      const days = new Date(year,m,0).getDate();
      for (let d=2;d<days;d++) {
        const key = `${year}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        if (map.has(key)) continue;
        const prev = new Date(year,m-1,d-1); const next = new Date(year,m-1,d+1);
        if (map.has(Holidays.key(prev)) && map.has(Holidays.key(next))) map.set(key,"国民の休日");
      }
    }
    return map;
  }
  function key(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
  return { getYear, key };
})();
