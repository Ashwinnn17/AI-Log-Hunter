"""
Analytics Service.
Queries Elasticsearch for aggregated telemetry data used by the Analytics dashboard.
All queries run against the 'threat-events' index.
"""
import logging
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from typing import List

from elasticsearch.exceptions import ConnectionError, ApiError, NotFoundError

from app.services.elasticsearch_service import es_client, init_es_index
from app.config.elasticsearch import es_settings
from app.schemas.analytics import (
    AnalyticsResponse,
    NameCountItem,
    TimeSeriesItem,
    SeverityItem,
)

logger = logging.getLogger(__name__)

# ── Severity colour mapping (matches frontend CSS variables) ──────────────────
_SEVERITY_COLOURS = {
    "Critical":      "#DC2626",
    "High":          "#EA580C",
    "Medium":        "#FACC15",
    "Low":           "#16A34A",
    "Informational": "#06B6D4",
}

# ── Event IDs considered "alert-worthy" for the time-series chart ─────────────
_ALERT_EVENT_IDS = {4625, 4648, 4672, 4720, 4732, 4698}

# ── Event ID → friendly label ─────────────────────────────────────────────────
_EVENT_ID_LABELS = {
    4624: "4624 - Logon Success",
    4625: "4625 - Logon Failure",
    4688: "4688 - Process Creation",
    4648: "4648 - Explicit Logon",
    4672: "4672 - Special Privileges",
    4698: "4698 - Scheduled Task",
    4720: "4720 - Account Created",
    4732: "4732 - Group Membership",
    1:    "1 - Process Create (Sysmon)",
    3:    "3 - Network Connect",
    11:   "11 - File Created",
    13:   "13 - Registry Set",
    22:   "22 - DNS Query",
}

# ── Approximate risk buckets derived from event IDs ───────────────────────────
_SEVERITY_EVENT_IDS: dict[str, set] = {
    "Critical":      {4625, 4648, 4672, 4698, 4720, 4732},
    "High":          {4688, 1, 3, 13},
    "Medium":        {11, 22},
    "Low":           {4624},
    "Informational": set(),  # catch-all
}


def _event_id_to_severity(event_id: int) -> str:
    for severity, ids in _SEVERITY_EVENT_IDS.items():
        if event_id in ids:
            return severity
    return "Informational"


def get_analytics() -> AnalyticsResponse:
    """
    Run aggregation queries against Elasticsearch and return the
    AnalyticsResponse used by the frontend dashboard.

    Falls back to empty data lists (not an error) when the index has no documents.

    Raises:
        ValueError: On Elasticsearch connection failure.
    """
    try:
        init_es_index()
    except ValueError as e:
        raise ValueError(f"Elasticsearch is unavailable: {e}") from e

    # ── Build the single aggregation query ───────────────────────────────────
    agg_query = {
        "size": 0,
        "aggs": {
            "event_ids": {
                "terms": {"field": "event_id", "size": 20}
            },
            "top_processes": {
                "terms": {"field": "process_name", "size": 10}
            },
            "top_users": {
                "terms": {"field": "username", "size": 10}
            },
            "events_over_time": {
                "date_histogram": {
                    "field": "timestamp",
                    "calendar_interval": "1h",
                    "min_doc_count": 0,
                    "extended_bounds": {
                        "min": (datetime.now(timezone.utc) - timedelta(hours=23)).isoformat(),
                        "max": datetime.now(timezone.utc).isoformat(),
                    }
                }
            },
        }
    }

    try:
        result = es_client.search(
            index=es_settings.INDEX_NAME,
            body=agg_query,
        )
    except NotFoundError:
        logger.warning("[Analytics] Index not found — returning empty analytics.")
        return _empty_response()
    except ConnectionError as e:
        logger.error(f"[Analytics] Elasticsearch connection error: {e}")
        raise ValueError(f"Elasticsearch is unavailable: {e}") from e
    except ApiError as e:
        logger.error(f"[Analytics] Elasticsearch API error: {e}")
        raise ValueError(f"Elasticsearch API error: {e}") from e

    aggs = result.get("aggs") or result.get("aggregations", {})
    total_events = result["hits"]["total"]["value"]

    # ── Event ID distribution ─────────────────────────────────────────────────
    event_id_distribution: List[NameCountItem] = []
    for bucket in aggs.get("event_ids", {}).get("buckets", []):
        eid = bucket["key"]
        label = _EVENT_ID_LABELS.get(eid, f"Event ID {eid}")
        event_id_distribution.append(NameCountItem(name=label, count=bucket["doc_count"]))

    # ── Top processes ─────────────────────────────────────────────────────────
    top_processes: List[NameCountItem] = []
    for bucket in aggs.get("top_processes", {}).get("buckets", []):
        key = bucket["key"]
        if key:
            # Use only the basename if a full path is stored
            basename = key.replace("\\", "/").split("/")[-1]
            top_processes.append(NameCountItem(name=basename, count=bucket["doc_count"]))

    # ── Top users ─────────────────────────────────────────────────────────────
    top_users: List[NameCountItem] = []
    for bucket in aggs.get("top_users", {}).get("buckets", []):
        if bucket["key"]:
            top_users.append(NameCountItem(name=bucket["key"], count=bucket["doc_count"]))

    # ── Events over time ──────────────────────────────────────────────────────
    events_over_time: List[TimeSeriesItem] = []
    for bucket in aggs.get("events_over_time", {}).get("buckets", []):
        ts = bucket["key_as_string"]
        # Trim to HH:MM for the chart label
        try:
            dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
            label = dt.strftime("%H:%M")
        except ValueError:
            label = ts[:16]

        count = bucket["doc_count"]
        events_over_time.append(TimeSeriesItem(
            time=label,
            events=count,
            alerts=0,  # alerts will be derived separately below if needed
        ))

    # ── Severity distribution (derived from event IDs) ────────────────────────
    severity_counts: dict[str, int] = defaultdict(int)
    for bucket in aggs.get("event_ids", {}).get("buckets", []):
        sev = _event_id_to_severity(bucket["key"])
        severity_counts[sev] += bucket["doc_count"]

    # Ensure all severity levels are present even if count is 0
    severity_distribution: List[SeverityItem] = [
        SeverityItem(
            name=sev,
            value=severity_counts.get(sev, 0),
            fill=colour,
        )
        for sev, colour in _SEVERITY_COLOURS.items()
        if severity_counts.get(sev, 0) > 0  # skip zero-count slices
    ]
    if not severity_distribution:
        severity_distribution = [
            SeverityItem(name="Informational", value=total_events, fill=_SEVERITY_COLOURS["Informational"])
        ]

    # ── MITRE techniques — derived from event ID distribution ─────────────────
    # Use the same mapping as mitre_service.py for consistency
    from app.services.mitre_service import _EVENT_ID_MAP
    mitre_count: dict[str, int] = defaultdict(int)
    for bucket in aggs.get("event_ids", {}).get("buckets", []):
        eid = bucket["key"]
        tech = _EVENT_ID_MAP.get(eid)
        if tech:
            tactic = tech["tactic"]
            mitre_count[tactic] += bucket["doc_count"]

    mitre_techniques: List[NameCountItem] = [
        NameCountItem(name=tactic, count=count)
        for tactic, count in sorted(mitre_count.items(), key=lambda x: -x[1])
    ]

    logger.info(
        f"[Analytics] Query complete — {total_events} total events, "
        f"{len(event_id_distribution)} event ID buckets, "
        f"{len(top_processes)} process buckets."
    )

    return AnalyticsResponse(
        eventIdDistribution=event_id_distribution,
        topProcesses=top_processes,
        topUsers=top_users,
        mitreTechniques=mitre_techniques,
        eventsOverTime=events_over_time,
        severityDistribution=severity_distribution,
        total_events=total_events,
    )


def _empty_response() -> AnalyticsResponse:
    """Return a zeroed analytics response when the index has no data."""
    return AnalyticsResponse(
        eventIdDistribution=[],
        topProcesses=[],
        topUsers=[],
        mitreTechniques=[],
        eventsOverTime=[],
        severityDistribution=[
            SeverityItem(name="Informational", value=0, fill=_SEVERITY_COLOURS["Informational"])
        ],
        total_events=0,
    )
