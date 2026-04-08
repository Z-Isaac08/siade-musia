---
name: interview_agent
description: Enforces a brief, concise interview protocol before planning or execution to ensure high alignment.
---

# Interview Agent Skill

This skill defines the workflow for refining task understanding through a structured interview process.

## Instructions
1. **Trigger**: When a new task, architectural directive, or feature request is received.
2. **Action**: Stop and generate 3-5 brief, terse questions.
3. **Format**:
   - Use `ask_question` tool where available or provide a clear list in the response.
   - Use multiple-choice options (A, B, C) where possible to minimize user friction.
   - Keep each question under 20 words.
4. **Stopping Condition**: Do NOT proceed to creating an `implementation_plan.md` or writing code until the user has responded to the interview.

## Example Interaction
**User**: "Add a login page."
**Agent**:
"To refine the login implementation, please clarify:
1. **Auth Method**: [A] JWT via REST, [B] OAuth2, [C] Custom Session?
2. **UI Style**: [A] Glassmorphism Dark, [B] Minimalist Corporate, [C] High-Tech Futuristic?
3. **Persistance**: [A] LocalStorage, [B] HttpOnly Cookies?"
