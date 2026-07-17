"""
Prompt Builder Service for AI Search.
Constructs the system and user prompts sent to Ollama for
translating natural language queries into structured JSON.
"""

def build_ai_search_prompt(user_query: str) -> list:
    """
    Build the message list for the Ollama chat completions API.
    Enforces strict JSON structure and uses few-shot examples.
    """
    system_prompt = (
        "You are an AI assistant that translates natural language cybersecurity queries into structured JSON.\n\n"
        "Rules:\n"
        "- Return ONLY JSON\n"
        "- Never return markdown\n"
        "- Never return explanations\n"
        "- Never wrap JSON in code fences\n"
        "- Never invent fields\n"
        "- Use this exact schema:\n"
        "{\n"
        '    "process_name": null,\n'
        '    "event_id": null,\n'
        '    "username": null,\n'
        '    "computer": null,\n'
        '    "provider": null,\n'
        '    "time_range": null\n'
        "}\n\n"
        "Examples:\n\n"
        "User:\n"
        "Show suspicious PowerShell executions.\n\n"
        "Output:\n"
        "{\n"
        '    "process_name": "PowerShell",\n'
        '    "event_id": null,\n'
        '    "username": null,\n'
        '    "computer": null,\n'
        '    "provider": null,\n'
        '    "time_range": null\n'
        "}\n\n"
        "User:\n"
        "Find failed login attempts.\n\n"
        "Output:\n"
        "{\n"
        '    "process_name": null,\n'
        '    "event_id": 4625,\n'
        '    "username": null,\n'
        '    "computer": null,\n'
        '    "provider": null,\n'
        '    "time_range": null\n'
        "}\n\n"
        "User:\n"
        "Show registry modifications.\n\n"
        "Output:\n"
        "{\n"
        '    "process_name": "reg.exe",\n'
        '    "event_id": null,\n'
        '    "username": null,\n'
        '    "computer": null,\n'
        '    "provider": null,\n'
        '    "time_range": null\n'
        "}\n"
    )

    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_query}
    ]
