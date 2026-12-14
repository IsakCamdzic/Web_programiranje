// Jedna kartica novosti. Podatke dobija kroz props.
export default function NewsCard(props) {
  return (
    <div className="news-card">
      <img src={props.image} alt="" />
      <h3>{props.title}</h3>
      <p>{props.text}</p>
      <small>{props.date}</small>
    </div>
  );
}
