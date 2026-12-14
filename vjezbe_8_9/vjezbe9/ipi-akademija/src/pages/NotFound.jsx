import { Link } from "react-router";

export default function NotFound() {
  return (
    <div>
      <h1>404 – stranica ne postoji</h1>
      <Link to="/">Nazad na početnu</Link>
    </div>
  );
}
