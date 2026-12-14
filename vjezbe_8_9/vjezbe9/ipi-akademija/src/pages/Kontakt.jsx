import { contact, people } from "../data.js";
import ContactForm from "../components/ContactForm.jsx";

export default function Kontakt() {
  return (
    <div>
      <h1>Kontakt</h1>

      <div className="two-columns">
        <div>
          <p>📍 {contact.address}</p>
          <p>📞 {contact.phone}</p>
          <p>✉️ {contact.email}</p>
          <p>🕗 Radno vrijeme: {contact.hours}</p>

          {people.map((person) => (
            <div key={person.id} className="person">
              <strong>{person.role}</strong>
              <p>{person.name}</p>
              <p>{person.email}</p>
            </div>
          ))}
        </div>

        <ContactForm />
      </div>

      <h2>Naša lokacija</h2>
      <iframe
        className="map"
        title="Mapa"
        src="https://maps.google.com/maps?q=Kulina%20bana%202%2C%20Tuzla&z=16&output=embed"
      ></iframe>
    </div>
  );
}
