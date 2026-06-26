"""Popular search aggregate model."""

from datetime import datetime, timezone

from app.extensions import db


class PopularSearch(db.Model):
    __tablename__ = "popular_searches"

    id = db.Column(db.Integer, primary_key=True)
    query = db.Column(db.String(255), unique=True, nullable=False)
    search_count = db.Column(db.Integer, default=0, nullable=False)
    last_searched_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    def to_dict(self):
        return {
            "query": self.query,
            "search_count": self.search_count,
            "last_searched_at": self.last_searched_at.isoformat()
            if self.last_searched_at
            else None,
        }
