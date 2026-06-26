"""Review request validation."""

from marshmallow import Schema, ValidationError, fields, validates


class CreateReviewSchema(Schema):
    rating = fields.Int(required=True)
    title = fields.Str(required=False, allow_none=True, load_default=None)
    comment = fields.Str(required=False, allow_none=True, load_default=None)

    @validates("rating")
    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise ValidationError("Rating must be between 1 and 5.")
