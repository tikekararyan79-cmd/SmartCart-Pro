"""Input validation helpers."""

import re

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
PHONE_REGEX = re.compile(r"^[6-9]\d{9}$")
PINCODE_REGEX = re.compile(r"^\d{6}$")


def is_valid_email(email):
    return bool(email and EMAIL_REGEX.match(email))


def is_valid_phone(phone):
    return bool(phone and PHONE_REGEX.match(phone))


def is_valid_pincode(pincode):
    return bool(pincode and PINCODE_REGEX.match(pincode))


def is_valid_password(password):
    return bool(password and len(password) >= 8)
