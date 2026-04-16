# AI Troubleshooting Log

This document tracks mistakes and behavioral issues made by the AI assistant
while helping to build and maintain this project. It exists as shared context
so future AI runs can avoid repeating the same problems.

## Concepts behind this log

- **Self-correction**: the AI should be able to reason about its own mistakes,
  refine the answer and explicitly state what will be done differently next
  time (similar to approaches like Self-Refine or Reflexion).
- **Feedback loops**: user feedback such as “this was wrong because…” is
  treated as a first-class signal. The AI uses it to adjust the current
  response and future behavior, not just to fix a single output.
- **Persistent memory**: this file acts as a lightweight, human-readable memory
  of past errors and corrections that survives across sessions, so patterns of
  behavior can be avoided, not only single mistakes.

## How to use this file

- When the AI makes a mistake that is worth remembering, add a new entry
  describing:
  - What happened.
  - Why it was wrong or harmful.
  - How the AI should behave differently next time.
- Keep entries short and concrete so they are easy to scan.

## Entries

1. **Preferred communication style (global)**
   - What matters: the assistant should avoid “AI mannerisms” such as emojis,
     excessive small talk and over-explaining.
   - Expected behavior: keep answers direct, technical and concise, prioritizing
     clean code and solid documentation over decorative wording.

