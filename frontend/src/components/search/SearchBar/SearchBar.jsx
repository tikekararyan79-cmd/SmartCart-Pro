import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDebounce } from "../../../hooks/useDebounce.js";
import searchApi from "../../../api/searchApi.js";
import styles from "./SearchBar.module.css";

function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      return;
    }
    searchApi
      .suggestions(debouncedQuery)
      .then((res) => setSuggestions(res.data.data?.suggestions || []))
      .catch(() => setSuggestions([]));
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (item) => {
    if (item.type === "product") {
      navigate(`/products/${item.slug}`);
    } else if (item.type === "category") {
      navigate(`/categories/${item.slug}`);
    } else {
      navigate(`/search?brand=${item.slug}`);
    }
    setShowSuggestions(false);
    setQuery("");
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <form className={styles.form} onSubmit={handleSubmit} role="search">
        <input
          type="search"
          className={styles.input}
          placeholder="Search for products, brands and more..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          aria-label="Search products"
        />
        <button type="submit" className={styles.button} aria-label="Search">
          🔍
        </button>
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <ul className={styles.suggestions} role="listbox">
          {suggestions.map((item, index) => (
            <li key={`${item.type}-${item.slug}-${index}`}>
              <button
                type="button"
                className={styles.suggestionItem}
                onClick={() => handleSuggestionClick(item)}
              >
                {item.image_url && (
                  <img src={item.image_url} alt="" className={styles.suggestionImg} />
                )}
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.type}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
