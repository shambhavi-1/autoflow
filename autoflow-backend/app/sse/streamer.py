from __future__ import annotations

from collections import defaultdict
from queue import Empty, Queue
from threading import Lock
from typing import Iterator

SENTINEL = object()


def format_sse(data: str, event: str | None = None) -> str:
    lines: list[str] = []
    if event:
        lines.append(f"event: {event}")
    for line in data.splitlines() or [""]:
        lines.append(f"data: {line}")
    return "\n".join(lines) + "\n\n"


class EventBroker:
    def __init__(self) -> None:
        self._lock = Lock()
        self._queues: dict[str, list[Queue]] = defaultdict(list)

    def subscribe(self, job_id: str) -> Queue:
        queue: Queue = Queue()
        with self._lock:
            self._queues[job_id].append(queue)
        return queue

    def unsubscribe(self, job_id: str, queue: Queue) -> None:
        with self._lock:
            subscribers = self._queues.get(job_id, [])
            if queue in subscribers:
                subscribers.remove(queue)
            if not subscribers and job_id in self._queues:
                del self._queues[job_id]

    def publish(self, job_id: str, message: str, event: str = "message") -> None:
        payload = format_sse(message, event=event)
        with self._lock:
            subscribers = list(self._queues.get(job_id, []))
        for queue in subscribers:
            queue.put(payload)

    def publish_complete(self, job_id: str, message: str = "Execution finished.") -> None:
        payload = format_sse(message, event="complete")
        with self._lock:
            subscribers = list(self._queues.get(job_id, []))
        for queue in subscribers:
            queue.put(payload)
            queue.put(SENTINEL)

    def stream(self, job_id: str) -> Iterator[str]:
        queue = self.subscribe(job_id)
        try:
            yield format_sse("connected", event="ready")
            while True:
                try:
                    item = queue.get(timeout=15)
                except Empty:
                    yield ": ping\n\n"
                    continue
                if item is SENTINEL:
                    break
                yield item
        finally:
            self.unsubscribe(job_id, queue)


event_broker = EventBroker()
