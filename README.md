# FreshGuard AI
Check from a photo whether food looks fresh, stale or spoiled.

**Live website:** https://purebite-check.vercel.app/
**Test account:** afshannaz1818@gmail.com / test.account  (use a password made only for this)

## Problem and users
People at home and in hostels often cannot tell if food is still safe to eat.

## Features
Sign up and login, photo scan, saved history with search and filter, edit and delete, dashboard, profile (English/Urdu advice), 20 scans per day.

## Tech and architecture
Next.js (pages and Node.js API), MongoDB Atlas, Python AI service on Hugging Face Spaces.

Browser -> Next.js API (Vercel) -> Hugging Face AI service
Next.js API -> MongoDB Atlas

## How the AI works
1. The browser shrinks the photo.
2. The server checks login, input and daily limit.
3. MobileNetV2 (ImageNet) identifies the food.
4. A transfer-learned MobileNetV2 grades freshness.
5. The server validates the JSON, marks confidence below 55% as Uncertain, saves it and adds a tip from the user's history.

Code: `lib/ai.js`, `app/api/scans/route.js`, `huggingface/app.py`. No text prompts are used.

## Run locally
`npm install`, copy `.env.example` to `.env.local`, fill it, then `npm run dev`.

## Limitations
A photo cannot detect smell or germs. The identifier does not know many foods (for example mango, tomato, potato); users can type the name, which skips the non-food check.

## Credits
TensorFlow/Keras MobileNetV2, Gradio, Next.js, Mongoose. Datasets: [Fresh and Stale Classification](https://www.kaggle.com/datasets/swoyam2609/fresh-and-stale-classification) (Kaggle), [Meat Freshness Image Dataset](https://www.kaggle.com/datasets/vinayakshanawad/meat-freshness-image-dataset) (Kaggle), and ImageNet weights (TensorFlow/Keras).

## AI tool use
Claude wrote the Next.js website, the API function added to the Python app and draft documents.
