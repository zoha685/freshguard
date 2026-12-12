# Design document

## User stories
- As a user, I can create an account and log in so my results stay private.
- As a user, I can upload a food photo and get a freshness result and advice.
- As a user, I can search, edit and delete my past scans.
- As a user, I can see which results and foods appear most often.
- As a user, I can change my name and advice language.

## Screens (wireframes)
- Landing: title, short explanation, Start and Log in buttons, three steps.
- Scan: file picker, preview, optional food name, Check button.
- Result: photo, food, verdict, advice, probability bars, edit form.
- History: search, result filter, list, page buttons.
- Dashboard: three number cards, bar charts.

## Architecture
```mermaid
flowchart LR
  B[Browser] --> N[Next.js API on Vercel]
  N --> H[AI service on Hugging Face]
  N --> M[(MongoDB Atlas)]
```

## Database
- users: name, email (unique), passwordHash, language, failedLogins, lockedUntil, usageDay, usageCount
- scans: userId, item, aiConfirmed, itemConfidence, status, confidence, probabilities, thumbnail, note, action, feedback, modelName, timestamps

## API
- POST /api/auth/register, /api/auth/login, /api/auth/logout
- GET, POST /api/scans (login needed)
- GET, PATCH, DELETE /api/scans/:id (owner only)
- PATCH /api/profile
- GET /api/stats
