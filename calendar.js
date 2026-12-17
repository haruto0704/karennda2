const Calendar = (() => {
  const WEEKDAYS = ["日","月","火","水","木","金","土"];
  const pad = n => String(n).padStart(2,"0");
  const key = (y,m,d) => `${y}-${pad(m)}-${pad(d)}`;
  function render(year, container, onSelect) {
    container.innerHTML = "";
    const holidays = Holidays.getYear(year);
    const today = key(new Date().getFullYear(),new Date().getMonth()+1,new Date().getDate());
    for (let month=1; month<=12; month++) {
      const card = document.createElement("article");
      card.className = "month-card glass";
      const title = document.createElement("h3");
      title.className = "month-title";
      title.innerHTML = `<span>${month}月</span><small>${year}年</small>`;
      card.appendChild(title);
      const table = document.createElement("table");
      table.className = "month-table";
      const head = document.createElement("thead");
      const tr = document.createElement("tr");
      WEEKDAYS.forEach(w => { const th=document.createElement("th"); th.textContent=w; tr.appendChild(th); });
      head.appendChild(tr); table.appendChild(head);
      const body = document.createElement("tbody");
      const firstDay = new Date(year,month-1,1).getDay();
      const days = new Date(year,month,0).getDate();
      let day = 1;
      for (let week=0; week<6 && day<=days; week++) {
        const row=document.createElement("tr");
        for (let wd=0;wd<7;wd++) {
          const cell=document.createElement("td");
          if ((week===0 && wd<firstDay) || day>days) {
            const blank=document.createElement("span"); blank.className="day-button other"; blank.textContent=" "; cell.appendChild(blank);
          } else {
            const dateKey=key(year,month,day);
            const date=new Date(year,month-1,day);
            const holiday=holidays.get(dateKey);
            const event=Events.getDay(dateKey);
            const button=document.createElement("button");
            button.type="button"; button.className="day-button";
            if (wd===0) button.classList.add("sunday");
            if (wd===6) button.classList.add("saturday");
            if (holiday) button.classList.add("holiday");
            if (dateKey===today) button.classList.add("today");
            if (event.title || event.memo) {
              button.classList.add("has-event");

              const categoryClass = {
                "学校": "category-school",
                "運動": "category-sport",
                "プライベート": "category-private",
                "重要": "category-important",
                "その他": "category-other"
              };

              button.classList.add(
                categoryClass[event.category || "その他"]
            );
          }
            const number=document.createElement("span"); number.className="day-number"; number.textContent=day;
            const rokuyo=document.createElement("span"); rokuyo.className="rokuyo"; rokuyo.textContent=Rokuyo.get(date);
            button.append(number,rokuyo);
            const labelText = event.title || holiday || "";

            if (labelText) {
              const label = document.createElement("span");
              label.className = "mini-label";
              label.textContent = labelText;
              button.appendChild(label);
            }
            const moon=Moon.get(date);
            button.title=[holiday,event.title,event.memo,moon.phase,`月齢 ${moon.age}`].filter(Boolean).join(" / ");
            button.setAttribute("aria-label",`${year}年${month}月${day}日${holiday ? " "+holiday : ""}${event.title ? " 予定 "+event.title : ""}`);
            button.addEventListener("click",()=>onSelect(dateKey,date,holiday));
            cell.appendChild(button); day++;
          }
          row.appendChild(cell);
        }
        body.appendChild(row);
      }
      table.appendChild(body); card.appendChild(table); container.appendChild(card);
    }
  }
  return { render };
})();
