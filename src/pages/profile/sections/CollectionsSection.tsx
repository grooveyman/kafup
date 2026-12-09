import type { Product } from "../../Home";

interface DesignerCollection {
    id: string;
    name: string;
    thumbnail: string;
    designs: Product[];
}

interface CollectionsSectionProps {
    collections: DesignerCollection[];
    search: string;
}

const CollectionsSection: React.FC<CollectionsSectionProps> = ({ collections, search }) => {
    const query = search.trim().toLocaleLowerCase();
    const filteredCollections = collections.filter((collection) =>
        collection.name.toLocaleLowerCase().includes(query)
    );

    return (
        <section className="designer-profile-panel">
            {filteredCollections.length === 0 ? (
                <div className="designer-profile-empty">
                    <strong>No collections found</strong>
                    <span>
                        {query
                            ? "No collections match your search."
                            : "This designer has no collections yet."}
                    </span>
                </div>
            ) : (
                <>
                    <p className="designer-profile-item-count">
                        {filteredCollections.length} collections
                    </p>
                    <div className="designer-profile-grid">
                        {filteredCollections.map((collection) => (
                            <article className="designer-profile-card" key={collection.id}>
                                <div className="designer-profile-card-image">
                                    <img src={collection.thumbnail} alt={collection.name} />
                                </div>
                                <div className="designer-profile-card-info">
                                    <strong>{collection.name}</strong>
                                    <span>
                                        {collection.designs.length}{" "}
                                        {collection.designs.length === 1 ? "design" : "designs"}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
};

export default CollectionsSection;
