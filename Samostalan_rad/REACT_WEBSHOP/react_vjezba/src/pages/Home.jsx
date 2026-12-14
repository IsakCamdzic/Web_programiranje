import { Copy, Sparkles, Truck, ShieldCheck, Search } from "lucide-react"
import { products } from "../data/data";
import { useState } from "react";

export default function Home() {

    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText("REACT20");
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    function ProductsLowToHigh() {
        const sorted = [...products].sort((a, b) => a.cijena - b.cijena);
    };

    return (
        <div className="home_page">
            <div className="promo">
                <div className="promo_text" onClick={handleCopy}>
                    <small><Sparkles className="promo_icon"></Sparkles> Use code <strong className="promo_code">REACT20</strong> for 20% off<Copy className="promo_icon"></Copy></small>
                    <h1>Precision tools for modern workspaces.</h1>
                    <p>Minimalist mechanical keyboards, reference audio, and aluminum desk essentisals engineered for deep focus.</p>
                </div>
                <div className="promo_pills">
                    <span className="shipping"><Truck className="truck"></Truck> Free shipping $150+</span>
                    <span className="warranty"> <ShieldCheck></ShieldCheck> 2-Year Warranty</span>
                </div>
            </div>

            <div className="main_search">
                <div className="search_container">
                    <Search></Search>
                    <input type="text" placeholder="Search keyboards, OLED, audio..."/>
                    <input type="checkbox" id="na_stanju" name="na_stanju"/>
                    <label htmlFor="na_stanju">In-Stock Only</label>
                    <select>
                        <option value="">Featured</option>
                        <option value="">Price: Low to High</option>
                        <option value="">Price: High to Low</option>
                        <option value="">Price: Hightest Rated</option>
                    </select>
                </div>
                <div className="category_buttons">
                    <button className="category active">All </button>
                    <button className="category">Keyboards</button>
                    <button className="category">Audio</button>
                    <button className="category">Displays</button>
                    <button className="category">Accessories</button>
                    <p>Showing 8 of 8</p> 
                </div>

                
            </div>
        </div>
    );
}