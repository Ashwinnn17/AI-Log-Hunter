"""
Query Builder Service
Dynamically constructs Elasticsearch DSL bool queries based on provided filters.
"""
from typing import Dict, Any
from app.schemas.search import SearchRequest


def build_search_query(request: SearchRequest) -> Dict[str, Any]:
    """
    Builds an Elasticsearch bool query from the provided SearchRequest.
    Only provided fields are added to the 'must' clause.
    
    Args:
        request: SearchRequest containing optional filters.
        
    Returns:
        A dictionary representing the Elasticsearch query body.
    """
    must_clauses = []

    if request.process_name:
        must_clauses.append({"term": {"process_name": request.process_name}})
    
    if request.event_id is not None:
        must_clauses.append({"term": {"event_id": request.event_id}})
        
    if request.username:
        must_clauses.append({"term": {"username": request.username}})
        
    if request.computer:
        must_clauses.append({"term": {"computer": request.computer}})
        
    if request.provider:
        must_clauses.append({"term": {"provider": request.provider}})

    if request.time_range:
        range_clause = {}
        if request.time_range.from_time:
            range_clause["gte"] = request.time_range.from_time
        if request.time_range.to_time:
            range_clause["lte"] = request.time_range.to_time
            
        if range_clause:
            must_clauses.append({
                "range": {
                    "timestamp": range_clause
                }
            })

    # If no filters were provided, use match_all
    query = {"match_all": {}} if not must_clauses else {"bool": {"must": must_clauses}}

    return {
        "query": query,
        "sort": [
            {"timestamp": {"order": "desc"}}
        ],
        "size": 100
    }
