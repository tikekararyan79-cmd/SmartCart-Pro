import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../common/Button/Button.jsx";
import styles from "./HeroCarousel.module.css";

const SLIDES = [
  {
    title: "Big Billion Days Sale",
    subtitle: "Up to 70% off on electronics, fashion & more",
    badge: "Today's Deals",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200",
    link: "/search?sort=discount",
    cta: "Shop Deals",
  },
  {
    title: "Latest Smartphones",
    subtitle: "Apple, Samsung, OnePlus — best prices in India",
    badge: "Mobiles",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200",
    link: "/categories/mobiles",
    cta: "Explore Mobiles",
  },
  {
    title: "Premium Laptops",
    subtitle: "Work, gaming & creativity — free delivery",
    badge: "Laptops",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200",
    link: "/categories/laptops",
    cta: "Shop Laptops",
  },
  {
    title: "Fashion Fiesta",
    subtitle: "Nike, Adidas, Levi's — trending styles",
    badge: "Fashion",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200",
    link: "/categories/fashion",
    cta: "Shop Fashion",
  },
];

function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    SLIDES.forEach((slide) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "image";
      link.href = slide.image;
      document.head.appendChild(link);
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.carousel}>
      <div
        className={styles.slides}
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {SLIDES.map((slide, index) => (
          <div key={slide.title} className={styles.slide}>
            <img
              src={slide.image}
              alt={slide.title}
              className={styles.image}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
            <div className={styles.overlay}>
              <div className={styles.content}>
                <span className={styles.badge}>{slide.badge}</span>
                <h2 className={styles.title}>{slide.title}</h2>
                <p className={styles.subtitle}>{slide.subtitle}</p>
                <Link to={slide.link}>
                  <Button size="lg">{slide.cta}</Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.dots}>
        {SLIDES.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            className={`${styles.dot} ${index === active ? styles.dotActive : ""}`}
            onClick={() => setActive(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default HeroCarousel;
