"""
Elasticsearch configuration settings.
"""
import os


class ElasticsearchSettings:
    """
    Settings specifically for the Elasticsearch connection.
    """
    # The host URL for the Elasticsearch instance
    ES_HOST: str = os.getenv("ES_HOST", "http://localhost:9200")
    
    # The default index name for normalized threat events
    INDEX_NAME: str = "threat-events"


# Instantiate settings to be used across the app
es_settings = ElasticsearchSettings()
