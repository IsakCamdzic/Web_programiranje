import { documents } from "../data.js";
import Calendar from "../components/Calendar.jsx";

export default function Nastava() {
  return (
    <div>
      <h1>Nastava</h1>
      <p>Ovdje možete pronaći korisne informacije i obavještenja vezana za nastavu.</p>

      <h2>Dokumenti</h2>
      <ul className="documents">
        {documents.map((doc) => (
          <li key={doc.id}>
            📄 <a href={doc.url} target="_blank">{doc.title}</a>
          </li>
        ))}
      </ul>

      <h2>Kalendar nastave 2026/27</h2>
      <Calendar />
    </div>
  );
}
