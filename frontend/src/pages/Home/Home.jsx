import { useEffect, useRef, useState } from "react";
import HeroCarousel from "../../components/home/HeroCarousel/HeroCarousel.jsx";
import CategoryNav from "../../components/home/CategoryNav/CategoryNav.jsx";
import RecommendationSection from "../../components/recommendations/RecommendationSection/RecommendationSection.jsx";
import recommendationApi from "../../api/recommendationApi.js";
import usePageMeta from "../../hooks/usePageMeta.js";
import useRecentlyViewed from "../../hooks/useRecentlyViewed.js";
import { useToast } from "../../hooks/useToast.js";
import { useWishlistToggle } from "../../hooks/useWishlistToggle.js";
import styles from "./Home.module.css";

function Home() {
  usePageMeta({
    title: "SmartCart Pro — Online Shopping",
    description:
      "Shop electronics, fashion, home essentials and more with personalized recommendations, deals, and fast delivery.",
  });

  const { showToast } = useToast();
  const handleWishlist = useWishlistToggle();
  const { items: recentlyViewed, loading: recentlyLoading } = useRecentlyViewed();
  const errorShown = useRef(false);
  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    errorShown.current = false;
    setLoading(true);

    recommendationApi
      .getHome()
      .then((res) => setBundle(res.data.data || {}))
      .catch(() => {
        if (!errorShown.current) {
          errorShown.current = true;
          showToast("Unable to load personalized home content. Please refresh.", "error");
        }
        setBundle({});
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const sections = [
    { key: "deals", title: "🔥 Today's Deals", viewAllLink: "/search?sort=discount" },
    { key: "featured", title: "⭐ Featured Products", viewAllLink: "/products?sort=rating" },
    { key: "trending", title: "📈 Trending Now", viewAllLink: "/products?sort=rating" },
    { key: "new_arrivals", title: "🆕 New Arrivals", viewAllLink: "/products?sort=newest" },
    { key: "best_sellers", title: "🏆 Best Sellers", viewAllLink: "/products?sort=rating" },
    { key: "for_you", title: "💡 Recommended For You", viewAllLink: "/products" },
  ];

  return (
    <div className={styles.home}>
      <div className="container">
        <HeroCarousel />
      </div>
      <CategoryNav />

      <div className={`container ${styles.sections}`}>
        {sections.map(({ key, title, viewAllLink }) => (
          <RecommendationSection
            key={key}
            title={title}
            items={bundle?.[key] || []}
            loading={loading}
            viewAllLink={viewAllLink}
            emptyDescription="No products available in this section right now."
            onWishlist={handleWishlist}
          />
        ))}

        {!bundle?.guest && bundle?.buy_again?.length > 0 && (
          <RecommendationSection
            title="🔁 Buy Again"
            items={bundle.buy_again}
            loading={loading}
            viewAllLink="/orders"
            emptyDescription="Reorder items from your past purchases."
            onWishlist={handleWishlist}
          />
        )}

        <RecommendationSection
          title="Recently Viewed"
          items={recentlyViewed.length ? recentlyViewed : bundle?.recently_viewed || []}
          loading={loading || recentlyLoading}
          viewAllLink="/products"
          emptyDescription="Products you view will appear here."
          onWishlist={handleWishlist}
        />
      </div>
    </div>
  );
}

export default Home;
