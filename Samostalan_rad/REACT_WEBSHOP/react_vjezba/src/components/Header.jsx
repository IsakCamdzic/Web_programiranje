import { Store, Heart, Package, Moon, Sun, ShoppingCart } from "lucide-react"

export default function Header() {
    return (
        <header className="header">
            <div className="logo_naziv">
                <span className="logo">K</span>
                <p className="naziv">KeyCraft</p>
            </div>
            <div className="header_buttons">
                <button className="header_button">
                    <Store></Store>
                    Shop
                </button>
                <button className="header_button">
                    <Heart></Heart>
                    Saved
                </button>
                <button className="header_button">
                    <Package></Package>
                    Orders
                </button>
                <button className="header_button">
                    <ShoppingCart></ShoppingCart>
                    Cart
                </button>
                <button className="header_button theme">
                    <Sun></Sun>    
                </button>
            </div>
        </header>

    );
}