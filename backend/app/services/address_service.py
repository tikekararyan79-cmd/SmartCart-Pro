"""Address management business logic."""

from marshmallow import ValidationError

from app.extensions import db
from app.models.address import Address
from app.schemas.address_schema import AddressSchema
from app.services.commerce_errors import CommerceServiceError


def _validate_schema(schema, data):
    try:
        return schema.load(data or {})
    except ValidationError as err:
        messages = err.messages
        first_error = next(iter(messages.values()))
        message = first_error[0] if isinstance(first_error, list) else str(first_error)
        raise CommerceServiceError(message, 400) from err


def _unset_other_defaults(user_id, exclude_id=None):
    query = Address.query.filter_by(user_id=user_id, is_default=True)
    if exclude_id:
        query = query.filter(Address.id != exclude_id)
    for address in query.all():
        address.is_default = False


def list_addresses(user_id):
    items = (
        Address.query.filter_by(user_id=user_id)
        .order_by(Address.is_default.desc(), Address.created_at.desc())
        .all()
    )
    return [item.to_dict() for item in items]


def get_address(user_id, address_id):
    address = Address.query.filter_by(id=address_id, user_id=user_id).first()
    if not address:
        raise CommerceServiceError("Address not found.", 404)
    return address


def create_address(user_id, data):
    payload = _validate_schema(AddressSchema(), data)
    if payload.get("is_default"):
        _unset_other_defaults(user_id)

    if Address.query.filter_by(user_id=user_id).count() == 0:
        payload["is_default"] = True

    address = Address(user_id=user_id, **payload)
    db.session.add(address)
    db.session.commit()
    return address.to_dict()


def update_address(user_id, address_id, data):
    address = get_address(user_id, address_id)
    payload = _validate_schema(AddressSchema(), data)

    if payload.get("is_default"):
        _unset_other_defaults(user_id, exclude_id=address_id)

    for key, value in payload.items():
        setattr(address, key, value)

    db.session.commit()
    return address.to_dict()


def delete_address(user_id, address_id):
    address = get_address(user_id, address_id)
    was_default = address.is_default
    db.session.delete(address)
    db.session.flush()

    if was_default:
        next_address = Address.query.filter_by(user_id=user_id).first()
        if next_address:
            next_address.is_default = True

    db.session.commit()
    return {"deleted": True}
