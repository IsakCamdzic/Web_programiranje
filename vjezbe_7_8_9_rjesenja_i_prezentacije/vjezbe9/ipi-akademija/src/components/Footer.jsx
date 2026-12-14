import { contact } from "../data.js";

export default function Footer() {
  return (
    <footer className="footer">
      <p>{contact.address}</p>
      <p>{contact.phone} · {contact.email}</p>
      <p>© 2026 ipi-akademija.ba</p>
    </footer>
  );
}
