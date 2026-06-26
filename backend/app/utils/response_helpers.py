"""Consistent API response helpers."""

from flask import jsonify


def success_response(message, data=None, meta=None, status=200):
    payload = {"success": True, "message": message, "data": data}
    if meta is not None:
        payload["meta"] = meta
    return jsonify(payload), status


def error_response(message, data=None, status=400):
    return jsonify({"success": False, "message": message, "data": data}), status
