"""
Elasticsearch service.
Handles index creation, mappings, and bulk indexing of normalized events.
"""
import logging
from typing import List, Dict, Any
from elasticsearch import Elasticsearch, helpers
from elasticsearch.exceptions import ConnectionError, NotFoundError, ApiError

from app.config.elasticsearch import es_settings

# Configure logging
logger = logging.getLogger(__name__)

# Initialize the Elasticsearch client
es_client = Elasticsearch(es_settings.ES_HOST)

# State flag to avoid checking the index on every upload
_index_initialized = False


def _get_event_mapping() -> Dict[str, Any]:
    """
    Returns the explicit mapping for the normalized event schema.
    Missing fields will simply be ignored by Elasticsearch (or mapped to null).
    """
    return {
        "mappings": {
            "properties": {
                "timestamp": {"type": "date"},
                "computer": {"type": "keyword"},
                "provider": {"type": "keyword"},
                "event_id": {"type": "integer"},
                "username": {"type": "keyword"},
                "process_name": {"type": "keyword"},
                "parent_process": {"type": "keyword"},
                "command_line": {"type": "text"},
                "image": {"type": "keyword"},
                "process_id": {"type": "keyword"},
                "parent_process_id": {"type": "keyword"},
                "source_ip": {"type": "ip"},
                "destination_ip": {"type": "ip"},
                "hash_sha256": {"type": "keyword"},
                "log_type": {"type": "keyword"}
            }
        }
    }


def init_es_index() -> None:
    """
    Ensure the Elasticsearch index exists and has the correct mapping.
    This is called before indexing events to guarantee the index is ready.
    """
    global _index_initialized
    
    if _index_initialized:
        return

    try:
        # Check connection
        if not es_client.ping():
            raise ValueError(f"Could not connect to Elasticsearch at {es_settings.ES_HOST}")

        # Check if the index already exists
        if not es_client.indices.exists(index=es_settings.INDEX_NAME):
            logger.info(f"Index '{es_settings.INDEX_NAME}' does not exist. Creating it now...")
            # Create the index with explicit mappings
            es_client.indices.create(
                index=es_settings.INDEX_NAME,
                body=_get_event_mapping()
            )
            logger.info(f"Index '{es_settings.INDEX_NAME}' created successfully.")
        else:
            logger.info(f"Index '{es_settings.INDEX_NAME}' already exists.")
            
        _index_initialized = True

    except ConnectionError as e:
        logger.error(f"Elasticsearch connection failed: {e}")
        raise ValueError(f"Elasticsearch connection failed: {e}")
    except ApiError as e:
        logger.error(f"Elasticsearch API error during index creation: {e}")
        raise ValueError(f"Failed to create index '{es_settings.INDEX_NAME}': {e}")


def bulk_index_events(events: List[Dict[str, Any]]) -> int:
    """
    Bulk index a list of normalized events into Elasticsearch.
    
    Args:
        events: List of normalized event dictionaries.
        
    Returns:
        The number of successfully indexed events.
        
    Raises:
        ValueError: If bulk indexing fails.
    """
    if not events:
        return 0

    # Ensure index exists before inserting
    init_es_index()

    # Prepare actions for bulk insert
    actions = [
        {
            "_index": es_settings.INDEX_NAME,
            "_source": event
        }
        for event in events
    ]

    try:
        # The helpers.bulk method returns a tuple (success_count, list_of_errors)
        success_count, errors = helpers.bulk(
            client=es_client,
            actions=actions,
            raise_on_error=False,
            raise_on_exception=False
        )

        if errors:
            logger.error(f"Bulk indexing completed with errors: {errors}")
            # If everything failed, raise an exception
            if success_count == 0:
                raise ValueError("All events failed to index. Check Elasticsearch logs.")

        logger.info(f"Successfully indexed {success_count} events into '{es_settings.INDEX_NAME}'.")
        return success_count

    except Exception as e:
        logger.error(f"An error occurred during bulk indexing: {e}")
        raise ValueError(f"Bulk indexing failed: {e}")
