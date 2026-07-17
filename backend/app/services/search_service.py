"""
Search Service
Executes structured search queries against Elasticsearch.
"""
import logging
from elasticsearch.exceptions import ConnectionError, ApiError

from app.services.elasticsearch_service import es_client, init_es_index
from app.config.elasticsearch import es_settings
from app.schemas.search import SearchRequest, SearchResponse, EventModel
from app.services.query_builder import build_search_query

logger = logging.getLogger(__name__)


def execute_search(request: SearchRequest) -> SearchResponse:
    """
    Execute the search request against Elasticsearch.
    
    Args:
        request: The SearchRequest object containing optional filters.
        
    Returns:
        SearchResponse with the total count, query time, and matching events.
        
    Raises:
        ValueError: If an Elasticsearch error occurs.
    """
    # Ensure index exists before searching
    init_es_index()
    
    # Build the DSL query
    query_body = build_search_query(request)
    
    try:
        # Execute search
        result = es_client.search(
            index=es_settings.INDEX_NAME,
            body=query_body
        )
        
        # Parse results
        total_results = result["hits"]["total"]["value"]
        query_time_ms = result["took"]
        
        events = []
        for hit in result["hits"]["hits"]:
            source = hit["_source"]
            events.append(EventModel(**source))
            
        return SearchResponse(
            total_results=total_results,
            query_time_ms=query_time_ms,
            events=events
        )
        
    except ConnectionError as e:
        logger.error(f"Search failed due to Elasticsearch connection error: {e}")
        raise ValueError(f"Elasticsearch is unavailable: {e}")
    except ApiError as e:
        logger.error(f"Search API error: {e}")
        raise ValueError(f"Elasticsearch API error: {e}")
    except Exception as e:
        logger.error(f"Unexpected error during search: {e}")
        raise ValueError(f"An unexpected error occurred during search: {e}")
