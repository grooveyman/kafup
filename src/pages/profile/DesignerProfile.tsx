import { Pencil, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useApiMutation, useApiQuery } from "../../hooks/useApi";
import type { Product } from "../Home";
import AboutSection from "./sections/AboutSection";
import CollectionsSection from "./sections/CollectionsSection";
import ExploreSection from "./sections/ExploreSection";
import ShopSection from "./sections/ShopSection";
import "./DesignerProfile.css";

interface ProductResponse {
    results: Product[];
    total: number;
}

interface DesignerCollection {
    id: string;
    name: string;
    thumbnail: string;
    designs: Product[];
}

type ProfileTab = "about" | "shop" | "explore" | "collections";

const normalizeIdentity = (value: string) =>
    value.toLocaleLowerCase().replace(/[^a-z0-9]/g, "");

const DesignerProfile: React.FC = () => {
    const { username: routeUsername } = useParams();
    const [searchParams] = useSearchParams();
    const username = routeUsername ?? searchParams.get("username") ?? "";
    const selectedCollection = searchParams.get("collection");
    const clickSent = useRef<string | null>(null);
    const tabsRowRef = useRef<HTMLDivElement>(null);
    const lastScrollY = useRef(0);
    const [activeTab, setActiveTab] = useState<ProfileTab>("about");
    const [showStickyNav, setShowStickyNav] = useState(false);
    const [shopSearch, setShopSearch] = useState("");
    const [exploreSearch, setExploreSearch] = useState("");
    const [collectionSearch, setCollectionSearch] = useState("");

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const tabsBottom = tabsRowRef.current
                ? tabsRowRef.current.getBoundingClientRect().bottom + scrollY
                : 0;

            if (scrollY <= tabsBottom || scrollY < lastScrollY.current) {
                setShowStickyNav(false);
            } else if (scrollY > lastScrollY.current) {
                setShowStickyNav(true);
            }

            lastScrollY.current = scrollY;
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const { data, isLoading, isError, error } = useApiQuery<ProductResponse>(
        ["designer-profile-designs", username],
        "/designs/"
    );

    const { mutate: recordCollectionClick } = useApiMutation<{ message: string }>(
        `/collections/click/${selectedCollection}`,
        "PATCH",
        {
            onError: (mutationError) => {
                console.error("Unable to record collection click", mutationError);
            },
        }
    );

    useEffect(() => {
        if (!selectedCollection || clickSent.current === selectedCollection) return;
        clickSent.current = selectedCollection;
        recordCollectionClick({});
    }, [recordCollectionClick, selectedCollection]);

    const designs = useMemo(() => {
        const allDesigns = data?.results ?? [];
        if (!username) return allDesigns;

        const normalizedUsername = normalizeIdentity(username);
        return allDesigns.filter((product) =>
            [product.designer?.brand_name, product.designer?.id]
                .filter((identity): identity is string => Boolean(identity))
                .some((identity) => normalizeIdentity(identity) === normalizedUsername)
        );
    }, [data, username]);

    const collections = useMemo<DesignerCollection[]>(() => {
        const collectionMap = new Map<string, DesignerCollection>();

        designs.forEach((design) => {
            const collection = design.collections;
            if (!collection) return;

            const id = collection.collection_id || String(collection.id);
            const existing = collectionMap.get(id);
            if (existing) {
                existing.designs.push(design);
                if (!existing.thumbnail && collection.thumbnail) {
                    existing.thumbnail = collection.thumbnail;
                }
                return;
            }

            collectionMap.set(id, {
                id,
                name: collection.name,
                thumbnail: collection.thumbnail || design.previewimg,
                designs: [design],
            });
        });

        return Array.from(collectionMap.values());
    }, [designs]);

    const filteredShopDesigns = useMemo(() => {
        const search = shopSearch.trim().toLocaleLowerCase();
        return designs.filter((design) => {
            const matchesCollection = selectedCollection
                ? design.collections?.collection_id === selectedCollection ||
                  String(design.collections?.id) === selectedCollection
                : true;
            const matchesSearch = search
                ? [
                    design.name,
                    design.categories?.name,
                    design.collections?.name,
                ].some((value) => value?.toLocaleLowerCase().includes(search))
                : true;
            return matchesCollection && matchesSearch;
        });
    }, [designs, selectedCollection, shopSearch]);

    const freeDesigns = useMemo(
        () => designs.filter((design) => Number(design.price) === 0),
        [designs]
    );

    const designer = designs[0]?.designer;
    const designerName = designer?.brand_name || username || "Designer";
    const totalLikes = designs.reduce(
        (total, design) => total + (design.meta?.likes ?? 0),
        0
    );
    const totalViews = designs.reduce(
        (total, design) => total + (design.meta?.views ?? 0),
        0
    );

    const tabLabels: { id: ProfileTab; label: string }[] = [
        { id: "about", label: "About" },
        { id: "shop", label: `Shop (${designs.length})` },
        { id: "explore", label: `Explore (${freeDesigns.length})` },
        { id: "collections", label: `Collection (${collections.length})` },
    ];

    return (
        <main className="designer-profile-page">
            <nav
                className={`designer-profile-sticky-nav${showStickyNav ? " is-visible" : ""}`}
                aria-label="Designer profile sections"
                aria-hidden={!showStickyNav}
            >
                <div className="designer-profile-sticky-inner">
                    <span className="designer-profile-sticky-name" title={designerName}>
                        {designerName}
                    </span>
                    <div className="designer-profile-sticky-tabs">
                        {tabLabels.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                className={`designer-profile-sticky-tab${activeTab === id ? " is-active" : ""}`}
                                tabIndex={showStickyNav ? 0 : -1}
                                onClick={() => setActiveTab(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            <div className="designer-profile-cover">
                <img
                    src="https://amcconsult.com/wp-content/uploads/2023/09/Article_Fast-Fashion-1.jpg"
                    alt="Designer cover"
                />
            </div>

            <div className="designer-profile-content">
                <header className="designer-profile-header">
                    <div className="designer-profile-identity">
                        {designer?.image ? (
                            <img
                                className="designer-profile-avatar"
                                src={designer.image}
                                alt={`${designerName} profile`}
                            />
                        ) : (
                            <div className="designer-profile-avatar designer-profile-avatar-fallback" aria-hidden="true">
                                {designerName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="designer-profile-summary">
                            <h1>{designerName}</h1>
                            <div className="designer-profile-stats">
                                <span><strong>0</strong><small>Followers</small></span>
                                <span><strong>{totalLikes}</strong><small>Likes</small></span>
                                <span><strong>{designs.length}</strong><small>Designs</small></span>
                                <span><strong>{collections.length}</strong><small>Collections</small></span>
                                <span><strong>0</strong><small>Sold</small></span>
                                <span><strong>{totalViews}</strong><small>Views</small></span>
                            </div>
                        </div>
                    </div>
                    <a
                        className="designer-profile-edit"
                        href="https://kafupdesigner.vercel.app"
                    >
                        <Pencil size={16} aria-hidden="true" />
                        Edit profile
                    </a>
                </header>

                <div className="designer-profile-tabs-row" ref={tabsRowRef}>
                    <nav className="designer-profile-tabs" aria-label="Designer profile sections">
                        {tabLabels.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                className={`designer-profile-tab${activeTab === id ? " is-active" : ""}`}
                                aria-current={activeTab === id ? "page" : undefined}
                                onClick={() => setActiveTab(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>

                    {activeTab !== "about" && (
                        <label className="designer-profile-search">
                            <Search size={17} aria-hidden="true" />
                            <input
                                type="search"
                                value={
                                    activeTab === "shop"
                                        ? shopSearch
                                        : activeTab === "explore"
                                          ? exploreSearch
                                          : collectionSearch
                                }
                                onChange={(event) => {
                                    if (activeTab === "shop") setShopSearch(event.target.value);
                                    if (activeTab === "explore") setExploreSearch(event.target.value);
                                    if (activeTab === "collections") setCollectionSearch(event.target.value);
                                }}
                                placeholder={
                                    activeTab === "collections"
                                        ? "Search collections..."
                                        : "Search by name, category or collection"
                                }
                                aria-label={
                                    activeTab === "collections"
                                        ? "Search collections"
                                        : "Search designs"
                                }
                            />
                        </label>
                    )}
                </div>

                {isLoading ? (
                    <section className="designer-profile-panel designer-profile-message">
                        Loading designer profile...
                    </section>
                ) : isError ? (
                    <section className="designer-profile-panel designer-profile-message" role="alert">
                        Unable to load this designer profile: {error.message}
                    </section>
                ) : (
                    <>
                        {activeTab === "about" && <AboutSection />}
                        {activeTab === "shop" && (
                            <ShopSection designs={filteredShopDesigns} />
                        )}
                        {activeTab === "explore" && (
                            <ExploreSection designs={freeDesigns} search={exploreSearch} />
                        )}
                        {activeTab === "collections" && (
                            <CollectionsSection
                                collections={collections}
                                search={collectionSearch}
                            />
                        )}
                    </>
                )}
            </div>
        </main>
    );
};

export default DesignerProfile;
