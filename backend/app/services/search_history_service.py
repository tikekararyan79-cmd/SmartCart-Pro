"""Search history and popular/trending searches."""

from datetime import datetime, timedelta, timezone

from sqlalchemy import desc

from app.extensions import db
from app.models.popular_search import PopularSearch
from app.models.search_history import SearchHistory
from app.services.commerce_errors import CommerceServiceError
from app.settings.recommendation_settings import LIMITS


DEFAULT_POPULAR = ["mobile", "shoes", "headphones", "laptop", "watch", "camera"]


def _normalize_query(query):
    return (query or "").strip().lower()


def seed_popular_searches():
    if db.session.query(PopularSearch).count() > 0:
        return
    now = datetime.now(timezone.utc)
    for term in DEFAULT_POPULAR:
        db.session.add(
            PopularSearch(query=term, search_count=1, last_searched_at=now)
        )
    db.session.commit()


def record_search(user_id, query):
    normalized = _normalize_query(query)
    if len(normalized) < 2:
        raise CommerceServiceError("Search query must be at least 2 characters.", 400)

    now = datetime.now(timezone.utc)
    db.session.add(SearchHistory(user_id=user_id, query=normalized, searched_at=now))

    popular = db.session.query(PopularSearch).filter_by(query=normalized).first()
    if popular:
        popular.search_count += 1
        popular.last_searched_at = now
    else:
        db.session.add(
            PopularSearch(query=normalized, search_count=1, last_searched_at=now)
        )

    db.session.commit()
    return {"query": normalized}


def get_user_search_history(user_id, limit=None):
    limit = limit or LIMITS["search_history"]
    rows = (
        db.session.query(SearchHistory)
        .filter_by(user_id=user_id)
        .order_by(SearchHistory.searched_at.desc())
        .limit(limit * 2)
        .all()
    )
    seen = set()
    results = []
    for row in rows:
        if row.query in seen:
            continue
        seen.add(row.query)
        results.append(row.to_dict())
        if len(results) >= limit:
            break
    return results


def get_popular_searches(limit=None):
    seed_popular_searches()
    limit = limit or LIMITS["popular_searches"]
    rows = (
        db.session.query(PopularSearch)
        .order_by(
            desc(PopularSearch.search_count), desc(PopularSearch.last_searched_at)
        )
        .limit(limit)
        .all()
    )
    return [row.to_dict() for row in rows]


def get_trending_searches(limit=None):
    seed_popular_searches()
    limit = limit or LIMITS["trending_searches"]
    since = datetime.now(timezone.utc) - timedelta(days=7)
    rows = (
        db.session.query(PopularSearch)
        .filter(PopularSearch.last_searched_at >= since)
        .order_by(desc(PopularSearch.search_count), desc(PopularSearch.last_searched_at))
        .limit(limit)
        .all()
    )
    if not rows:
        return get_popular_searches(limit)
    return [row.to_dict() for row in rows]
