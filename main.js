document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const calendarGrid=$("calendarGrid"), yearInput=$("yearInput");
  let selectedDate=null, toastTimer=null;

  function toast(message) {
    const el=$("toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2300);
  }
  function setSaveStatus(state) {
    const el=$("saveStatus");
    if (state==="saved") { el.textContent="✓ 自動保存済み"; el.style.color="#32866b"; }
    else { el.textContent="⚠ 保存できません"; el.style.color="#d46b55"; }
  }
  Events.setChangeHandler(setSaveStatus);
  Events.load();

  let year=Events.getYear();
  yearInput.value=year;
  function render() {
    year=Number(yearInput.value);
    if (!Number.isInteger(year) || year<1900 || year>2100) return;
    Events.setYear(year);
    $("calendarHeading").textContent=`${year}年`;
    Calendar.render(year,calendarGrid,openDay);
  }
  function openDay(dateKey, date, holiday) {
  selectedDate = dateKey;

  const item = Events.getDay(dateKey);
  const moon = Moon.get(date);

  $("dialogDateTitle").textContent =
    `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

  $("eventTitle").value = item.title;
  $("eventCategory").value = item.category || "その他";
  $("eventMemo").value = item.memo;

  const memo = $("eventMemo");
  memo.value = item.memo;

  // メモの長さに合わせて入力欄を自動調整
  resizeMemo();

  $("dayInfo").textContent = [
    holiday || "",
    `六曜：${Rokuyo.get(date)}`,
    `${moon.phase}（月齢 ${moon.age}）`
  ].filter(Boolean).join("　｜　");

  $("dayDialog").showModal();

  // ダイアログ表示後にも高さを調整
  requestAnimationFrame(resizeMemo);
}

// 長文メモの入力欄を自動調整する
function resizeMemo() {
  const memo = $("eventMemo");

  if (!memo) return;

  memo.style.height = "auto";

  const maxHeight = window.innerHeight * 0.55;

  memo.style.height =
    Math.min(memo.scrollHeight, maxHeight) + "px";
}

// 入力するたびに高さを調整
$("eventMemo").addEventListener("input", resizeMemo);
  
function renderLists() {
  const birthdayList = $("birthdayList");
  const countdownList = $("countdownList");

  birthdayList.innerHTML = "";
  countdownList.innerHTML = "";

  // 今日の日付
  const now = new Date();
  const today = String(now.getMonth() + 1).padStart(2, "0") +
                "-" +
                String(now.getDate()).padStart(2, "0");

  // 誕生日を取得
  const birthdays = Events.list("birthdays");

  // 今日の誕生日を先頭にする
  birthdays.sort((a, b) => {
    const aToday = a.date.slice(5) === today;
    const bToday = b.date.slice(5) === today;

    if (aToday && !bToday) return -1;
    if (!aToday && bToday) return 1;

    return a.date.slice(5).localeCompare(b.date.slice(5));
  });

  const countdowns = Events.list("countdowns")
    .sort((a, b) => a.date.localeCompare(b.date));

  // 削除ボタン
  function createDeleteButton(item, type) {
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "削除";
    del.className = "birthday-delete";

    del.addEventListener("click", () => {
      Events.remove(type, item.id);
      renderLists();
      toast("削除して自動保存しました");
    });

    return del;
  }

  // 誕生日リスト
  if (!birthdays.length) {
    birthdayList.innerHTML =
      '<li class="empty">🎂 まだ誕生日が登録されていません。</li>';
  }

  birthdays.forEach(person => {
    const isToday = person.date.slice(5) === today;

    const li = document.createElement("li");
    li.className = "birthday-card";

    if (isToday) {
      li.classList.add("birthday-today");
    }

    const content = document.createElement("div");
    content.className = "birthday-content";

    const date = document.createElement("span");
    date.className = "birthday-date";
    date.textContent = person.date.slice(5).replace("-", "/");

    const info = document.createElement("div");
    info.className = "birthday-info";

    const name = document.createElement("strong");
    name.className = "birthday-name";
    name.textContent = person.name;

    const message = document.createElement("span");
    message.className = "birthday-message";

    if (isToday) {
      message.textContent = "";
    } else {
      message.textContent = "🎂 お誕生日";
    }

    info.append(name, message);
    content.append(date, info);

    if (isToday) {
      const todayBadge = document.createElement("span");
      todayBadge.className = "birthday-today-badge";
      todayBadge.textContent = "TODAY";
      content.appendChild(todayBadge);
    }

    li.append(content, createDeleteButton(person, "birthdays"));

    birthdayList.appendChild(li);
  });

  // カウントダウン（従来の機能を維持）
  if (!countdowns.length) {
    countdownList.innerHTML =
      '<li class="empty">まだ登録されていません。</li>';
  }

  countdowns.forEach(x => {
    const diff = Math.ceil(
      (new Date(x.date + "T00:00:00") -
      new Date(new Date().toDateString())) / 86400000
    );

    const remain = diff === 0
      ? "今日"
      : diff > 0
        ? `あと${diff}日`
        : `${Math.abs(diff)}日経過`;

    const li = document.createElement("li");
    const span = document.createElement("span");

    span.textContent = `${x.title}　${x.date}（${remain}）`;

    li.append(span, createDeleteButton(x, "countdowns"));
    countdownList.appendChild(li);
  });
}

  $("prevYear").addEventListener("click",()=>{yearInput.value=Math.max(1900,Number(yearInput.value)-1);render();});
  $("nextYear").addEventListener("click",()=>{yearInput.value=Math.min(2100,Number(yearInput.value)+1);render();});
  $("thisYear").addEventListener("click",()=>{yearInput.value=new Date().getFullYear();render();});
  yearInput.addEventListener("change",render);
  $("themeToggle").addEventListener("click",()=>{
    const dark=!document.body.classList.contains("dark");
    document.body.classList.toggle("dark",dark);
    Events.setTheme(dark?"dark":"light");
    $("themeToggle").textContent=dark?"☀️":"🌙";
  });
  $("dayForm").addEventListener("submit",event=>{
    event.preventDefault();
    if (selectedDate) Events.setDay(selectedDate,{title:$("eventTitle").value,memo:$("eventMemo").value});
    $("dayDialog").close(); render(); toast("予定を保存しました");
  });
  $("closeDialog").addEventListener("click",()=>$("dayDialog").close());
  $("deleteDay").addEventListener("click",()=>{
    if (selectedDate) {
  Events.setDay(selectedDate, {
    title: $("eventTitle").value,
    category: $("eventCategory").value,
    memo: $("eventMemo").value
  });
}
  });
  $("birthdayForm").addEventListener("submit",event=>{
    event.preventDefault();
    Events.add("birthdays",{name:$("birthdayName").value.trim(),date:$("birthdayDate").value});
    event.target.reset(); renderLists(); toast("誕生日を追加しました");
  });
  $("countdownForm").addEventListener("submit",event=>{
    event.preventDefault();
    Events.add("countdowns",{title:$("countdownTitle").value.trim(),date:$("countdownDate").value});
    event.target.reset(); renderLists(); toast("カウントダウンを追加しました");
  });
  $("exportData").addEventListener("click",()=>{Events.exportJSON();toast("バックアップファイルを保存しました");});
  $("importFile").addEventListener("change",async event=>{
    const file=event.target.files[0]; if (!file) return;
    try {
      if (!file.name.toLowerCase().endsWith(".json")) throw new Error("JSONファイルを選択してください。");
      if (!confirm("現在のカレンダーデータを、選択したバックアップの内容に置き換えます。よろしいですか？")) { event.target.value=""; return; }
      await Events.importJSON(file); render(); renderLists(); toast("バックアップを復元しました");
    } catch(error) { alert("読み込みに失敗しました。\n"+error.message); }
    event.target.value="";
  });

  const dark=Events.getTheme()==="dark";
  document.body.classList.toggle("dark",dark);
  $("themeToggle").textContent=dark?"☀️":"🌙";
  render(); renderLists();
});
