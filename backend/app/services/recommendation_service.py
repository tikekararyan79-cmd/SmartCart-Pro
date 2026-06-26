"""Recommendation service facade."""

from app.services.recommendations import get_recommendation_provider


def get_for_you(user_id=None, limit=12):
    return get_recommendation_provider().get_for_you(user_id, limit)


def get_similar(slug, limit=8):
    return get_recommendation_provider().get_similar(slug, limit)


def get_bought_together(slug, limit=4):
    return get_recommendation_provider().get_bought_together(slug, limit)


def get_home_bundle(user_id=None):
    return get_recommendation_provider().get_home_bundle(user_id)


def get_no_results(query, limit=8):
    return get_recommendation_provider().get_no_results(query, limit)
