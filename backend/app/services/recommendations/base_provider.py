"""Recommendation provider interface."""

from abc import ABC, abstractmethod


class RecommendationProvider(ABC):
    @abstractmethod
    def get_for_you(self, user_id=None, limit=12):
        pass

    @abstractmethod
    def get_similar(self, slug, limit=8):
        pass

    @abstractmethod
    def get_bought_together(self, slug, limit=4):
        pass

    @abstractmethod
    def get_home_bundle(self, user_id=None):
        pass

    @abstractmethod
    def get_no_results(self, query, limit=8):
        pass
