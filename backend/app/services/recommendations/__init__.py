"""Recommendation provider factory."""

from app.settings.recommendation_settings import RECOMMENDATION_PROVIDER
from app.services.recommendations.rule_based_provider import RuleBasedRecommendationProvider

_PROVIDERS = {
    "rule_based": RuleBasedRecommendationProvider,
}


def get_recommendation_provider():
    provider_key = RECOMMENDATION_PROVIDER
    provider_cls = _PROVIDERS.get(provider_key, RuleBasedRecommendationProvider)
    return provider_cls()
