import { Copy, Sparkles, Truck, ShieldCheck, Search } from "lucide-react"
export default function Home() {
    return (
        <>
            <div className="promo">
                <div className="promo_text">
                    <small><Sparkles></Sparkles> Use code REACT20 for 20% off <Copy></Copy></small>
                    <h1>Precision tools for modern workspaces.</h1>
                    <p>Minimalist mechanical keyboards, reference audio, and aluminum desk essentisals engineered for deep focus.</p>
                </div>
                <div className="promo_pills">
                    <span><Truck></Truck> Free shipping $150+</span>
                    <span><ShieldCheck></ShieldCheck> 2-Year Warranty</span>
                </div>
            </div>

            <div className="main_search">
                <div className="search_container">
                    <Search></Search>
                    <input type="text" placeholder="Search keyboards, OLED, audio..."/>
                </div>

                
            </div>
        </>
    );
}