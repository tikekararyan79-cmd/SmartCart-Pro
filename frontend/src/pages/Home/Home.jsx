import { useEffect, useRef, useState } from "react";
import HeroCarousel from "../../components/home/HeroCarousel/HeroCarousel.jsx";
import CategoryNav from "../../components/home/CategoryNav/CategoryNav.jsx";
import ProductSection from "../../components/home/ProductSection/ProductSection.jsx";
import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";
import productApi from "../../api/productApi.js";
import { useToast } from "../../hooks/useToast.js";
import { useWishlistToggle } from "../../hooks/useWishlistToggle.js";
import styles from "./Home.module.css";

function Home() {
  const { showToast } = useToast();
  const handleWishlist = useWishlistToggle();
  const errorShown = useRef(false);
  const [sections, setSections] = useState({
    deals: { data: [], loading: true },
    featured: { data: [], loading: true },
    trending: { data: [], loading: true },
    newArrivals: { data: [], loading: true },
    bestSellers: { data: [], loading: true },
    recommended: { data: [], loading: true },
  });

  useEffect(() => {
    errorShown.current = false;

    const fetchSection = async (key, fetcher) => {
      try {
        const res = await fetcher();
        setSections((prev) => ({
          ...prev,
          [key]: { data: res.data.data || [], loading: false },
        }));
      } catch {
        setSections((prev) => ({ ...prev, [key]: { data: [], loading: false } }));
        if (!errorShown.current) {
          errorShown.current = true;
          showToast("Unable to load some products. Please refresh the page.", "error");
        }
      }
    };

    fetchSection("deals", () => productApi.getDeals());
    fetchSection("featured", () => productApi.getFeatured());
    fetchSection("trending", () => productApi.getTrending());
    fetchSection("newArrivals", () => productApi.getNewArrivals());
    fetchSection("bestSellers", () => productApi.getBestSellers());
    fetchSection("recommended", () => productApi.getRecommended());
  }, [showToast]);

  return (
    <div className={styles.home}>
      <div className="container">
        <HeroCarousel />
      </div>
      <CategoryNav />

      <div className={`container ${styles.sections}`}>
        <ProductSection
          title="🔥 Today's Deals"
          products={sections.deals.data}
          loading={sections.deals.loading}
          viewAllLink="/search?sort=discount"
          emptyDescription="No deals available right now."
          onWishlist={handleWishlist}
        />
        <ProductSection
          title="⭐ Featured Products"
          products={sections.featured.data}
          loading={sections.featured.loading}
          viewAllLink="/products?sort=rating"
          emptyDescription="Featured products will appear here soon."
          onWishlist={handleWishlist}
        />
        <ProductSection
          title="📈 Trending Now"
          products={sections.trending.data}
          loading={sections.trending.loading}
          viewAllLink="/products?sort=rating"
          emptyDescription="Trending products will appear here soon."
          onWishlist={handleWishlist}
        />
        <ProductSection
          title="🆕 New Arrivals"
          products={sections.newArrivals.data}
          loading={sections.newArrivals.loading}
          viewAllLink="/products?sort=newest"
          emptyDescription="New arrivals will appear here soon."
          onWishlist={handleWishlist}
        />
        <ProductSection
          title="🏆 Best Sellers"
          products={sections.bestSellers.data}
          loading={sections.bestSellers.loading}
          viewAllLink="/products?sort=rating"
          emptyDescription="Best sellers will appear here soon."
          onWishlist={handleWishlist}
        />
        <ProductSection
          title="💡 Recommended For You"
          products={sections.recommended.data}
          loading={sections.recommended.loading}
          viewAllLink="/products"
          emptyDescription="Recommendations will appear based on your browsing."
          onWishlist={handleWishlist}
        />

        <section className={styles.section}>
          <h2 className="section-title">Recently Viewed</h2>
          <EmptyState
            icon="👁️"
            title="No recently viewed items"
            description="Products you view will appear here — coming in Phase 6."
          />
        </section>
      </div>
    </div>
  );
}

export default Home;
