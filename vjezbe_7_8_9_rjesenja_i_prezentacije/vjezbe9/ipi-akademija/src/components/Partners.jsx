import { partners } from "../data.js";

export default function Partners() {
  return (
    <section className="container">
      <h2>Saradnja</h2>
      <div className="partners">
        {partners.map((partner) => (
          <img key={partner.id} src={partner.image} alt="Partner" />
        ))}
      </div>
    </section>
  );
}
