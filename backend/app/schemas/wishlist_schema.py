"""Wishlist request validation."""

from marshmallow import Schema, fields


class AddWishlistSchema(Schema):
    product_id = fields.Int(required=True)


class MoveToCartSchema(Schema):
    item_id = fields.Int(required=True)
