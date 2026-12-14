import { Link } from "react-router";

export default function CtaBanner() {
  return (
    <section className="cta">
      <h2>Odluči se za kvalitet - biraj studij po mjeri poslodavca!</h2>
      <p>
        Trogodišnji studij (180 ECTS): Informacione tehnologije, Tržišne komunikacije,
        Savremeno poslovanje i informatički menadžment. Četverogodišnji studij (240 ECTS):
        Informatika i računarstvo.
      </p>
      <Link to="/kontakt" className="btn btn-white">Kontakt</Link>
    </section>
  );
}
