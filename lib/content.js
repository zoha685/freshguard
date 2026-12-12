// Page text for the information pages (fixed text written by us, safe to render).
export const HERO = `<div class="hero-section">
                <h1>Protect Your Health with Instant AI Food Inspection</h1>
                <p>
                    Every year, millions of people suffer preventable foodborne illnesses caused by hidden mold,
                    bacterial growth, and improperly stored produce or meats. FreshGuard AI combines real-time
                    object verification with deep-learning spoilage classification to identify food items, detect decay,
                    and explain exact health risks and safe storage actions.
                </p>
            </div>`;

export const HOME = `<h2 class="section-heading">Why Visual Freshness Detection Matters</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Stage 1: Strict Non-Food Gatekeeper</h3>
                    <p>Before evaluating spoilage, our first neural network verifies that your uploaded photo is genuinely a food item—automatically blocking cars, phones, faces, or furniture with an explicit error message.</p>
                </div>
                <div class="feature-card">
                    <h3>Stage 2: Multi-Class Spoilage Grading</h3>
                    <p>Our MobileNetV2 classifier distinguishes between <strong>Fresh</strong>, <strong>Borderline/Stale</strong>, and <strong>Spoiled/Rotten</strong> states.</p>
                </div>
                <div class="feature-card">
                    <h3>Actionable Health &amp; Medical Context</h3>
                    <p>Beyond simple labels, every scan explains what happens biologically if the food is eaten—covering mycotoxins, bacterial pathogens, and safe disposal or cooking thresholds.</p>
                </div>
                <div class="feature-card">
                    <h3>Your Own Scan History</h3>
                    <p>Every scan is saved to your account, so you can review it later, record what you did with the food, and see what spoils most often.</p>
                </div>
            </div>

            <h2 class="section-heading">Understanding the 3 Freshness Classifications</h2>
            <div class="table-wrap"><table class="info-table">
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
            </table></div>`;

export const CHECKLIST = `<div class="feature-card" style="margin-top:14px;">
                        <h3>Quick Scanning Checklist</h3>
                        <ul style="margin:6px 0 0 18px;">
                            <li>Center a single food item in clear, bright lighting.</li>
                            <li>Avoid uploading non-food objects—they will be rejected with an error card.</li>
                            <li>Review both the <strong>Health Impact</strong> and <strong>Safety Measures</strong> panels on the right.</li>
                        </ul>
                    </div>`;

export const HEALTH = `<h2 class="section-heading">What Happens If You Eat Spoiled or Rotten Food?</h2>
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
            <div class="table-wrap"><table class="info-table">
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
            </table></div>

            <div class="feature-card danger-top">
                <h3>Emergency Action: What to Do If You Accidentally Ate Spoiled Food</h3>
                <ul style="margin:8px 0 0 18px; line-height:1.7;">
                    <li><strong>Hydrate Immediately:</strong> Sip water, clear broth, or oral rehydration solution (ORS) frequently to replace lost fluids and electrolytes.</li>
                    <li><strong>Avoid Anti-Diarrheal Medication Initially:</strong> Unless prescribed by a doctor, avoid blocking diarrhea early on, as it helps flush toxins out of your digestive tract.</li>
                    <li><strong>Seek Urgent Medical Care If:</strong> You develop a fever above 38.5°C (101.5°F), bloody stools, persistent vomiting preventing fluid intake, blurred vision, or dizziness.</li>
                </ul>
            </div>`;

export const HELP = `<h2 class="section-heading">Step-by-Step User Manual &amp; Troubleshooting</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Step 1: Choose Input Method</h3>
                    <p>Open the <strong>AI Freshness Scanner</strong> page. Upload a saved photo, or take a new one with your camera.</p>
                </div>
                <div class="feature-card">
                    <h3>Step 2: Run Freshness Scan</h3>
                    <p>Click <strong>Run Freshness Scan</strong>. The system checks which food it is, then grades its visible freshness.</p>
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
                <p>Move closer so the food fills at least half the picture, use a plain background and good light. The food identifier does not know every food (for example mango, tomato or potato), so you can type the food name before scanning.</p>
            </div>
            <div class="feature-card">
                <h3>Can AI detect invisible bacterial contamination (like Salmonella on fresh-looking food)?</h3>
                <p><strong>No.</strong> Computer vision detects visible spoilage markers (mold, rot, bruising, discoloration, wilting). Harmful bacteria can still exist on visually fresh food if it was left unrefrigerated or cross-contaminated. Always combine AI screening with proper hygiene, refrigeration, and smell/texture checks.</p>
            </div>`;

export const ABOUT = `<h2 class="section-heading">About FreshGuard AI &amp; Dual-Model Architecture</h2>
            <div class="section-grid">
                <div class="feature-card">
                    <h3>Architecture Stage 1: Object &amp; Food Gatekeeper</h3>
                    <p>
                        Powered by an ImageNet-pretrained <strong>MobileNetV2</strong> classifier running with TensorFlow.
                        It evaluates the top-3 semantic predictions against a curated whitelist of fruits, vegetables, meats, bakery items, and prepared dishes, rejecting non-food inputs immediately.
                    </p>
                </div>
                <div class="feature-card">
                    <h3>Architecture Stage 2: Universal Freshness Classifier</h3>
                    <p>
                        Powered by a custom transfer-learned <strong>MobileNetV2</strong> backbone with BatchNormalization, Dropout regularization, and a multi-class Softmax head trained on unified fruit, vegetable, and meat freshness datasets.
                    </p>
                </div>
            </div>

            <div class="feature-card" style="margin-top:14px;">
                <h3>Performance &amp; Latency Engineering</h3>
                <ul style="margin:8px 0 0 18px; line-height:1.7;">
                    <li><strong>Model Pre-Warming:</strong> Both neural networks execute a dummy tensor pass on server startup to eliminate first-request cold-start lag.</li>
                    <li><strong>Compiled Graph Execution:</strong> Wrapped in <code>@tf.function(reduce_retracing=True)</code> to bypass Python eager-execution overhead.</li>
                    <li><strong>Smaller Photos:</strong> Photos are shrunk in your browser before upload, so scans are faster.</li>
                    <li><strong>Web App:</strong> Next.js on Vercel with MongoDB Atlas; the AI models run on Hugging Face.</li>
                </ul>
            </div>

            <div class="feature-card warn-top" style="margin-top:14px;">
                <h3>Medical &amp; Food Safety Disclaimer</h3>
                <p>
                    FreshGuard AI is an educational and visual decision-support tool. It cannot detect odor, internal temperature history, or microscopic pathogens.
                    Never consume food that smells sour, feels slimy, has been left unrefrigerated for over 2 hours, or shows any sign of mold—even if a visual scan appears uncertain.
                </p>
            </div>`;

