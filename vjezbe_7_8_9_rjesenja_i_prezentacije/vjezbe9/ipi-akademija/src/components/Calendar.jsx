import { useState } from "react";
import { calendarPeriods } from "../data.js";

const monthNames = ["Januar", "Februar", "Mart", "April", "Maj", "Juni", "Juli",
  "August", "Septembar", "Oktobar", "Novembar", "Decembar"];

export default function Calendar() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(10); // mjeseci kreću od 0, pa je 10 = novembar

  function previousMonth() {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  }

  // koliko dana ima mjesec (dan 0 sljedećeg mjeseca = zadnji dan ovog mjeseca)
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // kojim danom počinje mjesec: getDay() daje 0 za nedjelju, 1 za ponedjeljak...
  let firstDay = new Date(year, month, 1).getDay();
  if (firstDay === 0) {
    firstDay = 7;
  }

  // napravimo listu polja: prvo prazna polja, pa dani 1, 2, 3...
  const cells = [];
  for (let i = 1; i < firstDay; i++) {
    cells.push(0);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  // boja dana: tražimo period u koji dan upada
  function getColor(day) {
    const date = year * 10000 + (month + 1) * 100 + day; // npr. 20261127
    const period = calendarPeriods.find((p) => date >= p.start && date <= p.end);
    if (period) {
      return period.color;
    }
    return "#f1f1f1";
  }

  return (
    <div className="calendar">
      <div className="calendar-top">
        <button className="btn" onClick={previousMonth}>‹</button>
        <strong>{monthNames[month]} {year}</strong>
        <button className="btn" onClick={nextMonth}>›</button>
      </div>

      <div className="calendar-grid">
        <b>Pon</b><b>Uto</b><b>Sri</b><b>Čet</b><b>Pet</b><b>Sub</b><b>Ned</b>
        {cells.map((day, index) => (
          <span key={index} style={{ background: day === 0 ? "none" : getColor(day) }}>
            {day === 0 ? "" : day}
          </span>
        ))}
      </div>

      <p className="legend">
        <span style={{ background: "#bcd0f7" }}>Nastava</span>
        <span style={{ background: "#fcd5a5" }}>Završni ispiti</span>
        <span style={{ background: "#f5b7b1" }}>Popravni ispiti</span>
        <span style={{ background: "#b7e4c7" }}>Ispitni rok</span>
      </p>
    </div>
  );
}
