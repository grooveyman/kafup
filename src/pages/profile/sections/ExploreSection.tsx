import { PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../../Home";

interface ExploreSectionProps {
    designs: Product[];
    search: string;
}

const ExploreSection: React.FC<ExploreSectionProps> = ({ designs, search }) => {
    const query = search.trim().toLocaleLowerCase();
    const filteredDesigns = designs.filter((design) =>
        [design.name, design.categories?.name, design.collections?.name]
            .some((value) => value?.toLocaleLowerCase().includes(query))
    );

    return (
        <section className="designer-profile-panel">
            {filteredDesigns.length === 0 ? (
                <div className="designer-profile-empty">
                    <PackageOpen size={42} strokeWidth={1.8} aria-hidden="true" />
                    <strong>No free designs</strong>
                    <span>
                        {query
                            ? "No free designs match your search."
                            : "You have no free designs yet."}
                    </span>
                </div>
            ) : (
                <>
                    <p className="designer-profile-item-count">{filteredDesigns.length} designs</p>
                    <div className="designer-profile-grid">
                        {filteredDesigns.map((design) => (
                            <Link
                                className="designer-profile-card"
                                key={design.id}
                                to={`/details/${design.id}`}
                            >
                                <div className="designer-profile-card-image">
                                    <img src={design.previewimg} alt={design.name} />
                                </div>
                                <div className="designer-profile-card-info">
                                    <strong>{design.name}</strong>
                                    <span>{design.categories?.name || "Free design"}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
};

export default ExploreSection;
