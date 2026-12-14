import { socialLinks } from "../data.js";

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="container">
        {socialLinks.map((link) => (
          <a key={link.name} href={link.url} target="_blank">
            {link.name}
          </a>
        ))}
      </div>
    </div>
  );
}
