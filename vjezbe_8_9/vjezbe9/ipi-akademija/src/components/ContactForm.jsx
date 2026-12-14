import { useState } from "react";

export default function ContactForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault(); // bez ovoga browser ponovo učita stranicu

    if (email === "" || message === "") {
      setError("Unesite e-mail i poruku.");
      return;
    }

    // pravi sajt bi ovdje poslao poruku serveru
    setSent(true);
  }

  if (sent) {
    return <p className="success">✅ Hvala na poruci! Javit ćemo vam se uskoro.</p>;
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>Kontakt forma</h3>
      <input
        type="email"
        placeholder="Vaš e-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <textarea
        rows="5"
        placeholder="Poruka"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <p className="error">{error}</p>
      <button className="btn" type="submit">Pošalji</button>
    </form>
  );
}
