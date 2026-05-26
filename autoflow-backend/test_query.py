import sys
from pathlib import Path

sys.path.append(str(Path(__file__).parent))

import pandas as pd
from app.llm.query_assistant import answer_query
from app.core.config import settings

print(f"Using provider: {settings.llm_provider}")
df = pd.DataFrame({"name": ["Alice", "Bob"], "amount": [100, 200]})
print("Sending request to LLM...")
res = answer_query(df, "Who has 200?")
print(res)
