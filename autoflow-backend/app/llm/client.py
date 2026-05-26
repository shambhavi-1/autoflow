from __future__ import annotations

import json
import httpx
from app.core.config import settings
from app.llm.prompts import FEW_SHOT_EXAMPLES, SYSTEM_PROMPT, EXTRACT_SYSTEM_PROMPT

class StructuredLLMClient:
    def __init__(self) -> None:
        self.provider = settings.llm_provider

    def extract_json(
        self,
        sentence: str,
        *,
        error_feedback: str | None = None,
        existing_payload: dict | None = None,
        file_context: str | None = None,
    ) -> dict:
        if self.provider == "openai":
            return self._call_openai(sentence, error_feedback=error_feedback, existing_payload=existing_payload, file_context=file_context)
        if self.provider == "ollama":
            return self._call_ollama(sentence, error_feedback=error_feedback, existing_payload=existing_payload, file_context=file_context)
        if self.provider == "groq":
            return self._call_groq(sentence, error_feedback=error_feedback, existing_payload=existing_payload, file_context=file_context)
        if self.provider == "xai":
            return self._call_xai(sentence, error_feedback=error_feedback, existing_payload=existing_payload, file_context=file_context)
        raise RuntimeError("Stub provider should use heuristic extraction instead of network calls.")

    def _build_extraction_system_prompt(self, file_context: str | None = None) -> str:
        """Build the extraction system prompt, optionally enriched with CSV file context."""
        base = EXTRACT_SYSTEM_PROMPT
        if file_context:
            base += f"\n\nUPLOADED FILE CONTEXT (use EXACT column names from this):\n{file_context}"
        return base

    def _build_user_prompt(
        self,
        sentence: str,
        *,
        error_feedback: str | None = None,
        existing_payload: dict | None = None,
    ) -> str:
        sections = [f"User request: {sentence}"]
        if existing_payload:
            sections.append(f"Existing payload: {json.dumps(existing_payload)}")
        if error_feedback:
            sections.append(f"Validation error: {error_feedback}")
        examples = "\n".join(
            f"Input: {item['input']}\nOutput: {json.dumps(item['output'])}"
            for item in FEW_SHOT_EXAMPLES
        )
        sections.append(f"Examples:\n{examples}")
        return "\n\n".join(sections)

    def _call_openai(
        self,
        sentence: str,
        *,
        error_feedback: str | None = None,
        existing_payload: dict | None = None,
        file_context: str | None = None,
    ) -> dict:
        if not settings.openai_api_key:
            raise RuntimeError("OPENAI_API_KEY is not configured.")

        payload = {
            "model": settings.openai_model,
            "messages": [
                {"role": "system", "content": self._build_extraction_system_prompt(file_context)},
                {
                    "role": "user",
                    "content": self._build_user_prompt(
                        sentence,
                        error_feedback=error_feedback,
                        existing_payload=existing_payload,
                    ),
                },
            ],
            "temperature": 0,
        }

        with httpx.Client(timeout=10.0) as client:
            response = client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.openai_api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            response.raise_for_status()

        content = response.json()["choices"][0]["message"]["content"]
        return self._extract_json_object(content)

    def _call_ollama(
        self,
        sentence: str,
        *,
        error_feedback: str | None = None,
        existing_payload: dict | None = None,
        file_context: str | None = None,
    ) -> dict:
        payload = {
            "model": settings.ollama_model,
            "messages": [
                {"role": "system", "content": self._build_extraction_system_prompt(file_context)},
                {
                    "role": "user",
                    "content": self._build_user_prompt(
                        sentence,
                        error_feedback=error_feedback,
                        existing_payload=existing_payload,
                    ),
                },
            ],
            "stream": False,
            "options": {"temperature": 0},
        }

        with httpx.Client(timeout=15.0) as client:
            response = client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            response.raise_for_status()

        content = response.json()["message"]["content"]
        return self._extract_json_object(content)

    @staticmethod
    def _extract_json_object(content: str) -> dict:
        cleaned = content.strip().strip("`")
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start == -1 or end == -1:
            raise ValueError("Model response did not include a JSON object.")
        return json.loads(cleaned[start : end + 1])

    def _call_groq(self, sentence: str, *, error_feedback: str | None = None, existing_payload: dict | None = None, file_context: str | None = None) -> dict:
        if not settings.groq_api_key:
            raise RuntimeError("GROQ_API_KEY is not configured.")
        payload = {
            "model": settings.groq_model,
            "messages": [
                {"role": "system", "content": self._build_extraction_system_prompt(file_context)},
                {"role": "user", "content": self._build_user_prompt(sentence, error_feedback=error_feedback, existing_payload=existing_payload)},
            ],
            "temperature": 0,
        }
        with httpx.Client(timeout=30.0) as client:
            response = client.post("https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.groq_api_key}", "Content-Type": "application/json"},
                json=payload)
            response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        return self._extract_json_object(content)

    def _call_xai(self, sentence: str, *, error_feedback: str | None = None, existing_payload: dict | None = None, file_context: str | None = None) -> dict:
        if not settings.xai_api_key:
            raise RuntimeError("XAI_API_KEY is not configured.")
        payload = {
            "model": settings.xai_model,
            "messages": [
                {"role": "system", "content": self._build_extraction_system_prompt(file_context)},
                {"role": "user", "content": self._build_user_prompt(sentence, error_feedback=error_feedback, existing_payload=existing_payload)},
            ],
            "temperature": 0,
        }
        with httpx.Client(timeout=30.0) as client:
            response = client.post("https://api.x.ai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.xai_api_key}", "Content-Type": "application/json"},
                json=payload)
            response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        return self._extract_json_object(content)

    def chat_completion(self, messages: list[dict], file_metadata: dict | None = None) -> str:
        messages = self._inject_file_context(messages, file_metadata)
        if self.provider == "groq": return self._chat_groq(messages)
        if self.provider == "openai": return self._chat_openai(messages)
        if self.provider == "ollama": return self._chat_ollama(messages)
        if self.provider == "xai": return self._chat_xai(messages)
        raise RuntimeError("Stub provider does not support chat.")

    def _chat_groq(self, messages: list[dict]) -> str:
        payload = {"model": settings.groq_model, "messages": messages, "temperature": 0.3}
        with httpx.Client(timeout=30.0) as client:
            response = client.post("https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.groq_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    def _chat_openai(self, messages: list[dict]) -> str:
        payload = {"model": settings.openai_model, "messages": messages, "temperature": 0.3}
        with httpx.Client(timeout=15.0) as client:
            response = client.post("https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    def _chat_ollama(self, messages: list[dict]) -> str:
        payload = {"model": settings.ollama_model, "messages": messages, "stream": False, "options": {"temperature": 0.3}}
        with httpx.Client(timeout=30.0) as client:
            response = client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            response.raise_for_status()
        return response.json()["message"]["content"]

    def _chat_xai(self, messages: list[dict]) -> str:
        payload = {"model": settings.xai_model, "messages": messages, "temperature": 0.3}
        with httpx.Client(timeout=30.0) as client:
            response = client.post("https://api.x.ai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.xai_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    async def stream_chat_completion(self, messages: list[dict], file_metadata: dict | None = None):
        messages = self._inject_file_context(messages, file_metadata)
        if self.provider == "groq":
            async for chunk in self._stream_groq(messages): yield chunk
        elif self.provider == "openai":
            async for chunk in self._stream_openai(messages): yield chunk
        elif self.provider == "ollama":
            async for chunk in self._stream_ollama(messages): yield chunk
        elif self.provider == "xai":
            async for chunk in self._stream_xai(messages): yield chunk
        else:
            full_reply = "I'm in stub mode, but here is a simulated stream of text. ChatGPT features are coming to life!"
            for word in full_reply.split(): yield word + " "

    async def _stream_groq(self, messages: list[dict]):
        payload = {"model": settings.groq_model, "messages": messages, "temperature": 0.3, "stream": True}
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream("POST", "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.groq_api_key}"}, json=payload) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data_str = line[6:]
                        if data_str == "[DONE]": break
                        try:
                            data = json.loads(data_str)
                            delta = data["choices"][0]["delta"].get("content", "")
                            if delta: yield delta
                        except Exception: continue

    async def _stream_openai(self, messages: list[dict]):
        payload = {"model": settings.openai_model, "messages": messages, "temperature": 0.3, "stream": True}
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream("POST", "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"}, json=payload) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data_str = line[6:]
                        if data_str == "[DONE]": break
                        try:
                            data = json.loads(data_str)
                            delta = data["choices"][0]["delta"].get("content", "")
                            if delta: yield delta
                        except Exception: continue

    async def _stream_ollama(self, messages: list[dict]):
        payload = {"model": settings.ollama_model, "messages": messages, "stream": True, "options": {"temperature": 0.3}}
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream("POST", f"{settings.ollama_base_url}/api/chat", json=payload) as response:
                async for line in response.aiter_lines():
                    try:
                        data = json.loads(line)
                        delta = data["message"].get("content", "")
                        if delta: yield delta
                    except Exception: continue

    async def _stream_xai(self, messages: list[dict]):
        payload = {"model": settings.xai_model, "messages": messages, "temperature": 0.3, "stream": True}
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream("POST", "https://api.x.ai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.xai_api_key}"}, json=payload) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data_str = line[6:]
                        if data_str == "[DONE]": break
                        try:
                            data = json.loads(data_str)
                            delta = data["choices"][0]["delta"].get("content", "")
                            if delta: yield delta
                        except Exception: continue

    async def chat_completion_async(self, messages: list[dict], temperature: float = 0.3) -> str:
        messages = self._inject_file_context(messages, None)
        if self.provider == "groq":
            return await self._chat_groq_async(messages, temperature)
        if self.provider == "openai":
            return await self._chat_openai_async(messages, temperature)
        if self.provider == "ollama":
            return await self._chat_ollama_async(messages, temperature)
        if self.provider == "xai":
            return await self._chat_xai_async(messages, temperature)
        return "I'm in stub mode."

    async def _chat_groq_async(self, messages: list[dict], temperature: float) -> str:
        payload = {"model": settings.groq_model, "messages": messages, "temperature": temperature}
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post("https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.groq_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    async def _chat_openai_async(self, messages: list[dict], temperature: float) -> str:
        payload = {"model": settings.openai_model, "messages": messages, "temperature": temperature}
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post("https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.openai_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    async def _chat_ollama_async(self, messages: list[dict], temperature: float) -> str:
        payload = {"model": settings.ollama_model, "messages": messages, "stream": False, "options": {"temperature": temperature}}
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            response.raise_for_status()
        return response.json()["message"]["content"]

    async def _chat_xai_async(self, messages: list[dict], temperature: float) -> str:
        payload = {"model": settings.xai_model, "messages": messages, "temperature": temperature}
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post("https://api.x.ai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.xai_api_key}"}, json=payload)
            response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

    def _inject_file_context(self, messages: list[dict], file_metadata: dict | None) -> list[dict]:
        # Create a deep copy to avoid modifying the original conversation history in the DB
        new_messages = [m.copy() for m in messages]
        
        file_context = ""
        if file_metadata and "error" not in file_metadata:
            file_context = f"""
Filename: {file_metadata.get('filename')}
Total rows: {file_metadata.get('row_count')}
Columns: {', '.join(file_metadata.get('columns', []))}

Sample data (first 3 rows):
{self._format_sample_rows(file_metadata.get('sample_rows', []))}
"""
        from app.llm.prompts import get_system_prompt
        system_content = get_system_prompt(file_context)
        
        # Inject into the system message if it exists
        for msg in new_messages:
            if msg["role"] == "system":
                msg["content"] = system_content
                return new_messages
        
        # Otherwise, prepend a new system message
        return [{"role": "system", "content": system_content}] + new_messages

    def _format_sample_rows(self, rows: list) -> str:
        if not rows:
            return "No data"
        lines = []
        for i, row in enumerate(rows, 1):
            lines.append(f"Row {i}: {row}")
        return "\n".join(lines)

async def call_llm(messages: list[dict], temperature: float = 0.3) -> str:
    from app.llm.client import StructuredLLMClient
    client = StructuredLLMClient()
    return await client.chat_completion_async(messages, temperature=temperature)
