from typing import Any
import pandas as pd
from pydantic import BaseModel, Field

from app.llm.client import StructuredLLMClient

class DatasetQueryResponse(BaseModel):
    answer: str = Field(description="A natural language explanation answering the user's question.")
    data: list[dict[str, Any]] = Field(description="The specific filtered rows and columns requested by the user. Must be a list of objects.")

def answer_query(df: pd.DataFrame, question: str) -> dict[str, Any]:
    """
    Analyzes a dataset (up to 500 rows) against a natural language query
    and returns a structured JSON answer containing both text and raw data.
    """
    # Limit to 500 rows to prevent blowing up the context window
    max_rows = 500
    if len(df) > max_rows:
        df_subset = df.head(max_rows).copy()
    else:
        df_subset = df.copy()

    # Clean up NaNs which might break JSON serialization
    df_subset = df_subset.fillna("")

    # Convert dataframe to CSV string for the LLM
    csv_string = df_subset.to_csv(index=False)
    
    # We pass the CSV as file_context to existing StructuredLLMClient logic
    # but we need a custom prompt because the default is for extracting recipes.
    # We can just craft a specialized sentence that overrides the behavior.
    
    # Wait, the StructuredLLMClient currently enforces EXTRACT_SYSTEM_PROMPT.
    # Let's bypass the strict system prompt by just calling the underlying chat_completion 
    # and parsing the JSON ourselves to avoid the Recipe-specific prompt.
    
    system_prompt = (
        "You are an expert data analyst AI. You are given a CSV dataset below.\n"
        "Your task is to answer the user's question by analyzing the data.\n\n"
        "Rules:\n"
        "1. You must respond with a RAW valid JSON object.\n"
        "2. The JSON object MUST have exactly two keys: 'answer' and 'data'.\n"
        "3. 'answer' is a brief text summary answering the question.\n"
        "4. 'data' is a JSON array of objects representing the rows/columns that answer the question.\n"
        "   If the user asks 'who hasn't paid and what is their amount', the objects should only contain 'name' and 'amount' keys.\n\n"
        "DATASET:\n"
        f"{csv_string}\n"
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": f"User question: {question}\n\nReturn only the raw JSON object. Do not use markdown blocks like ```json."}
    ]

    client = StructuredLLMClient()
    
    # Call the LLM directly to bypass the _inject_file_context which overrides system prompts
    if client.provider == "groq":
        raw_response = client._chat_groq(messages)
    elif client.provider == "openai":
        raw_response = client._chat_openai(messages)
    elif client.provider == "ollama":
        raw_response = client._chat_ollama(messages)
    elif client.provider == "xai":
        raw_response = client._chat_xai(messages)
    else:
        raw_response = "{ \"answer\": \"Stub mode active\", \"data\": [] }"
    
    # Extract JSON object from the response (in case it wrapped it in backticks)
    try:
        json_data = client._extract_json_object(raw_response)
        # Validate against our schema
        validated = DatasetQueryResponse.model_validate(json_data)
        return validated.model_dump()
    except Exception as e:
        return {
            "answer": f"Sorry, I couldn't analyze the dataset properly. Error: {str(e)}",
            "data": []
        }
