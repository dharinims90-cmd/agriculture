# AgriConnect AI — Architecture Overview

## System Architecture

```text
React + Vite Frontend (5173)
  ├── REST (Axios + JWT) ──────────────┐
  ├── WebSockets (Socket.IO Client) ───┤
  └── Web Speech API (STT / TTS)       ▼
                          FastAPI + python-socketio ASGI (8000)
                                 │
          ┌──────────────────────┼──────────────────────┐
          ▼                      ▼                      ▼
   SQLAlchemy ORM         AI Service Module     ML Forecasting Module
 (SQLite / PostgreSQL)  (OpenAI/Gemini/Mock)   (scikit-learn Ridge)
```

## Database Tables (22+ Normalized Models)
`users`, `farmer_profiles`, `buyer_profiles`, `products`, `product_images`, `bids`, `bid_history`, `transactions`, `wallet_accounts`, `wallet_transactions`, `reward_accounts`, `reward_transactions`, `equipment_products`, `shopping_carts`, `orders`, `order_items`, `notifications`, `market_prices`, `market_forecasts`, `ai_conversations`, `ai_messages`, `sponsored_offers`, `otp_codes`.

## Integrity & Security
- Passwords hashed with `bcrypt` (cost factor 12).
- Role-based access control enforced on every protected endpoint via JWT dependencies.
- Atomic bidding updates using transactional locks (`with_for_update()`), unique constraints on `transactions(product_id)` and `transactions(bid_id)`.
- Idempotent wallet credits via unique `wallet_transactions(reference_id)`.
- Idempotent reward credits via unique `reward_transactions(event_key)`.
- File upload extension, MIME type, and size validation (`MAX_UPLOAD_SIZE_MB`).
- In-memory sliding-window rate limiter on auth, bidding, and AI endpoints.

## External Integrations (Ready to Enable)
1. **Agmarknet / data.gov.in:** Set `DATA_GOV_IN_API_KEY` in `backend/.env`.
2. **LLM Provider:** Set `AI_PROVIDER=openai` (+ `OPENAI_API_KEY`) or `AI_PROVIDER=gemini` (+ `GEMINI_API_KEY`).
3. **Bhashini / AI4Bharat Voice & Translation:** Set `BHASHINI_API_KEY`, `BHASHINI_USER_ID`, `BHASHINI_ENDPOINT`.
4. **PostgreSQL:** Set `DATABASE_URL=postgresql://user:pass@host:5432/dbname`.
