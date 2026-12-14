import { usefulLinks, news } from "../data.js";
import NewsCard from "../components/NewsCard.jsx";

export default function Home() {
  return (
    <div>
      <div className="hero">
        <img src="/images/hero.png" alt="Studenti IPI Akademije" />

        <div className="useful-links">
          <h3>Korisni linkovi</h3>
          {usefulLinks.map((link) => (
            <p key={link.url}>
              <a href={link.url} target="_blank">{link.name}</a>
            </p>
          ))}
        </div>
      </div>

      <h2>Novosti</h2>
      <div className="news-grid">
        {news.map((item) => (
          <NewsCard
            key={item.id}
            title={item.title}
            text={item.text}
            date={item.date}
            image={item.image}
          />
        ))}
      </div>
    </div>
  );
}
