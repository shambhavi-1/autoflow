import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.llm.extractor import extract_intent

# Use the attendance_sample.csv from the project root
csv_path = r"D:\college-s\New project\attendance_sample.csv"

sentence = "Send a telegram reminder to customers overdue by more than 7 days every Saturday at 7:20AM"

# Try with a dummy due.csv path (no file) first
print("=== Test 1: No file (stub/heuristic fallback for dynamic templates) ===")
try:
    result = extract_intent(sentence, data_source_path=None)
    print("SUCCESS:", result)
except Exception as e:
    print("ERROR:", e)

print()
print("=== Test 2: With the attendance CSV (file context injected) ===")
try:
    result = extract_intent(sentence, data_source_path=csv_path)
    print("SUCCESS:", result)
except Exception as e:
    import traceback
    traceback.print_exc()
