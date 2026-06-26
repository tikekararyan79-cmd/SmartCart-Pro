import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDebounce } from "../../../hooks/useDebounce.js";
import { useAuth } from "../../../hooks/useAuth.js";
import searchApi from "../../../api/searchApi.js";
import styles from "./SearchBar.module.css";

const RECENT_KEY = "smartcart_recent_searches";

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRecentSearch(query) {
  const normalized = query.trim();
  if (normalized.length < 2) return;
  const next = [normalized, ...getRecentSearches().filter((q) => q !== normalized)].slice(0, 8);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function SearchBar() {
  const { isAuthenticated } = useAuth();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [popular, setPopular] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    searchApi.getPopular().then((res) => setPopular(res.data.data || [])).catch(() => {});
    searchApi.getTrending().then((res) => setTrending(res.data.data || [])).catch(() => {});
    setRecent(getRecentSearches());
  }, []);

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

  const runSearch = (term) => {
    const value = term.trim();
    if (!value) return;
    saveRecentSearch(value);
    setRecent(getRecentSearches());
    if (isAuthenticated) {
      searchApi.saveHistory(value).catch(() => {});
    }
    navigate(`/search?q=${encodeURIComponent(value)}`);
    setShowSuggestions(false);
    setQuery("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleSuggestionClick = (item) => {
    if (item.type === "product") {
      navigate(`/products/${item.slug}`);
    } else if (item.type === "category") {
      navigate(`/categories/${item.slug}`);
    } else if (item.type === "query") {
      runSearch(item.label || item.query);
      return;
    } else {
      navigate(`/search?brand=${item.slug}`);
    }
    setShowSuggestions(false);
    setQuery("");
  };

  const showDropdown = showSuggestions && (query.length >= 2 ? suggestions.length > 0 : true);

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
        <button
          type="button"
          className={styles.voiceBtn}
          aria-label="Voice search coming soon"
          title="Voice search — coming soon"
          onClick={() => alert("Voice search is coming soon.")}
        >
          🎤
        </button>
        <button type="submit" className={styles.button} aria-label="Search">
          🔍
        </button>
      </form>

      {showDropdown && (
        <div className={styles.dropdown}>
          {query.length >= 2 && suggestions.length > 0 && (
            <ul className={styles.suggestions} role="listbox">
              {suggestions.map((item, index) => (
                <li key={`${item.type}-${item.slug || item.label}-${index}`}>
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

          {query.length < 2 && (
            <>
              {recent.length > 0 && (
                <div className={styles.searchGroup}>
                  <p className={styles.groupTitle}>Recent searches</p>
                  <div className={styles.chips}>
                    {recent.map((term) => (
                      <button key={term} type="button" onClick={() => runSearch(term)}>
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {trending.length > 0 && (
                <div className={styles.searchGroup}>
                  <p className={styles.groupTitle}>Trending searches</p>
                  <div className={styles.chips}>
                    {trending.map((item) => (
                      <button
                        key={item.id || item.query}
                        type="button"
                        onClick={() => runSearch(item.query)}
                      >
                        {item.query}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {popular.length > 0 && (
                <div className={styles.searchGroup}>
                  <p className={styles.groupTitle}>Popular searches</p>
                  <div className={styles.chips}>
                    {popular.map((item) => (
                      <button
                        key={item.id || item.query}
                        type="button"
                        onClick={() => runSearch(item.query)}
                      >
                        {item.query}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
