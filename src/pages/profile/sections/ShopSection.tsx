import { Link } from "react-router-dom";
import type { Product } from "../../Home";

interface ShopSectionProps {
    designs: Product[];
}

const ShopSection: React.FC<ShopSectionProps> = ({ designs }) => (
    <section className="designer-profile-panel">
        {designs.length === 0 ? (
            <div className="designer-profile-empty">
                <strong>No designs found</strong>
                <span>This designer has no matching designs yet.</span>
            </div>
        ) : (
            <>
                <p className="designer-profile-item-count">{designs.length} items</p>
                <div className="designer-profile-grid">
                    {designs.map((design) => {
                        const price = Number(design.price);
                        const hasValidPrice = Number.isFinite(price) && price >= 0;
                        const isForSale = hasValidPrice && price > 0;

                        return (
                            <Link
                                className="designer-profile-card"
                                key={design.id}
                                to={`/details/${design.id}`}
                            >
                                <div className="designer-profile-card-image">
                                    <img src={design.previewimg} alt={design.name} />
                                    {isForSale && (
                                        <span className="designer-profile-sale-badge">For sale</span>
                                    )}
                                </div>
                                <div className="designer-profile-card-info">
                                    <strong>{design.name}</strong>
                                    <span>{design.categories?.name || "Design"}</span>
                                    <span className="designer-profile-card-price">
                                        {!hasValidPrice
                                            ? "Price unavailable"
                                            : isForSale
                                              ? `GHS ${price.toFixed(2)}`
                                              : "Free"}
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </>
        )}
    </section>
);

export default ShopSection;
