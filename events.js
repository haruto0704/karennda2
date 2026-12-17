// localStorageによる自動保存・自動復元とJSONバックアップ
const Events = (() => {
  const STORAGE_KEY = "myCalendarDataV2";
  const LEGACY_KEY = "myCalendarDataV1";
  const THEME_KEY = "myCalendarTheme";
  const YEAR_KEY = "myCalendarDisplayYear";
  const emptyData = () => ({ days: {}, birthdays: [], countdowns: [] });
  let data = emptyData();
  let onChange = () => {};

  function validDate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }
  function normalize(input) {
    if (!input || typeof input !== "object") throw new Error("バックアップの形式が正しくありません。");
    const result = emptyData();
    if (input.days && typeof input.days === "object" && !Array.isArray(input.days)) {
      for (const [date, item] of Object.entries(input.days)) {
        if (validDate(date) && item && typeof item === "object") {
          result.days[date] = {
            title: String(item.title || "").slice(0,80),
            memo: String(item.memo || "").slice(0,1000),
            category: ["学校", "運動", "プライベート", "重要", "その他"]
              .includes(item.category)
                ? item.category
                : "その他"
          };
        }
      }
    }
    if (Array.isArray(input.birthdays)) {
      result.birthdays = input.birthdays.filter(x => x && typeof x === "object" && typeof x.name === "string" && validDate(x.date))
        .map(x => ({ id: String(x.id || crypto.randomUUID()), name: x.name.slice(0,40), date:x.date }));
    }
    if (Array.isArray(input.countdowns)) {
      result.countdowns = input.countdowns.filter(x => x && typeof x === "object" && typeof x.title === "string" && validDate(x.date))
        .map(x => ({ id: String(x.id || crypto.randomUUID()), title:x.title.slice(0,60), date:x.date }));
    }
    return result;
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      onChange("saved");
    } catch (error) {
      onChange("error");
      console.error(error);
    }
  }
  function load() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) raw = localStorage.getItem(LEGACY_KEY);
      if (raw) data = normalize(JSON.parse(raw));
      save();
    } catch (error) {
      console.error("保存データを読み込めませんでした。", error);
      data = emptyData();
      onChange("error");
    }
  }
  function getDay(date) {return data.days[date] || {title: "",memo: "",category: "その他"};}
  function setDay(date, value) {
  if (!validDate(date)) return;

  const title = String(value.title || "").trim();
  const memo = String(value.memo || "").trim();

  const categories = [
    "学校",
    "運動",
    "プライベート",
    "重要",
    "その他"
  ];

  const category = categories.includes(value.category)
    ? value.category
    : "その他";

  if (!title && !memo) {
    delete data.days[date];
  } else {
    data.days[date] = {
      title,
      memo,
      category
    };
  }

  save();
}
  function removeDay(date) { delete data.days[date]; save(); }
  function list(type) { return [...data[type]]; }
  function add(type, item) {
    data[type].push({ id: crypto.randomUUID(), ...item });
    save();
  }
  function remove(type,id) { data[type] = data[type].filter(x => x.id !== id); save(); }
  function exportJSON() {
    const payload = { app:"My Calendar", version:2, exportedAt:new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `my-calendar-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  async function importJSON(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const imported = normalize(parsed.data || parsed);
    data = imported;
    save();
  }
  function setChangeHandler(fn) { onChange = fn; }
  function getTheme() { return localStorage.getItem(THEME_KEY) || "light"; }
  function setTheme(theme) { localStorage.setItem(THEME_KEY, theme); }
  function getYear() { return Number(localStorage.getItem(YEAR_KEY)) || new Date().getFullYear(); }
  function setYear(year) { localStorage.setItem(YEAR_KEY, String(year)); }
  return { load, getDay, setDay, removeDay, list, add, remove, exportJSON, importJSON, setChangeHandler, getTheme, setTheme, getYear, setYear };
})();
