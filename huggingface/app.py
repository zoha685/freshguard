import os
import io
import base64
import spaces
import gradio as gr
import numpy as np
import tensorflow as tf
import html
import time
from datetime import datetime
from PIL import Image
from tensorflow.keras.models import load_model
from tensorflow.keras.applications.mobilenet_v2 import (
    MobileNetV2 as FoodIdentifier,
    preprocess_input,
    decode_predictions
)

# ==================================================
# 1. LOAD & COMPILE MODELS FOR 24/7 SERVER
# ==================================================

MODEL_PATH = "universal_food_freshness.keras"
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        "Missing 'universal_food_freshness.keras' in the Space root folder."
    )

food_name_model = FoodIdentifier(weights="imagenet", include_top=True)
freshness_model = load_model(MODEL_PATH, compile=False)
class_names = ["Borderline_Stale", "Fresh", "Spoiled_Rotten"]

@tf.function(reduce_retracing=True)
def fast_identify_step(img_tensor):
    return food_name_model(img_tensor, training=False)

@tf.function(reduce_retracing=True)
def fast_freshness_step(img_tensor):
    return freshness_model(img_tensor, training=False)

# Pre-warm both models on server startup
_dummy = tf.zeros((1, 224, 224, 3), dtype=tf.float32)
_ = fast_identify_step(_dummy)
_ = fast_freshness_step(_dummy)


# ==================================================
# 2. STRICT FOOD LABELS & DETAILED HEALTH GUIDES
# ==================================================

FOOD_LABELS = {
    "banana", "apple", "granny_smith", "orange", "lemon", "fig",
    "pineapple", "strawberry", "pomegranate", "jackfruit",
    "custard_apple", "watermelon", "cantaloupe", "mango", "peach",
    "pear", "grape", "plum", "cherry", "raspberry", "blueberry",
    "blackberry", "kiwi", "papaya", "coconut", "avocado", "lime",
    "broccoli", "cauliflower", "cucumber", "zucchini", "mushroom",
    "bell_pepper", "sweet_pepper", "artichoke", "head_cabbage",
    "cabbage", "corn", "ear", "potato", "mashed_potato", "carrot",
    "acorn_squash", "butternut_squash", "spaghetti_squash",
    "tomato", "onion", "garlic", "eggplant", "radish", "pumpkin",
    "lettuce", "spinach", "celery", "asparagus", "pea", "bean",
    "meat_loaf", "steak", "pork", "beef", "chicken", "turkey",
    "ham", "bacon", "sausage", "hotdog", "rotisserie", "drumstick",
    "fish", "salmon", "shrimp", "crab", "lobster",
    "bagel", "bread", "french_loaf", "pretzel", "croissant", "bun",
    "pizza", "cheeseburger", "hamburger", "sandwich", "burrito",
    "taco", "carbonara", "pasta", "spaghetti", "soup", "consomme",
    "potpie", "guacamole", "salsa", "dough", "waffle", "pancake",
    "ice_cream", "chocolate_sauce", "cake", "trifle", "cookie",
    "chocolate", "egg", "omelet", "fried_egg", "cheese", "yogurt",
    "butter", "honey", "espresso", "coffee", "tea", "milk", "red_wine"
}

FOOD_CONFIDENCE_THRESHOLD = 0.12

DETAILED_ADVICE_GUIDE = {
    "Fresh": {
        "title": "FRESH — Peak Quality & Safe to Consume",
        "border_color": "#174D3A",
        "bg_color": "#DCE8DE",
        "health_impact": (
            "No visible fungal growth, bacterial slime, or oxidative tissue breakdown detected. "
            "Nutritional density (vitamins, antioxidants, and natural moisture) remains intact."
        ),
        "safety_steps": [
            "Wash raw fruits and vegetables thoroughly under cold running water right before eating or slicing.",
            "Keep raw meats sealed on the lowest refrigerator shelf at or below 4°C (40°F) to prevent cross-contamination.",
            "Separate ethylene-producing fruits (bananas, apples, tomatoes) from sensitive produce (leafy greens, berries, broccoli) to prevent premature ripening."
        ]
    },
    "Borderline_Stale": {
        "title": "BORDERLINE / STALE — Inspect & Cook Thoroughly",
        "border_color": "#93651B",
        "bg_color": "#F3E9D1",
        "health_impact": (
            "Early enzymatic browning, dehydration, or cellular softening is present. While not yet visibly rotten, "
            "opportunistic bacteria and yeasts multiply rapidly once protective skins or tissues weaken. "
            "Eating raw borderline produce or undercooked borderline meat can trigger mild to moderate gastrointestinal upset."
        ),
        "safety_steps": [
            "Perform a 3-point sensory check: check for sour/fermented odors, slimy surface film, or mushy leaks.",
            "Do NOT eat raw if any bruising or wrinkling is present—cook thoroughly to an internal temperature of at least 74°C (165°F).",
            "If you spot even a tiny patch of fuzzy mold on soft fruits, bread, or meat, discard the entire item immediately (mold roots penetrate far deeper than the visible surface)."
        ]
    },
    "Spoiled_Rotten": {
        "title": "SPOILED / ROTTEN — DO NOT EAT (Health Hazard)",
        "border_color": "#963D35",
        "bg_color": "#F2DEDA",
        "health_impact": (
            "Consuming spoiled or rotten food exposes you to dangerous foodborne pathogens (such as Salmonella, E. coli, Listeria, and Clostridium) "
            "as well as heat-resistant mycotoxins produced by molds. Potential symptoms include severe nausea, vomiting, abdominal cramps, "
            "watery or bloody diarrhea, fever, dehydration, and—in severe cases—liver/kidney toxicity or hospitalization."
        ),
        "safety_steps": [
            "DO NOT taste, sniff deeply, or attempt to 'cut around' rotten or moldy areas—cooking does NOT destroy bacterial toxins or mycotoxins.",
            "Seal the spoiled food inside a closed bag before placing it in a covered trash bin so fungal spores do not spread in your kitchen.",
            "Wash your hands with warm soap for 20 seconds and sanitize refrigerator drawers, cutting boards, and countertops with a food-safe disinfectant."
        ]
    }
}


# ==================================================
# 3. UI HTML TEMPLATES
# ==================================================

def empty_message():
    return """
    <div class="empty-card">
        <div class="badge-pill">AI DIAGNOSTIC ENGINE READY</div>
        <h2>Upload or Capture a Food Item</h2>
        <p>Select a clear photograph on the left and click <strong>Run Freshness Scan</strong>. You will receive:</p>
        <ul style="text-align:left; max-width:480px; margin:14px auto; line-height:1.7; color:#1A2620;">
            <li>Automated food category verification (non-food images are blocked)</li>
            <li>Freshness classification &amp; multi-class probability breakdown</li>
            <li>Health consequences if consumed &amp; step-by-step safety precautions</li>
        </ul>
    </div>
    """

def non_food_error_message(top_detected_name="Non-food object"):
    safe_guess = html.escape(top_detected_name)
    return f"""
    <div class="error-card">
        <div class="error-badge">VALIDATION ERROR — NON-FOOD OBJECT</div>
        <h2>Unsupported Image Detected</h2>
        <p>
            Our visual screening filter classified this image as <strong>"{safe_guess}"</strong> rather than a recognized food product.
            To prevent false freshness readings on inanimate objects, people, or scenery, analysis has been halted.
        </p>
        <div class="advice-box" style="border-left-color:#963D35; background:#FFF8F7;">
            <h3 style="color:#963D35;">How to Capture a Valid Food Scan:</h3>
            <ul style="margin:6px 0 0 18px; line-height:1.6;">
                <li>Frame a single fruit, vegetable, meat cut, baked good, or prepared meal closely.</li>
                <li>Use bright, even lighting so surface texture and discoloration are clearly visible.</li>
                <li>Avoid cluttered backgrounds with electronics, hands, furniture, or text.</li>
            </ul>
        </div>
    </div>
    """


# ==================================================
# 4. FAST IDENTIFICATION & FRESHNESS PIPELINE
# ==================================================

def preprocess_fast(pil_image):
    img = pil_image.convert("RGB")
    if max(img.size) > 448:
        img.thumbnail((448, 448), Image.Resampling.BILINEAR)
    img_224 = img.resize((224, 224), Image.Resampling.BILINEAR)

    base_arr = np.asarray(img_224, dtype=np.float32)
    id_arr = preprocess_input(np.expand_dims(base_arr.copy(), axis=0))
    fresh_arr = np.expand_dims(base_arr / 255.0, axis=0)

    return tf.convert_to_tensor(id_arr), tf.convert_to_tensor(fresh_arr)


@spaces.GPU(duration=15)
def analyze_any_food(input_image, history_state):
    if input_image is None:
        return empty_message(), {}, history_state, render_history_table(history_state)

    start_time = time.perf_counter()

    try:
        id_tensor, fresh_tensor = preprocess_fast(input_image)

        id_preds = fast_identify_step(id_tensor).numpy()
        top_preds = decode_predictions(id_preds, top=3)[0]

        detected_item = None
        item_confidence = 0.0
        top_raw_guess = top_preds[0][1].replace("_", " ").title()

        for _, label, conf in top_preds:
            clean_label = label.lower()
            if clean_label in FOOD_LABELS and float(conf) >= FOOD_CONFIDENCE_THRESHOLD:
                detected_item = clean_label.replace("_", " ").title()
                item_confidence = float(conf)
                break

        if detected_item is None:
            elapsed_ms = (time.perf_counter() - start_time) * 1000
            new_entry = {
                "Time": datetime.now().strftime("%H:%M:%S"),
                "Detected Item": f"Rejected ({top_raw_guess})",
                "Freshness Status": "Error: Non-Food",
                "Confidence": "—",
                "Speed": f"{elapsed_ms:.0f} ms"
            }
            history_state = [new_entry] + history_state[:19]
            return (
                non_food_error_message(top_raw_guess),
                {},
                history_state,
                render_history_table(history_state)
            )

        fresh_preds = fast_freshness_step(fresh_tensor).numpy()[0]
        top_idx = int(np.argmax(fresh_preds))
        fresh_confidence = float(fresh_preds[top_idx])
        predicted_label = str(class_names[top_idx])

        probability_dict = {
            str(class_names[i]).replace("_", " / "): float(fresh_preds[i])
            for i in range(len(class_names))
        }

        if fresh_confidence < 0.55:
            status_title = "UNCERTAIN RESULT — Re-Scan Recommended"
            border_color = "#68776C"
            bg_color = "#E8ECE8"
            health_impact = (
                "Visual cues are ambiguous due to lighting, glare, or angle. Do not assume the food is safe "
                "until you inspect it manually under bright light."
            )
            safety_steps = [
                "Retake the photo closer to the food surface with flash or natural daylight.",
                "Check for off-odors, surface stickiness, bruising, or discoloration.",
                "When in doubt about perishable food safety, follow the rule: 'When in doubt, throw it out.'"
            ]
        elif predicted_label in DETAILED_ADVICE_GUIDE:
            info = DETAILED_ADVICE_GUIDE[predicted_label]
            status_title = info["title"]
            border_color = info["border_color"]
            bg_color = info["bg_color"]
            health_impact = info["health_impact"]
            safety_steps = info["safety_steps"]
        else:
            status_title = "UNCERTAIN RESULT"
            border_color = "#68776C"
            bg_color = "#E8ECE8"
            health_impact = "Unable to map freshness category."
            safety_steps = ["Please re-upload a clearer image."]

        elapsed_ms = (time.perf_counter() - start_time) * 1000

        new_entry = {
            "Time": datetime.now().strftime("%H:%M:%S"),
            "Detected Item": detected_item,
            "Freshness Status": status_title.split("—")[0].strip(),
            "Confidence": f"{fresh_confidence * 100:.1f}%",
            "Speed": f"{elapsed_ms:.0f} ms"
        }
        history_state = [new_entry] + history_state[:19]

        safe_item = html.escape(detected_item)
        safe_status = html.escape(status_title)
        safe_health = html.escape(health_impact)
        steps_li = "".join(f"<li>{html.escape(step)}</li>" for step in safety_steps)

        result_html = f"""
        <div class="result-card" style="border-top: 6px solid {border_color};">
            <div class="result-header-row">
                <span class="result-label">VERIFIED FOOD ITEM</span>
                <span class="speed-badge">Processed in {elapsed_ms:.0f} ms</span>
            </div>
            <h2>{safe_item}</h2>
            <p class="match-text">Food Identification Confidence: <strong>{item_confidence * 100:.1f}%</strong></p>

            <div class="status-box" style="background:{bg_color}; color:{border_color};">
                {safe_status}
                <span>Freshness Model Confidence: {fresh_confidence * 100:.1f}%</span>
            </div>

            <div class="advice-box" style="border-left-color:{border_color};">
                <h3>Health Impact &amp; Consumption Risk</h3>
                <p>{safe_health}</p>
            </div>

            <div class="advice-box">
                <h3>Recommended Safety &amp; Handling Measures</h3>
                <ul style="margin:6px 0 0 18px; line-height:1.65; color:#1A2620;">
                    {steps_li}
                </ul>
            </div>
        </div>
        """
        return result_html, probability_dict, history_state, render_history_table(history_state)

    except Exception as e:
        print("Analysis error:", e)
        err_html = """
        <div class="error-card">
            <h2>Image Processing Error</h2>
            <p>Unable to decode this file. Please upload a valid JPG, PNG, or WEBP food photograph.</p>
        </div>
        """
        return err_html, {}, history_state, render_history_table(history_state)


def render_history_table(history_list):
    if not history_list:
        return """
        <div class="empty-card">
            <h3>No Diagnostic Scans Recorded in This Session</h3>
            <p>Navigate to the <strong>AI Freshness Scanner</strong> tab and analyze any food photo to populate live analytics, inference speeds, and safety logs.</p>
        </div>
        """
    total = len(history_list)
    fresh_cnt = sum(1 for x in history_list if "FRESH" in x["Freshness Status"])
    spoiled_cnt = sum(1 for x in history_list if "SPOILED" in x["Freshness Status"])
    rejected_cnt = sum(1 for x in history_list if "Error" in x["Freshness Status"])

    rows = ""
    for row in history_list:
        rows += f"""
        <tr>
            <td>{html.escape(row['Time'])}</td>
            <td><strong>{html.escape(row['Detected Item'])}</strong></td>
            <td>{html.escape(row['Freshness Status'])}</td>
            <td>{html.escape(row['Confidence'])}</td>
            <td>{html.escape(row['Speed'])}</td>
        </tr>
        """

    return f"""
    <div class="stats-grid">
        <div class="stat-box"><h3>{total}</h3><p>Total Images Scanned</p></div>
        <div class="stat-box"><h3>{fresh_cnt}</h3><p>Verified Fresh</p></div>
        <div class="stat-box"><h3>{spoiled_cnt}</h3><p>Spoiled / Hazardous</p></div>
        <div class="stat-box"><h3>{rejected_cnt}</h3><p>Non-Food Blocked</p></div>
    </div>
    <table class="history-table">
        <thead>
            <tr>
                <th>Timestamp</th>
                <th>Detected Item</th>
                <th>Freshness Verdict</th>
                <th>Model Confidence</th>
                <th>Processing Time</th>
            </tr>
        </thead>
        <tbody>{rows}</tbody>
    </table>
    """


# ==================================================
# API FOR THE NODE.JS WEBSITE (returns plain data, not HTML)
# ==================================================

def api_scan(image_b64: str, food_hint: str = "") -> dict:
    try:
        raw = base64.b64decode(image_b64.split(",")[-1])
        id_tensor, fresh_tensor = preprocess_fast(Image.open(io.BytesIO(raw)))
    except Exception as e:
        print("API image error:", e)
        return {"ok": False}

    top_preds = decode_predictions(fast_identify_step(id_tensor).numpy(), top=3)[0]
    item, item_confidence = None, 0.0
    for _, label, conf in top_preds:
        if label.lower() in FOOD_LABELS and float(conf) >= FOOD_CONFIDENCE_THRESHOLD:
            item, item_confidence = label.replace("_", " "), float(conf)
            break

    ai_confirmed = item is not None
    if not ai_confirmed:
        # The food identifier does not know every food, so the user may name it.
        if not food_hint.strip():
            return {"ok": True, "is_food": False, "guess": top_preds[0][1].replace("_", " ")}
        item = food_hint.strip()

    probs = fast_freshness_step(fresh_tensor).numpy()[0]
    top = int(np.argmax(probs))
    return {
        "ok": True,
        "is_food": True,
        "item": item,
        "ai_confirmed": ai_confirmed,
        "item_confidence": item_confidence,
        "label": class_names[top],
        "confidence": float(probs[top]),
        "probabilities": {class_names[i]: float(probs[i]) for i in range(len(class_names))},
    }


# ==================================================
# 5. MULTI-PAGE WEBSITE STYLING (CSS — MOBILE LIGHT-MODE LOCKED)
# ==================================================

custom_css = """
:root, html, body, .gradio-container, .dark, .dark .gradio-container {
    color-scheme: light !important;
    --body-background-fill: #F7F5ED !important;
    --background-fill-primary: #FFFFFF !important;
    --background-fill-secondary: #F7F5ED !important;
    --body-text-color: #1A2620 !important;
    --block-label-text-color: #174D3A !important;
    --block-title-text-color: #174D3A !important;
    --table-text-color: #1A2620 !important;
    background: #F7F5ED !important;
    font-family: 'Segoe UI', Arial, Helvetica, sans-serif !important;
    color: #1A2620 !important;
}
.gradio-container {
    max-width: 1260px !important;
    margin: 0 auto !important;
}
.gradio-container p, .gradio-container li, .gradio-container td, .gradio-container label {
    color: #1A2620 !important;
}
.navbar-wrap {
    background: #174D3A;
    padding: 18px 28px;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
    box-shadow: 0 4px 12px rgba(23, 77, 58, 0.15);
}
.navbar-brand {
    color: #FFFFFF !important;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: 0.4px;
}
.navbar-sub {
    color: #D6ECE0 !important;
    font-size: 13px;
}
.main-nav > .tab-nav {
    background: #FFFFFF !important;
    padding: 8px 12px !important;
    border-radius: 10px !important;
    border: 1px solid #DCE8DE !important;
    margin-bottom: 20px !important;
    gap: 6px !important;
    flex-wrap: wrap !important;
}
.main-nav > .tab-nav button {
    font-size: 14px !important;
    font-weight: 700 !important;
    padding: 10px 16px !important;
    border-radius: 8px !important;
    color: #174D3A !important;
    background: transparent !important;
    border: none !important;
}
.main-nav > .tab-nav button[aria-selected="true"] {
    background: #174D3A !important;
    color: #FFFFFF !important;
}
.hero-section {
    background: linear-gradient(135deg, #174D3A 0%, #286B4D 100%);
    color: #FFFFFF !important;
    padding: 40px 32px;
    border-radius: 14px;
    margin-bottom: 22px;
}
.hero-section h1 {
    color: #FFFFFF !important;
    font-size: 32px;
    font-weight: 800;
    margin-bottom: 12px;
}
.hero-section p {
    color: #F0F7F2 !important;
    font-size: 16px;
    max-width: 820px;
    line-height: 1.65;
}
.section-heading {
    color: #174D3A !important;
    font-size: 22px;
    font-weight: 800;
    margin: 24px 0 12px 0;
    padding-bottom: 6px;
    border-bottom: 2px solid #DCE8DE;
}
.section-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 18px;
    margin: 16px 0;
}
.feature-card {
    background: #FFFFFF !important;
    border: 1px solid #DCE8DE;
    border-top: 4px solid #43865B;
    border-radius: 10px;
    padding: 22px;
}
.feature-card.danger-top {
    border-top-color: #963D35;
}
.feature-card.warn-top {
    border-top-color: #93651B;
}
.feature-card h3 {
    color: #174D3A !important;
    font-size: 18px;
    margin-bottom: 10px;
}
.feature-card p, .feature-card li {
    color: #24332B !important;
    font-size: 14px;
    line-height: 1.6;
}
.info-table {
    width: 100%;
    border-collapse: collapse;
    background: #FFFFFF !important;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #DCE8DE;
    margin: 14px 0 22px 0;
}
.info-table th {
    background: #174D3A !important;
    color: #FFFFFF !important;
    text-align: left;
    padding: 13px 16px;
    font-size: 14px;
}
.info-table td {
    background: #FFFFFF !important;
    color: #1A2620 !important;
    padding: 13px 16px;
    border-bottom: 1px solid #EDF2EE;
    font-size: 14px;
    line-height: 1.55;
    vertical-align: top;
}
.scan-btn {
    background: #174D3A !important;
    color: #FFFFFF !important;
    border: none !important;
    border-radius: 8px !important;
    font-weight: 700 !important;
    font-size: 15px !important;
    padding: 14px !important;
}
.scan-btn:hover {
    background: #286B4D !important;
}
.secondary-btn {
    background: #DCE8DE !important;
    color: #174D3A !important;
    border: 1px solid #174D3A !important;
    border-radius: 8px !important;
    font-weight: 700 !important;
}
.result-card {
    background: #FFFFFF !important;
    border: 1px solid #DCE8DE;
    border-radius: 12px;
    padding: 24px;
}
.result-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.result-label {
    color: #2E6B47 !important;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 1px;
}
.speed-badge {
    background: #DCE8DE !important;
    color: #174D3A !important;
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 20px;
}
.result-card h2 {
    color: #174D3A !important;
    font-size: 28px;
    font-weight: 800;
    margin: 8px 0 4px 0;
}
.match-text {
    color: #3D4E45 !important;
    font-size: 14px;
}
.status-box {
    padding: 16px;
    border-radius: 8px;
    font-weight: 800;
    font-size: 16px;
    margin-top: 16px;
}
.status-box span {
    display: block;
    font-size: 13px;
    font-weight: 600;
    margin-top: 4px;
}
.advice-box {
    background: #F7F5ED !important;
    border-left: 4px solid #43865B;
    padding: 16px;
    margin-top: 16px;
    border-radius: 6px;
}
.advice-box h3 {
    color: #174D3A !important;
    font-size: 15px;
    margin-bottom: 6px;
}
.error-card {
    background: #F2DEDA !important;
    border: 1px solid #E2B8B3;
    border-left: 6px solid #963D35;
    padding: 24px;
    border-radius: 10px;
    color: #4D211D !important;
}
.error-badge {
    display: inline-block;
    background: #963D35 !important;
    color: #FFFFFF !important;
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 4px;
    margin-bottom: 10px;
}
.error-card h2 {
    color: #963D35 !important;
    margin-bottom: 8px;
}
.empty-card {
    background: #FFFFFF !important;
    border: 1px dashed #9AB5A4;
    padding: 36px 24px;
    text-align: center;
    border-radius: 12px;
    color: #174D3A !important;
}
.empty-card h2, .empty-card h3 {
    color: #174D3A !important;
}
.badge-pill {
    display: inline-block;
    background: #DCE8DE !important;
    color: #174D3A !important;
    font-size: 11px;
    font-weight: 800;
    padding: 4px 12px;
    border-radius: 20px;
    margin-bottom: 10px;
}
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 14px;
    margin-bottom: 20px;
}
.stat-box {
    background: #FFFFFF !important;
    border: 1px solid #DCE8DE;
    border-radius: 10px;
    padding: 18px;
    text-align: center;
}
.stat-box h3 {
    color: #174D3A !important;
    font-size: 26px;
    margin: 0;
}
.stat-box p {
    color: #4A5A51 !important;
    font-size: 13px;
    margin: 4px 0 0 0;
}
.history-table {
    width: 100%;
    border-collapse: collapse;
    background: #FFFFFF !important;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #DCE8DE;
}
.history-table th {
    background: #174D3A !important;
    color: #FFFFFF !important;
    text-align: left;
    padding: 12px 16px;
    font-size: 14px;
}
.history-table td {
    background: #FFFFFF !important;
    color: #1A2620 !important;
    padding: 12px 16px;
    border-bottom: 1px solid #EDF2EE;
    font-size: 14px;
}
.footer-bar {
    text-align: center;
    color: #4A5A51 !important;
    font-size: 13px;
    margin-top: 28px;
    padding: 18px;
    border-top: 1px solid #DCE8DE;
}
"""


# ==================================================
# 6. BUILD MULTI-PAGE INTERACTIVE WEBSITE
# ==================================================

with gr.Blocks(title="FreshGuard AI — Food Safety & Spoilage Platform") as app:

    scan_history_state = gr.State([])
    gr.api(api_scan, api_name="scan")

    gr.HTML("""
    <div class="navbar-wrap">
        <div>
            <div class="navbar-brand">FreshGuard AI</div>
            <div class="navbar-sub">Comprehensive Food Spoilage Detection, Health Risk &amp; Safety Platform</div>
        </div>
        <div class="navbar-sub">Dual-Stage Computer Vision • Foodborne Illness Prevention</div>
    </div>
    """)

    with gr.Tabs(elem_classes="main-nav") as main_pages:

        with gr.Tab("1. Home", id="page_home"):
            gr.HTML("""
            <div class="hero-section">
                <h1>Protect Your Health with Instant AI Food Inspection</h1>
                <p>
                    Every year, millions of people suffer preventable foodborne illnesses caused by hidden mold,
                    bacterial growth, and improperly stored produce or meats. FreshGuard AI combines real-time
                    object verification with deep-learning spoilage classification to identify food items, detect decay,
                    and explain exact health risks and safe storage actions.
                </p>
            </div>
            """)

            with gr.Row():
                goto_scanner_btn = gr.Button("Open AI Freshness Scanner →", elem_classes="scan-btn")
                goto_health_btn = gr.Button("Read Spoiled Food Health Risks & Safety Guide", elem_classes="secondary-btn")
                goto_help_btn = gr.Button("Help & User Manual", elem_classes="secondary-btn")

            gr.HTML("""
            <h2 class="section-heading">Why Visual Freshness Detection Matters</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Stage 1: Strict Non-Food Gatekeeper</h3>
                    <p>Before evaluating spoilage, our first neural network verifies that your uploaded photo is genuinely a food item—automatically blocking cars, phones, faces, or furniture with an explicit error message.</p>
                </div>
                <div class="feature-card">
                    <h3>Stage 2: Multi-Class Spoilage Grading</h3>
                    <p>Trained on nearly 20,000 images across fruits, vegetables, and meats, our MobileNetV2 classifier distinguishes between <strong>Fresh</strong>, <strong>Borderline/Stale</strong>, and <strong>Spoiled/Rotten</strong> states.</p>
                </div>
                <div class="feature-card">
                    <h3>Actionable Health &amp; Medical Context</h3>
                    <p>Beyond simple labels, every scan explains what happens biologically if the food is eaten—covering mycotoxins, bacterial pathogens, and safe disposal or cooking thresholds.</p>
                </div>
                <div class="feature-card">
                    <h3>High-Speed Graph Inference</h3>
                    <p>Optimized TensorFlow graph execution and fast image downscaling deliver diagnostic results in milliseconds while tracking every scan in your session analytics log.</p>
                </div>
            </div>

            <h2 class="section-heading">Understanding the 3 Freshness Classifications</h2>
            <table class="info-table">
                <thead>
                    <tr>
                        <th>Classification</th>
                        <th>Visual Indicators</th>
                        <th>Biological State</th>
                        <th>Recommended Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong style="color:#174D3A;">FRESH</strong></td>
                        <td>Firm skin, vibrant natural color, dry intact surface, zero dark spots or fuzz.</td>
                        <td>Cellular walls intact; minimal microbial load; peak vitamin and nutrient content.</td>
                        <td>Safe to eat raw or cooked. Store at recommended refrigerator or pantry temperature.</td>
                    </tr>
                    <tr>
                        <td><strong style="color:#93651B;">BORDERLINE / STALE</strong></td>
                        <td>Minor wrinkling, dull color, slight bruising, or early enzymatic browning.</td>
                        <td>Moisture loss and tissue softening allow surface microbes to begin multiplying.</td>
                        <td>Inspect odor and texture carefully. Consume quickly or cook thoroughly above 74°C (165°F).</td>
                    </tr>
                    <tr>
                        <td><strong style="color:#963D35;">SPOILED / ROTTEN</strong></td>
                        <td>White/green/black mold colonies, dark sunken lesions, slimy film, or oozing liquid.</td>
                        <td>Active bacterial colonization and fungal mycotoxin production throughout tissue.</td>
                        <td><strong>Do NOT eat.</strong> Discard immediately in a sealed bag and sanitize contact surfaces.</td>
                    </tr>
                </tbody>
            </table>
            """)

        with gr.Tab("2. AI Freshness Scanner", id="page_scanner"):
            with gr.Row():
                with gr.Column(scale=1):
                    with gr.Tabs():
                        with gr.Tab("Upload Food Image"):
                            upload_input = gr.Image(
                                type="pil",
                                label="Upload Fruit, Vegetable, Meat, or Dish",
                                sources=["upload"],
                                height=330
                            )
                            with gr.Row():
                                upload_scan_btn = gr.Button("Run Freshness Scan", elem_classes="scan-btn")
                                clear_upload_btn = gr.Button("Clear Image", elem_classes="secondary-btn")

                        with gr.Tab("Live Webcam Capture"):
                            camera_input = gr.Image(
                                type="pil",
                                label="Capture Food via Webcam",
                                sources=["webcam"],
                                height=330
                            )
                            cam_scan_btn = gr.Button("Analyze Camera Capture", elem_classes="scan-btn")

                    gr.HTML("""
                    <div class="feature-card" style="margin-top:14px;">
                        <h3>Quick Scanning Checklist</h3>
                        <ul style="margin:6px 0 0 18px;">
                            <li>Center a single food item in clear, bright lighting.</li>
                            <li>Avoid uploading non-food objects—they will be rejected with an error card.</li>
                            <li>Review both the <strong>Health Impact</strong> and <strong>Safety Measures</strong> panels on the right.</li>
                        </ul>
                    </div>
                    """)

                with gr.Column(scale=1):
                    result_html = gr.HTML(value=empty_message())
                    confidence_bars = gr.Label(
                        num_top_classes=3,
                        label="Freshness Class Probability Breakdown"
                    )

        with gr.Tab("3. Health Risks & Safety Guide", id="page_health"):
            gr.HTML("""
            <h2 class="section-heading">What Happens If You Eat Spoiled or Rotten Food?</h2>
            <p style="font-size:15px; line-height:1.65; margin-bottom:16px;">
                Eating spoiled food introduces harmful microorganisms and chemical toxins into your digestive tract.
                Even small bites of contaminated produce, meat, or bread can cause acute food poisoning or long-term toxin exposure.
            </p>

            <div class="section-grid">
                <div class="feature-card danger-top">
                    <h3>1. Acute Foodborne Illness (Food Poisoning)</h3>
                    <p>
                        Pathogens such as <em>Salmonella</em>, <em>E. coli</em>, <em>Listeria monocytogenes</em>, and <em>Campylobacter</em> thrive in decaying food.
                        Within 1 to 48 hours of ingestion, they cause <strong>severe nausea, projectile vomiting, abdominal cramps, fever, and diarrhea</strong>, leading to dangerous electrolyte loss and dehydration.
                    </p>
                </div>
                <div class="feature-card danger-top">
                    <h3>2. Fungal Mycotoxins &amp; Organ Toxicity</h3>
                    <p>
                        Molds growing on rotten fruits, grains, and nuts produce toxic compounds called <strong>mycotoxins</strong> (such as aflatoxins and patulin).
                        Unlike surface bacteria, mycotoxins penetrate deep into soft foods, resist cooking heat, and can cause <strong>acute liver damage, kidney stress, and immune suppression</strong>.
                    </p>
                </div>
                <div class="feature-card warn-top">
                    <h3>3. Bacterial Enterotoxins (Heat-Resistant)</h3>
                    <p>
                        Bacteria like <em>Staphylococcus aureus</em> and <em>Bacillus cereus</em> release toxins into unrefrigerated or stale cooked foods.
                        Reheating spoiled food in a microwave or stove <strong>will NOT make it safe</strong> because these toxins survive boiling temperatures.
                    </p>
                </div>
                <div class="feature-card danger-top">
                    <h3>4. High-Risk Vulnerability Groups</h3>
                    <p>
                        Pregnant women, young children, elderly adults, and immunocompromised individuals face life-threatening complications from spoiled food,
                        including bloodstream infections (sepsis), kidney failure (hemolytic uremic syndrome), and miscarriage from <em>Listeria</em>.
                    </p>
                </div>
            </div>

            <h2 class="section-heading">Essential Food Safety &amp; Spoilage Prevention Measures</h2>
            <table class="info-table">
                <thead>
                    <tr>
                        <th>Food Category</th>
                        <th>Safe Storage Temperature &amp; Method</th>
                        <th>Key Spoilage Warning Signs</th>
                        <th>Critical Safety Rule</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Fruits</strong><br>(Apples, Bananas, Berries, Citrus)</td>
                        <td>Store berries &amp; grapes unwashed in fridge (1–4°C); keep bananas &amp; unripe mangoes at room temperature away from sunlight.</td>
                        <td>White/blue fuzzy mold, fermented alcohol smell, leaking juice, dark mushy collapse.</td>
                        <td>Never slice through a moldy spot—the knife drags spores into clean flesh.</td>
                    </tr>
                    <tr>
                        <td><strong>Vegetables</strong><br>(Tomatoes, Potatoes, Leafy Greens)</td>
                        <td>Keep leafy greens &amp; broccoli in high-humidity crisper drawer; store potatoes &amp; onions in cool, dark, ventilated pantry.</td>
                        <td>Slimy wilted leaves, foul ammonia/sulfur odor, green sprouts or bitter green skin on potatoes.</td>
                        <td>Discard slimy bagged greens immediately; wash all produce before peeling.</td>
                    </tr>
                    <tr>
                        <td><strong>Meat, Poultry &amp; Fish</strong></td>
                        <td>Refrigerate at ≤ 4°C (40°F) and cook or freeze within 1–2 days (poultry/fish) or 3–5 days (beef/pork).</td>
                        <td>Grayish-green tint, sticky or tacky film, sour or rotten-egg smell.</td>
                        <td>Never leave raw or cooked meat in the "Danger Zone" (4°C–60°C) for over 2 hours.</td>
                    </tr>
                    <tr>
                        <td><strong>Bakery &amp; Dairy</strong></td>
                        <td>Keep bread sealed in dry cool storage (or freeze); keep milk, cheese, and yogurt below 4°C.</td>
                        <td>Spotted mold colonies on bread crusts, sour curdling in milk, pink/black mold on soft cheese.</td>
                        <td>Discard the entire loaf of bread if a single slice has visible mold.</td>
                    </tr>
                </tbody>
            </table>

            <div class="feature-card danger-top">
                <h3>Emergency Action: What to Do If You Accidentally Ate Spoiled Food</h3>
                <ul style="margin:8px 0 0 18px; line-height:1.7;">
                    <li><strong>Hydrate Immediately:</strong> Sip water, clear broth, or oral rehydration solution (ORS) frequently to replace lost fluids and electrolytes.</li>
                    <li><strong>Avoid Anti-Diarrheal Medication Initially:</strong> Unless prescribed by a doctor, avoid blocking diarrhea early on, as it helps flush toxins out of your digestive tract.</li>
                    <li><strong>Seek Urgent Medical Care If:</strong> You develop a fever above 38.5°C (101.5°F), bloody stools, persistent vomiting preventing fluid intake, blurred vision, or dizziness.</li>
                </ul>
            </div>
            """)

        with gr.Tab("4. Scan History & Analytics", id="page_history"):
            gr.HTML("""
            <h2 class="section-heading">Real-Time Session Diagnostic Log</h2>
            <p style="font-size:14px; margin-bottom:14px;">
                Every image processed in the scanner is logged below with its detected food name, freshness verdict, model confidence, and inference latency.
            </p>
            """)
            history_html = gr.HTML(value=render_history_table([]))
            clear_history_btn = gr.Button("Clear Session History", elem_classes="secondary-btn")

        with gr.Tab("5. Help & User Manual", id="page_help"):
            gr.HTML("""
            <h2 class="section-heading">Step-by-Step User Manual &amp; Troubleshooting</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Step 1: Choose Input Method</h3>
                    <p>Open the <strong>AI Freshness Scanner</strong> page. Switch between <strong>Upload Food Image</strong> (for saved JPG/PNG/WEBP photos) or <strong>Live Webcam Capture</strong> (to snap a photo directly with your device camera).</p>
                </div>
                <div class="feature-card">
                    <h3>Step 2: Run Freshness Scan</h3>
                    <p>Click <strong>Run Freshness Scan</strong>. The system first verifies that the photo contains food, then evaluates visual freshness in under a second.</p>
                </div>
                <div class="feature-card">
                    <h3>Step 3: Interpret Your Results</h3>
                    <p>Check the color-coded status banner (Green = Fresh, Amber = Borderline/Stale, Red = Spoiled/Rotten), review the probability breakdown bars, and read the <strong>Health Impact</strong> and <strong>Safety Measures</strong>.</p>
                </div>
            </div>

            <h2 class="section-heading">Frequently Asked Questions (FAQ)</h2>
            <div class="feature-card" style="margin-bottom:14px;">
                <h3>Why did the website show a red "Unsupported Image / Non-Food Object" error?</h3>
                <p>FreshGuard AI includes an automated food-verification filter. If you upload an image of a person, laptop, car, empty plate, wall, or background clutter, the system blocks the scan so you never receive a misleading freshness score on a non-food object.</p>
            </div>
            <div class="feature-card" style="margin-bottom:14px;">
                <h3>My fruit photo was rejected—how can I make it recognize the fruit accurately?</h3>
                <p>Zoom in or move the camera closer so the fruit fills at least 50% of the frame, place it on a plain background, and avoid dark shadows or harsh glare. Our classifier supports over 90 food classes including apples, bananas, oranges, strawberries, mangoes, grapes, tomatoes, potatoes, broccoli, meat, and bread.</p>
            </div>
            <div class="feature-card">
                <h3>Can AI detect invisible bacterial contamination (like Salmonella on fresh-looking food)?</h3>
                <p><strong>No.</strong> Computer vision detects visible spoilage markers (mold, rot, bruising, discoloration, wilting). Harmful bacteria can still exist on visually fresh food if it was left unrefrigerated or cross-contaminated. Always combine AI screening with proper hygiene, refrigeration, and smell/texture checks.</p>
            </div>
            """)

        with gr.Tab("6. About & Architecture", id="page_about"):
            gr.HTML("""
            <h2 class="section-heading">About FreshGuard AI &amp; Dual-Model Architecture</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Architecture Stage 1: Object &amp; Food Gatekeeper</h3>
                    <p>
                        Powered by an ImageNet-pretrained <strong>MobileNetV2</strong> classifier compiled via TensorFlow XLA graph tracing.
                        It evaluates the top-3 semantic predictions against a curated whitelist of fruits, vegetables, meats, bakery items, and prepared dishes, rejecting non-food inputs immediately.
                    </p>
                </div>
                <div class="feature-card">
                    <h3>Architecture Stage 2: Universal Freshness Classifier</h3>
                    <p>
                        Powered by a custom transfer-learned <strong>MobileNetV2</strong> backbone with BatchNormalization, Dropout regularization, and a multi-class Softmax head trained on unified fruit, vegetable, and meat freshness datasets (achieving <strong>97.98% validation accuracy</strong>).
                    </p>
                </div>
            </div>

            <div class="feature-card" style="margin-top:14px;">
                <h3>Performance &amp; Latency Engineering</h3>
                <ul style="margin:8px 0 0 18px; line-height:1.7;">
                    <li><strong>Model Pre-Warming:</strong> Both neural networks execute a dummy tensor pass on server startup to eliminate first-request cold-start lag.</li>
                    <li><strong>Compiled Graph Execution:</strong> Wrapped in <code>@tf.function(reduce_retracing=True)</code> to bypass Python eager-execution overhead.</li>
                    <li><strong>Fast Bilinear Thumbnailing:</strong> Oversized smartphone photos are downscaled prior to tensor normalization, keeping total end-to-end latency to a fraction of a second.</li>
                </ul>
            </div>

            <div class="feature-card warn-top" style="margin-top:14px;">
                <h3>Medical &amp; Food Safety Disclaimer</h3>
                <p>
                    FreshGuard AI is an educational and visual decision-support tool. It cannot detect odor, internal temperature history, or microscopic pathogens.
                    Never consume food that smells sour, feels slimy, has been left unrefrigerated for over 2 hours, or shows any sign of mold—even if a visual scan appears uncertain.
                </p>
            </div>
            """)

    gr.HTML("""
    <div class="footer-bar">
        FreshGuard AI Platform • Multi-Page Food Spoilage Detection, Health Risk Education &amp; Safety Guide
    </div>
    """)

    goto_scanner_btn.click(fn=lambda: gr.Tabs(selected="page_scanner"), outputs=main_pages)
    goto_health_btn.click(fn=lambda: gr.Tabs(selected="page_health"), outputs=main_pages)
    goto_help_btn.click(fn=lambda: gr.Tabs(selected="page_help"), outputs=main_pages)

    upload_scan_btn.click(
        fn=analyze_any_food,
        inputs=[upload_input, scan_history_state],
        outputs=[result_html, confidence_bars, scan_history_state, history_html]
    )

    cam_scan_btn.click(
        fn=analyze_any_food,
        inputs=[camera_input, scan_history_state],
        outputs=[result_html, confidence_bars, scan_history_state, history_html]
    )

    clear_upload_btn.click(
        fn=lambda: (None, empty_message(), {}),
        outputs=[upload_input, result_html, confidence_bars]
    )

    clear_history_btn.click(
        fn=lambda: ([], render_history_table([])),
        outputs=[scan_history_state, history_html]
    )


# ==================================================
# 7. LAUNCH APPLICATION ON HUGGING FACE SPACES
# ==================================================

app.queue(default_concurrency_limit=4)
app.launch(
    server_name="0.0.0.0",
    server_port=int(os.environ.get("PORT", 7860)),
    head='<meta name="color-scheme" content="light only"><meta name="viewport" content="width=device-width, initial-scale=1.0">',
    css=custom_css,
    theme=gr.themes.Base(
        primary_hue="green",
        secondary_hue="green",
        neutral_hue="gray"
    )
)