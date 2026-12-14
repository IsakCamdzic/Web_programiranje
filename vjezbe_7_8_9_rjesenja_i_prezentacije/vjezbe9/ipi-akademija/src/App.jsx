import { Routes, Route } from "react-router";
import TopBar from "./components/TopBar.jsx";
import Header from "./components/Header.jsx";
import CtaBanner from "./components/CtaBanner.jsx";
import Partners from "./components/Partners.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Nastava from "./pages/Nastava.jsx";
import Kontakt from "./pages/Kontakt.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <div>
      {/* ovo je isto na svim stranicama */}
      <TopBar />
      <Header />

      {/* ovaj dio se mijenja zavisno od adrese */}
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nastava" element={<Nastava />} />
          <Route path="/kontakt" element={<Kontakt />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* i ovo je isto na svim stranicama */}
      <CtaBanner />
      <Partners />
      <Footer />
    </div>
  );
}
