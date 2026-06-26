"""Search history model."""

from datetime import datetime, timezone

from app.extensions import db


class SearchHistory(db.Model):
    __tablename__ = "search_history"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    query = db.Column(db.String(255), nullable=False)
    searched_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    user = db.relationship("User")

    def to_dict(self):
        return {
            "id": self.id,
            "query": self.query,
            "searched_at": self.searched_at.isoformat() if self.searched_at else None,
        }
