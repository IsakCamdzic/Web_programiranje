import { Link, NavLink } from "react-router";

export default function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/">
          <img className="logo" src="/images/logo.png" alt="IPI Akademija" />
        </Link>

        {/* NavLink sam doda klasu "active" linku otvorene stranice */}
        <nav className="nav">
          <NavLink to="/" end>Početna</NavLink>
          <NavLink to="/nastava">Nastava</NavLink>
          <NavLink to="/kontakt">Kontakt</NavLink>
        </nav>
      </div>
    </header>
  );
}
