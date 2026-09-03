/* =========================================================================
   Nandini Singh Cinematic Portfolio - Core Application Logic
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {

    // ================= SOCIAL FLOW — PARALLAX CONTROLLER =================
    (function initSocialFlowParallax() {
        const hero      = document.getElementById('home');
        const icons     = document.querySelectorAll('#social-flow .sf-icon');
        if (!hero || !icons.length) return;

        /* Desktop: mouse-move parallax */
        let rafId = null;
        let targetX = 0, targetY = 0;
        let currentOffsets = Array.from(icons).map(() => ({ x: 0, y: 0 }));

        hero.addEventListener('mousemove', (e) => {
            const rect   = hero.getBoundingClientRect();
            // Normalised -0.5 → +0.5 relative to hero centre
            targetX = (e.clientX - rect.left  - rect.width  / 2) / rect.width;
            targetY = (e.clientY - rect.top   - rect.height / 2) / rect.height;
        });

        hero.addEventListener('mouseleave', () => {
            targetX = 0;
            targetY = 0;
        });

        function tick() {
            icons.forEach((icon, i) => {
                const depth  = parseFloat(icon.dataset.depth) || 0.03;
                const maxPx  = 28; // max pixel shift at depth=1
                const destX  = targetX * maxPx * depth * 80;
                const destY  = targetY * maxPx * depth * 80;

                // Lerp for buttery easing
                currentOffsets[i].x += (destX - currentOffsets[i].x) * 0.06;
                currentOffsets[i].y += (destY - currentOffsets[i].y) * 0.06;

                // Apply as CSS var so the keyframe animation stacks on top
                icon.style.setProperty('--px', `${currentOffsets[i].x.toFixed(2)}px`);
                icon.style.setProperty('--py', `${currentOffsets[i].y.toFixed(2)}px`);
                icon.style.transform = `translate(var(--px, 0px), var(--py, 0px))`;
            });
            rafId = requestAnimationFrame(tick);
        }

        // Only run on non-touch devices to save battery
        if (window.matchMedia('(pointer: fine)').matches) {
            tick();
        }

        // ── Lovable runtime suppressor ──
        // Removes any Lovable badge the IDE injects after load
        function removeLovable() {
            document.querySelectorAll(
                '#lovable-badge, .lovable-watermark, [data-lovable], [class*="lovable"], [id*="lovable"], a[href*="lovable"]'
            ).forEach(el => el.remove());
        }
        removeLovable();
        // Watch for deferred injections
        const lo = new MutationObserver(removeLovable);
        lo.observe(document.body, { childList: true, subtree: true });
    })();

    // ================= LOGGING / STATUS INITIALIZATION =================
    console.log("SYSTEM STATUS: ACTIVE // initializing core modules...");


    // ================= AUDIO ENGINE (WEB AUDIO API SYNTHESIZER) =================
    let audioCtx = null;
    let isMuted = true;

    const soundToggle = document.getElementById("sound-toggle");
    const soundOffIcon = document.getElementById("sound-off-icon");
    const soundOnIcon = document.getElementById("sound-on-icon");

    function initAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Programmatic sci-fi synthesizer sounds (no external file needed!)
    function playBeep(type = "click") {
        if (isMuted) return;
        initAudioContext();
        
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        const now = audioCtx.currentTime;
        
        if (type === "click") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
            gainNode.gain.setValueAtTime(0.08, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === "hover") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
            gainNode.gain.setValueAtTime(0.03, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === "open") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(900, now + 0.35);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
        } else if (type === "close") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(900, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.3);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === "boot") {
            // Sci-fi dual-tone chord
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);

            osc.type = "sine";
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.6); // C6

            osc2.type = "triangle";
            osc2.frequency.setValueAtTime(659.25, now); // E5
            osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.6); // E6

            gainNode.gain.setValueAtTime(0.08, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.6);

            gain2.gain.setValueAtTime(0.04, now);
            gain2.gain.linearRampToValueAtTime(0.001, now + 0.6);

            osc.start(now);
            osc2.start(now);
            osc.stop(now + 0.6);
            osc2.stop(now + 0.6);
        }
    }

    // Toggle mute
    if (soundToggle) {
        soundToggle.addEventListener("click", () => {
            isMuted = !isMuted;
            const bgVideo = document.querySelector(".hero-bg-video");
            if (!isMuted) {
                initAudioContext();
                soundOffIcon.classList.remove("active");
                soundOnIcon.classList.add("active");
                playBeep("boot");
                
                // Unmute the background video and set volume to 0.6
                if (bgVideo) {
                    bgVideo.muted = false;
                    bgVideo.volume = 0.6;
                }
            } else {
                soundOnIcon.classList.remove("active");
                soundOffIcon.classList.add("active");
                
                // Mute the background video
                if (bgVideo) {
                    bgVideo.muted = true;
                }
            }
        });
    }

    // Sound attachment to buttons and hover items
    document.querySelectorAll("a, button, input[type='submit'], .desktop-app-icon").forEach(el => {
        el.addEventListener("mouseenter", () => playBeep("hover"));
        el.addEventListener("click", () => playBeep("click"));
    });


    // ================= SYSTEM BOOT LOADER PROGRESS =================
    const bootLoader = document.getElementById("boot-loader");
    const bootProgress = document.getElementById("boot-progress");
    const bootStatusText = document.getElementById("boot-status-text");
    const bootPercentText = document.getElementById("boot-percent");

    const bootSteps = [
        { pct: 10, msg: "Connecting to neural networks..." },
        { pct: 30, msg: "Loading local model weight clearances..." },
        { pct: 50, msg: "Initializing LangGraph agent loops..." },
        { pct: 70, msg: "Allocating FAISS semantic retrieval vectors..." },
        { pct: 85, msg: "Booting Secure Multimodal RAG gateways..." },
        { pct: 95, msg: "Verifying credentials: NANDINI SINGH..." },
        { pct: 100, msg: "Identity verified. System boot complete." }
    ];

    let currentPct = 0;
    let stepIndex = 0;

    function runBootLoader() {
        if (!bootLoader) return;
        
        const interval = setInterval(() => {
            currentPct += Math.floor(Math.random() * 4) + 1;
            if (currentPct >= 100) {
                currentPct = 100;
                clearInterval(interval);
                bootProgress.style.width = "100%";
                bootPercentText.innerText = "100%";
                bootStatusText.innerText = bootSteps[bootSteps.length - 1].msg;
                
                setTimeout(() => {
                    playBeep("boot");
                    bootLoader.classList.add("hidden");
                }, 800);
            } else {
                bootProgress.style.width = `${currentPct}%`;
                bootPercentText.innerText = `${currentPct}%`;
                
                if (stepIndex < bootSteps.length - 1 && currentPct >= bootSteps[stepIndex].pct) {
                    bootStatusText.innerText = bootSteps[stepIndex].msg;
                    stepIndex++;
                }
            }
        }, 40);
    }
    
    runBootLoader();


    // ================= DYNAMIC PARTICLES / STARFIELD CANVAS =================
    const canvas = document.getElementById("bg-canvas");
    const ctx = canvas.getContext("2d");

    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 1.5 + 0.5;
            this.baseAlpha = Math.random() * 0.4 + 0.1;
            this.alpha = this.baseAlpha;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Boundary wrapping
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;

            // Mouse interaction (fade-in / pulse)
            if (mouse.x && mouse.y) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < mouse.radius) {
                    let force = (mouse.radius - dist) / mouse.radius;
                    this.alpha = this.baseAlpha + force * 0.4;
                } else {
                    this.alpha = this.baseAlpha;
                }
            } else {
                this.alpha = this.baseAlpha;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 230, 211, ${this.alpha})`;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 25000));
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();
    window.addEventListener("resize", initParticles);

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist < 100) {
                    let alpha = (100 - dist) / 100 * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(245, 230, 211, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    // ================= OS DESKTOP WINDOW MANAGER (PROJECT SHOWCASE) =================
    
    // ================= SPACIOUS 4-PROJECT DESKTOP CASE STUDY DATASET & CONTROLLER =================
    const spaciousProjectsData = {
        intellimesh: {
            title: "IntelliMesh",
            subtitle: "Air-Gapped Multimodal RAG System",
            tag: "Production Ready",
            intro: "A high-security, 100% offline Multimodal Retrieval-Augmented Generation (RAG) engine engineered for air-gapped environments. Ingests PDFs, scanned documents, audio, and visual payloads with zero cloud exposure.",
            bannerImg: "https://raw.githubusercontent.com/nandinisingh07/IntelliMesh/main/banner.svg",
            repo: "https://github.com/nandinisingh07/IntelliMesh",
            demo: "https://github.com/nandinisingh07/IntelliMesh",
            overview: {
                problem: "Enterprise research teams & air-gapped institutions cannot use public LLM APIs due to strict data privacy, leak risks, and security compliance.",
                system: "Ingests multi-format documents (PDFs, DOCX, Whisper audio transcriptions, OCR images) into ChromaDB/FAISS vector databases and queries them via local Ollama LLMs.",
                target: "Built for defense analysts, financial auditors, legal researchers, and air-gapped security teams.",
                value: "Guarantees 100% offline security, zero API cost, role-based clearance tags, and a self-regulating hallucination guard reporting 0% false positives."
            },
            features: [
                { title: "Multimodal Ingestion", desc: "PDFs, DOCX, Tesseract OCR for scanned images, and OpenAI Whisper audio payload transcription." },
                { title: "Air-Gapped Local LLM", desc: "Runs Llama 3, Mistral, or Phi-3 locally via Ollama with zero external network calls." },
                { title: "Dense & Hybrid Vector DB", desc: "6-stage dense, keyword, and visual semantic retrieval with FAISS and ChromaDB." },
                { title: "Hallucination Guard", desc: "Self-regulating verification engine reporting 0% false positives across test configurations." },
                { title: "Knowledge Graph Engine", desc: "Renders semantic entity relationships across ingested documents for visual exploration." },
                { title: "Role-Based Clearance", desc: "Restricts query responses strictly to user authorization tags and security clearances." }
            ],
            stack: ["Python", "FastAPI", "ChromaDB", "FAISS", "Ollama (Llama 3)", "Whisper", "BLIP", "Tesseract OCR", "React"],
            deepDive: [
                { title: "System Architecture & Processing Pipeline", content: "Ingested documents are split into semantic chunks, vectorized using local embedding models, and indexed in FAISS/ChromaDB. Audio payloads pass through a local Whisper engine while images are captioned via BLIP before vector storage." },
                { title: "Engineering Challenges & Zero-Leakage Solutions", content: "Preventing memory overhead on local workstations required optimizing quantization for Ollama models and building custom FAISS index chunking to maintain sub-200ms query response times." },
                { title: "Future Roadmap & Planned Enhancements", content: "Adding real-time streaming response tokens, expanding PDF visual layout parser support, and integrating local tabular data analysis." }
            ]
        },
        complainlytics: {
            title: "Complainlytics",
            subtitle: "Bank Complaint Intelligence & Triage Platform",
            tag: "Award Winner 🥈 2nd Position",
            intro: "An automated complaint ingestion, duplicate detection, and grievance triage engine for financial services, performing real-time query classification and dual-agent automated resolution.",
            bannerImg: "images/complainlytics_dashboard.png",
            repo: "https://github.com/nandinisingh07/Complainlytics",
            demo: "https://github.com/nandinisingh07/Complainlytics",
            overview: {
                problem: "Financial institutions handle thousands of repetitive customer complaints daily across multiple channels, causing massive SLA delays and human triage bottlenecks.",
                system: "Unifies 6 ticketing channels into a 30-endpoint FastAPI service using Sentence-BERT and FAISS for sub-100ms duplicate matching, plus a LangGraph dual-agent framework for auto-resolution.",
                target: "Built for bank operations, customer grievance officers, and regulatory compliance teams.",
                value: "Reduces ticket resolution times from hours to seconds, enforces SLA thresholds, and generates official compliance PDF reports automatically."
            },
            features: [
                { title: "Sub-100ms Deduplication", desc: "Sentence-BERT + FAISS vector index matching identifies existing complaints in real time." },
                { title: "LangGraph Dual Agents", desc: "Auto-Triage and Auto-Resolution agents evaluate complaint severity and draft responses." },
                { title: "30+ REST API Endpoints", desc: "FastAPI microservice architecture with JWT authorization and comprehensive logging." },
                { title: "Regulatory PDF Generator", desc: "Compiles complaint timelines and resolution audit trails into regulatory compliance PDFs." },
                { title: "Multi-Channel Aggregator", desc: "Consolidates grievances from Web, Email, App, SMS, Call transcripts, and Portal." },
                { title: "SLA Threshold Alerting", desc: "Automated warning dispatch when tickets approach regulatory SLA deadlines." }
            ],
            stack: ["FastAPI", "Sentence-BERT", "FAISS", "LangGraph", "Gemini API", "React", "TypeScript", "Python"],
            deepDive: [
                { title: "Dual-Agent Workflow Design", content: "Built using LangGraph to decouple triage classification from response drafting. The Triage Agent categorizes ticket urgency, while the Resolution Agent queries historical knowledge banks to propose drafted solutions." },
                { title: "Sub-100ms Matching Benchmarks", content: "By indexing complaint embeddings with FAISS IVF-Flat indexing, query matching achieves sub-100ms latency even when evaluating databases with 50,000+ historical entries." }
            ]
        },
        seas: {
            title: "Smart Examination Automated System (SEAS)",
            subtitle: "Biometric Invigilation & Exam Gate Validator",
            tag: "Production Deployed",
            intro: "Designed and engineered an automated invigilation duty dispatcher and biometric gate validator system for Indore Institute of Science & Technology using InsightFace-ArcFace facial recognition.",
            bannerImg: "images/seas_banner.jpg",
            repo: "https://github.com/nandinisingh07/SEAS",
            demo: "https://github.com/nandinisingh07/SEAS",
            overview: {
                problem: "Manual student identity verification at exam hall entry gates causes long queues, vulnerability to impersonation, and inefficient faculty duty dispatching.",
                system: "A 3-stage biometric check combining InsightFace-ArcFace image recognition with automated washroom pass timers, status tracking, and Prometheus metrics monitoring.",
                target: "Built for academic institutions, university examination boards, and exam superintendents.",
                value: "Achieves 96.25% validation accuracy in under 10 seconds per student while automating faculty invigilation rosters."
            },
            features: [
                { title: "ArcFace Biometric AI", desc: "InsightFace-ArcFace deep neural network for high-accuracy facial identification." },
                { title: "3-Stage Gate Validation", desc: "Step-by-step verification ensuring student identity, hall ticket, and seat assignment match." },
                { title: "Invigilation Dispatcher", desc: "Algorithmic duty assignment for faculty members preventing hall conflict." },
                { title: "Washroom Pass Timers", desc: "Real-time student exit/entry timer monitoring preventing hall policy breaches." },
                { title: "Dockerized Architecture", desc: "Containerized microservice deployment with Prometheus operational metrics reporting." },
                { title: "Live Invigilation Panel", desc: "React dashboard displaying real-time student attendance and hall status." }
            ],
            stack: ["InsightFace", "ArcFace", "FastAPI", "OpenCV", "Tesseract", "React", "Docker", "Prometheus", "JWT"],
            deepDive: [
                { title: "Biometric Validation Accuracy Metrics", content: "Tested across 80 student sample runs, yielding 96.25% validation accuracy (77/80) under varying lighting and gate camera conditions." },
                { title: "Docker & Infrastructure Reliability", content: "Containerized using Docker Compose for isolated microservices: FastAPI AI backend, React frontend control panel, and Prometheus monitoring daemon." }
            ]
        },
        kisan_saathi: {
            title: "Kisan Saathi",
            subtitle: "AI Farmer Platform for Crop & Market Intelligence",
            tag: "Live Project",
            intro: "An intelligent platform that empowers farmers with AI-driven crop recommendations, weather forecasts, market insights, expert guidance, and IVR voice support in regional languages.",
            bannerImg: "images/kisan_saathi_banner.png",
            repo: "https://github.com/nandinisingh07/Kisan-Saathi",
            demo: "https://github.com/nandinisingh07/Kisan-Saathi",
            overview: {
                problem: "Rural farmers face severe information asymmetry regarding crop suitability, fluctuating Mandi market prices, unpredictable weather, and complex government scheme applications.",
                system: "Integrates machine learning crop recommenders, live AgMarkNet market price parsers, OpenWeather forecasts, gTTS regional voice chatbots, and Twilio IVR for offline phone callers.",
                target: "Built for smallholder farmers, agricultural extension workers, and rural communities across India.",
                value: "Bridges the digital divide by offering voice and text support in regional languages (Hindi/English) accessible via smartphone or offline phone calls."
            },
            features: [
                { title: "AI Crop Recommendation", desc: "Random Forest ML model predicting optimal crop yield based on NPK soil ratios and climate." },
                { title: "Real-Time Mandi Prices", desc: "Live market price updates scraped directly from government AgMarkNet portals." },
                { title: "Weather Forecast Alerts", desc: "Localized weather predictions and severe weather advisory notifications." },
                { title: "Multilingual Voice Chatbot", desc: "Voice & text interaction using Hugging Face Transformers and gTTS in regional languages." },
                { title: "IVR Phone Helpline", desc: "Twilio voice integration allowing offline farmers to call a toll-free number for guidance." },
                { title: "Government Scheme Matcher", desc: "Instant matching and application eligibility checker for agricultural welfare schemes." }
            ],
            stack: ["Django", "Python", "Scikit-Learn", "FastAPI", "Transformers", "gTTS", "AgMarkNet API", "Twilio IVR", "SQLite", "React"],
            deepDive: [
                { title: "Machine Learning Crop Recommendation Model", content: "Trained Random Forest classifier evaluating 7 key agricultural factors: Nitrogen, Phosphorus, Potassium, Temperature, Humidity, Soil pH, and Rainfall to maximize crop profitability per acre." },
                { title: "Offline Accessibility via IVR", content: "Integrated Twilio Voice API and OpenAI Whisper speech-to-text so non-smartphone users can call a toll-free helpline, speak their question in Hindi, and receive automated voice advice." }
            ]
        }
    };

    // Controller to Render Selected Project into Spacious Workspace Canvas
    function renderSpaciousWorkspace(projId) {
        const workspaceCanvas = document.getElementById("spacious-workspace-canvas");
        const cards = document.querySelectorAll(".pdesktop-select-card");
        const data = spaciousProjectsData[projId] || spaciousProjectsData["intellimesh"];

        // Update active card state in 4-project bar
        cards.forEach(card => {
            if (card.getAttribute("data-project-id") === projId) {
                card.classList.add("active");
            } else {
                card.classList.remove("active");
            }
        });

        if (!workspaceCanvas) return;

        // Render Features Grid
        const featuresHtml = data.features.map(f => `
            <div class="spacious-feature-card">
                <div class="spacious-feat-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    ${f.title}
                </div>
                <div class="spacious-feat-desc">${f.desc}</div>
            </div>
        `).join('');

        // Render Tech Stack
        const stackHtml = data.stack.map(s => `<span class="spacious-tech-tag">${s}</span>`).join('');

        // Render Deep Dive Accordion
        const deepDiveHtml = data.deepDive.map((d, i) => `
            <div class="spacious-deepdive-item">
                <button class="spacious-deepdive-trigger">
                    <span>${i + 1}. ${d.title}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="transition:transform 0.2s ease;"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="spacious-deepdive-body" style="display:${i === 0 ? 'block' : 'none'};">
                    ${d.content}
                </div>
            </div>
        `).join('');

        // Render Showcase Media Box (Real image if available, else spacious dropzone placeholder)
        let mediaBoxHtml = '';
        if (data.bannerImg) {
            mediaBoxHtml = `
                <div class="spacious-media-showcase">
                    <img src="${data.bannerImg}" alt="${data.title} Real Visual Banner" class="spacious-media-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div class="spacious-media-placeholder" style="display:none;">
                        <div class="spacious-placeholder-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                        </div>
                        <div class="spacious-placeholder-title">${data.title} — Visual Showcase Area</div>
                        <div class="spacious-placeholder-sub">Dedicated media container ready for real application UI screenshots, demo video embeds, and screen recordings.</div>
                    </div>
                </div>
            `;
        } else {
            mediaBoxHtml = `
                <div class="spacious-media-showcase">
                    <div class="spacious-media-placeholder">
                        <div class="spacious-placeholder-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                        </div>
                        <div class="spacious-placeholder-title">${data.title} — Visual Showcase Area</div>
                        <div class="spacious-placeholder-sub">Spacious visual media container designed to host future screenshots, application recordings, walkthrough videos, and UI assets.</div>
                    </div>
                </div>
            `;
        }

        workspaceCanvas.innerHTML = `
            <!-- Spacious Header Block -->
            <div class="spacious-header-card">
                <div class="spacious-header-top">
                    <span class="spacious-status-badge">● ${data.tag}</span>
                    <span style="font-family:'Fira Code',monospace;font-size:0.65rem;color:rgba(255,255,255,0.4);">REPOSITORY &bull; nandinisingh07/${projId === 'kisan_saathi' ? 'Kisan-Saathi' : data.title}</span>
                </div>
                <h3 class="spacious-title">${data.title} <span style="font-weight:400;font-size:1.1rem;color:rgba(255,255,255,0.5);">&mdash; ${data.subtitle}</span></h3>
                <p class="spacious-intro">${data.intro}</p>
                
                <div class="spacious-actions-row">
                    <a href="${data.repo}" target="_blank" rel="noopener noreferrer" class="spacious-btn-github">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                        Explore Repository on GitHub &rarr;
                    </a>
                    <a href="${data.demo}" target="_blank" rel="noopener noreferrer" class="spacious-btn-live">
                        View System Live Demo
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
                    </a>
                </div>
            </div>

            <!-- Large Visual Showcase Area -->
            ${mediaBoxHtml}

            <!-- Project Overview Card -->
            <div class="spacious-section-card">
                <div class="spacious-section-header">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    Project Overview &amp; Architecture Summary
                </div>
                <div class="spacious-overview-grid">
                    <div class="spacious-overview-item">
                        <span class="spacious-overview-label">Problem Solved</span>
                        <p class="spacious-overview-text">${data.overview.problem}</p>
                    </div>
                    <div class="spacious-overview-item">
                        <span class="spacious-overview-label">What System Does</span>
                        <p class="spacious-overview-text">${data.overview.system}</p>
                    </div>
                    <div class="spacious-overview-item">
                        <span class="spacious-overview-label">Target Audience &amp; Users</span>
                        <p class="spacious-overview-text">${data.overview.target}</p>
                    </div>
                    <div class="spacious-overview-item">
                        <span class="spacious-overview-label">Key Value Proposition</span>
                        <p class="spacious-overview-text">${data.overview.value}</p>
                    </div>
                </div>
            </div>

            <!-- Key Features Card -->
            <div class="spacious-section-card">
                <div class="spacious-section-header">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    Key Platform Features
                </div>
                <div class="spacious-features-grid">
                    ${featuresHtml}
                </div>
            </div>

            <!-- Tech Stack Card -->
            <div class="spacious-section-card">
                <div class="spacious-section-header">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                    Technologies &amp; Frameworks Used
                </div>
                <div class="spacious-tech-grid">
                    ${stackHtml}
                </div>
            </div>

            <!-- Deep Dive Case Study Section -->
            <div class="spacious-section-card">
                <div class="spacious-section-header">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    Deep Dive Technical Documentation
                </div>
                <div style="display:flex;flex-direction:column;gap:0.75rem;">
                    ${deepDiveHtml}
                </div>
            </div>
        `;

        // Attach Accordion Toggle Event Handlers
        const deepDiveTriggers = workspaceCanvas.querySelectorAll(".spacious-deepdive-trigger");
        deepDiveTriggers.forEach(trigger => {
            trigger.addEventListener("click", () => {
                const body = trigger.nextElementSibling;
                const isExpanded = body.style.display === "block";
                body.style.display = isExpanded ? "none" : "block";
                const svg = trigger.querySelector("svg");
                if (svg) svg.style.transform = isExpanded ? "rotate(0deg)" : "rotate(180deg)";
            });
        });
    }

    // Attach Event Listeners to Selector Cards
    function initSpaciousProjects() {
        const selectorCards = document.querySelectorAll(".pdesktop-select-card");
        selectorCards.forEach(card => {
            card.addEventListener("click", () => {
                const projId = card.getAttribute("data-project-id");
                renderSpaciousWorkspace(projId);
                if (typeof playBeep === "function") playBeep("click");
            });
        });

        // Render initial default project (IntelliMesh)
        renderSpaciousWorkspace("intellimesh");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initSpaciousProjects);
    } else {
        initSpaciousProjects();
    }

    // Make renderSpaciousWorkspace globally accessible
    window.renderSpaciousWorkspace = renderSpaciousWorkspace;



    // ================= TECHNICAL SKILLS CONSOLE LOGIC =================

    
    // Capability Database Mapping
    const capabilitiesData = {
        build: {
            name: "BUILD & DEVELOPMENT",
            level: "Expert",
            desc: "Architecting responsive front-end user control panels, secure backend API microservices, and integrated database structures.",
            skills: ["Python", "FastAPI", "React", "SQL", "Git", "Docker"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" },
                { id: "seas", name: "SEAS.app" }
            ]
        },
        analyze: {
            name: "ANALYTICS & MACHINE LEARNING",
            level: "Advanced",
            desc: "Training regression models, preprocessing large tabular datasets, parsing logs, and contributing core machine learning modules.",
            skills: ["Python", "Pandas", "NumPy", "Scikit-learn", "PyTorch", "TensorFlow", "Deep Learning", "OpenCV"],
            projects: [
                { id: "complainlytics", name: "Complainlytics.app" },
                { id: "aeon", name: "Aeon Toolkit.app" }
            ]
        },
        intelligence: {
            name: "ARTIFICIAL INTELLIGENCE & LLMS",
            level: "Expert",
            desc: "Designing secure retrieval-augmented generation (RAG) indexes, stateful multi-agent pipelines, and local AI agent teams.",
            skills: ["LangChain", "LangGraph", "Hugging Face", "RAG Architectures", "NLP", "PyTorch", "TensorFlow"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" }
            ]
        },
        automate: {
            name: "WORKFLOW AUTOMATION",
            level: "Expert",
            desc: "Integrating stateful agent loops, self-correcting prompt routing, automated SLA ticketers, and scheduled background cron jobs.",
            skills: ["Python", "FastAPI", "LangGraph", "Docker", "Git"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" },
                { id: "seas", name: "SEAS.app" }
            ]
        },
        deploy: {
            name: "INFRASTRUCTURE & DEPLOYMENT",
            level: "Advanced",
            desc: "Containerizing services, deploying to secure local servers or cloud spaces, version control flows, and service monitoring.",
            skills: ["Docker", "AWS CCP", "Git", "GitHub", "SQL"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "seas", name: "SEAS.app" }
            ]
        },
        communicate: {
            name: "TECHNICAL COMMUNICATION",
            level: "Advanced",
            desc: "Writing detailed code definitions, presenting system design schemas, collaborative code reviews, and product mindset thinking.",
            skills: ["Technical Documentation", "Product Thinking", "Git", "GitHub"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "aeon", name: "Aeon Toolkit.app" }
            ]
        }
    };

    // Ask My Stack Recipes
    const recipesData = {
        "ai-chatbot": {
            label: "AI Chatbot",
            controls: { build: 75, analyze: 50, intelligence: 95, automate: 80, deploy: 70, communicate: 80 },
            stack: ["Python", "Hugging Face", "FastAPI", "React"],
            projects: [{ id: "complainlytics", name: "Complainlytics" }]
        },
        "rag-assistant": {
            label: "RAG Assistant",
            controls: { build: 80, analyze: 65, intelligence: 98, automate: 85, deploy: 75, communicate: 85 },
            stack: ["Python", "LangChain", "FastAPI", "RAG Architectures", "Docker"],
            projects: [{ id: "intellimesh", name: "IntelliMesh" }]
        },
        "prediction-system": {
            label: "Prediction System",
            controls: { build: 65, analyze: 92, intelligence: 85, automate: 70, deploy: 70, communicate: 80 },
            stack: ["Python", "Scikit-learn", "Pandas", "PyTorch"],
            projects: [{ id: "aeon", name: "Aeon ML Toolkit" }]
        },
        "automation-workflow": {
            label: "Automation Workflow",
            controls: { build: 75, analyze: 60, intelligence: 85, automate: 96, deploy: 80, communicate: 80 },
            stack: ["Python", "LangGraph", "FastAPI", "Docker", "Git"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh" },
                { id: "complainlytics", name: "Complainlytics" }
            ]
        },
        "fullstack-app": {
            label: "Full-Stack Application",
            controls: { build: 95, analyze: 70, intelligence: 80, automate: 80, deploy: 85, communicate: 90 },
            stack: ["Python", "FastAPI", "React", "SQL", "Docker"],
            projects: [
                { id: "seas", name: "SEAS" },
                { id: "intellimesh", name: "IntelliMesh" }
            ]
        },
        "intelligent-product": {
            label: "Intelligent Product",
            controls: { build: 90, analyze: 80, intelligence: 96, automate: 90, deploy: 85, communicate: 90 },
            stack: ["Python", "LangGraph", "FastAPI", "React", "Docker"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh" },
                { id: "complainlytics", name: "Complainlytics" }
            ]
        }
    };

    // DOM Elements Cache
    const channelStrips = document.querySelectorAll(".console-channel-strip");
    const monitorPlaceholder = document.getElementById("monitor-placeholder");
    const monitorContent = document.getElementById("monitor-content");
    const capNameEl = document.getElementById("cap-name");
    const capLevelEl = document.getElementById("cap-level");
    const capDescEl = document.getElementById("cap-desc");
    const capSkillsListEl = document.getElementById("cap-skills-list");
    const capProjectsListEl = document.getElementById("cap-projects-list");

    const faderBuild = document.getElementById("fader-build");
    const knobAnalyze = document.getElementById("knob-analyze");
    const switchAutomate = document.getElementById("switch-automate");
    const knobDeploy = document.getElementById("knob-deploy");
    const needleCommunicate = document.getElementById("needle-communicate");

    const valBuild = document.getElementById("val-build");
    const valAnalyze = document.getElementById("val-analyze");
    const valAutomate = document.getElementById("val-automate");
    const valDeploy = document.getElementById("val-deploy");
    const valCommunicate = document.getElementById("val-communicate");

    // Helper to load capability details onto the monitor screen
    function loadCapability(capId) {
        const data = capabilitiesData[capId];
        if (!data) return;

        // Active State highlights
        channelStrips.forEach(strip => {
            if (strip.getAttribute("data-channel") === capId) {
                strip.classList.add("active");
            } else {
                strip.classList.remove("active");
            }
        });

        // Set screen content
        capNameEl.innerText = data.name;
        capLevelEl.innerText = data.level;
        capDescEl.innerText = data.desc;

        // Render tool tags
        capSkillsListEl.innerHTML = "";
        data.skills.forEach(skill => {
            const tag = document.createElement("span");
            tag.classList.add("group-skill-tag");
            tag.innerText = skill;
            capSkillsListEl.appendChild(tag);
        });

        // Render project links
        capProjectsListEl.innerHTML = "";
        data.projects.forEach(proj => {
            const link = document.createElement("a");
            link.href = "#projects";
            link.classList.add("monitor-project-link");
            link.innerHTML = `
                <span>${proj.name}</span>
                <button class="terminal-project-btn" style="margin: 0; padding: 0.15rem 0.4rem; font-size: 0.65rem;" data-open-proj="${proj.id}">Run App</button>
            `;
            
            // Connect direct open action to this button
            const btn = link.querySelector(".terminal-project-btn");
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                // Scroll to projects and open project Finder window
                const projectsSection = document.getElementById("projects");
                if (projectsSection) {
                    projectsSection.scrollIntoView({ behavior: "smooth" });
                }
                setTimeout(() => {
                    openProjectWindow(proj.id);
                }, 600);
            });

            capProjectsListEl.appendChild(link);
        });

        // Switch monitor screens
        monitorPlaceholder.style.display = "none";
        monitorContent.style.display = "block";
    }

    // Connect strip click listeners
    channelStrips.forEach(strip => {
        const capId = strip.getAttribute("data-channel");
        strip.addEventListener("click", () => {
            loadCapability(capId);
            playBeep("click");
            
            // Trigger temporary visual equalizer peak
            if (capId === "intelligence") {
                const eqFills = document.querySelectorAll(".eq-fill");
                eqFills.forEach(fill => {
                    fill.style.transform = "scaleY(1.2)";
                    setTimeout(() => {
                        fill.style.transform = "scaleY(1)";
                    }, 400);
                });
            }
        });
        
        strip.addEventListener("mouseenter", () => {
            playBeep("hover");
        });
    });

    // Control Elements Drag & Values logic
    // 1. Build Fader Slider
    let isDraggingFader = false;
    if (faderBuild) {
        faderBuild.addEventListener("mousedown", (e) => {
            isDraggingFader = true;
            document.addEventListener("mousemove", handleFaderDrag);
            document.addEventListener("mouseup", () => {
                isDraggingFader = false;
                document.removeEventListener("mousemove", handleFaderDrag);
            });
        });

        // Touch support
        faderBuild.addEventListener("touchstart", (e) => {
            isDraggingFader = true;
            document.addEventListener("touchmove", handleFaderDrag);
            document.addEventListener("touchend", () => {
                isDraggingFader = false;
                document.removeEventListener("touchmove", handleFaderDrag);
            });
        });
    }

    function handleFaderDrag(e) {
        if (!isDraggingFader) return;
        const track = document.querySelector(".console-fader-track");
        const rect = track.getBoundingClientRect();
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        let percentage = ((rect.bottom - clientY) / rect.height) * 100;
        percentage = Math.max(0, Math.min(100, percentage));
        
        updateFaderValue(percentage);
    }

    function updateFaderValue(percentage) {
        faderBuild.style.bottom = `${percentage}%`;
        const val = (percentage / 10).toFixed(1);
        valBuild.innerText = val;
    }

    // 2. Analyze Rotary Knob Drag
    let isDraggingKnobAnalyze = false;
    let startY = 0;
    let startRotation = 45; // default angle

    if (knobAnalyze) {
        knobAnalyze.addEventListener("mousedown", (e) => {
            isDraggingKnobAnalyze = true;
            startY = e.clientY;
            document.addEventListener("mousemove", handleKnobAnalyzeDrag);
            document.addEventListener("mouseup", () => {
                isDraggingKnobAnalyze = false;
                document.removeEventListener("mousemove", handleKnobAnalyzeDrag);
            });
        });

        knobAnalyze.addEventListener("touchstart", (e) => {
            isDraggingKnobAnalyze = true;
            startY = e.touches[0].clientY;
            document.addEventListener("touchmove", handleKnobAnalyzeDrag);
            document.addEventListener("touchend", () => {
                isDraggingKnobAnalyze = false;
                document.removeEventListener("touchmove", handleKnobAnalyzeDrag);
            });
        });
    }

    function handleKnobAnalyzeDrag(e) {
        if (!isDraggingKnobAnalyze) return;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const diffY = startY - clientY;
        let rot = startRotation + diffY * 1.5;
        // Limit rotation between -135deg and 135deg
        rot = Math.max(-135, Math.min(135, rot));
        
        updateKnobAnalyze(rot);
    }

    function updateKnobAnalyze(rotation) {
        knobAnalyze.style.transform = `rotate(${rotation}deg)`;
        startRotation = rotation;
        
        // Map rotation to Hz range (80Hz to 20kHz)
        const pct = (rotation + 135) / 270;
        const hz = Math.round(80 + pct * 19920);
        const textVal = hz > 1000 ? `${(hz/1000).toFixed(1)}kHz` : `${hz}Hz`;
        valAnalyze.innerText = textVal;
    }

    // 3. Automate Toggle switch
    if (switchAutomate) {
        switchAutomate.addEventListener("change", () => {
            valAutomate.innerText = switchAutomate.checked ? "ON" : "OFF";
            playBeep("click");
            
            // LED feedback
            const yellowLed = document.querySelector(".led-yellow");
            if (switchAutomate.checked) {
                yellowLed.classList.add("active");
            } else {
                yellowLed.classList.remove("active");
            }
        });
    }

    // 4. Deploy Dial Picker Drag
    let isDraggingKnobDeploy = false;
    let startYDeploy = 0;
    let startRotationDeploy = -30;

    if (knobDeploy) {
        knobDeploy.addEventListener("mousedown", (e) => {
            isDraggingKnobDeploy = true;
            startYDeploy = e.clientY;
            document.addEventListener("mousemove", handleKnobDeployDrag);
            document.addEventListener("mouseup", () => {
                isDraggingKnobDeploy = false;
                document.removeEventListener("mousemove", handleKnobDeployDrag);
            });
        });

        knobDeploy.addEventListener("touchstart", (e) => {
            isDraggingKnobDeploy = true;
            startYDeploy = e.touches[0].clientY;
            document.addEventListener("touchmove", handleKnobDeployDrag);
            document.addEventListener("touchend", () => {
                isDraggingKnobDeploy = false;
                document.removeEventListener("touchmove", handleKnobDeployDrag);
            });
        });
    }

    function handleKnobDeployDrag(e) {
        if (!isDraggingKnobDeploy) return;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const diffY = startYDeploy - clientY;
        let rot = startRotationDeploy + diffY * 1.5;
        rot = Math.max(-135, Math.min(135, rot));
        
        updateKnobDeploy(rot);
    }

    function updateKnobDeploy(rotation) {
        knobDeploy.style.transform = `rotate(${rotation}deg)`;
        startRotationDeploy = rotation;
        
        // Map rotation to deploy target tags: AWS, Docker, Vercel, Local
        const pct = (rotation + 135) / 270;
        let target = "AWS";
        if (pct < 0.25) target = "Local";
        else if (pct < 0.5) target = "Git";
        else if (pct < 0.75) target = "Dockr";
        else target = "AWS";
        
        valDeploy.innerText = target;
    }

    // 5. Communicate VU meter needle adjustments on hover/interaction
    function updateVUNeedle(deg) {
        if (needleCommunicate) {
            needleCommunicate.style.transform = `rotate(${deg}deg)`;
        }
    }

    const commStrip = document.querySelector(".console-channel-strip[data-channel='communicate']");
    if (commStrip) {
        commStrip.addEventListener("mousemove", (e) => {
            const rect = commStrip.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            const deg = -35 + pct * 70; // Map to -35deg to +35deg
            updateVUNeedle(deg);
            
            // Map value text
            let val = "Fair";
            if (pct > 0.75) val = "Pro+";
            else if (pct > 0.45) val = "Good";
            valCommunicate.innerText = val;
        });

        commStrip.addEventListener("mouseleave", () => {
            updateVUNeedle(-15);
            valCommunicate.innerText = "Good";
        });
    }


    // ================= "ASK MY STACK" COMPILER SYSTEM =================

    const recipeButtons = document.querySelectorAll(".recipe-btn");
    const queryInput = document.getElementById("query-input");
    const querySubmitBtn = document.getElementById("query-submit-btn");
    const terminalScreen = document.getElementById("terminal-screen");

    // Output line writer to terminal
    function writeTerminalLine(text, isSuccess = false, delay = 0) {
        return new Promise(resolve => {
            setTimeout(() => {
                const line = document.createElement("div");
                line.classList.add("terminal-line");
                if (isSuccess) {
                    line.classList.add("terminal-success");
                }
                
                // Convert formatting to tags if matches
                if (text.startsWith("$")) {
                    line.innerHTML = `<span class="cmd-prompt">nandini@terminal:~$</span> ${text.substring(1)}`;
                } else {
                    line.innerText = text;
                }
                
                terminalScreen.appendChild(line);
                terminalScreen.scrollTop = terminalScreen.scrollHeight;
                resolve();
            }, delay);
        });
    }

    // Clear terminal screen
    function clearTerminal() {
        terminalScreen.innerHTML = "";
    }

    // Compile Stack logic
    async function compileRecipe(recipeKey) {
        const recipe = recipesData[recipeKey];
        if (!recipe) return;

        playBeep("boot");
        clearTerminal();

        // 1. Set active fader button highlight
        recipeButtons.forEach(btn => {
            if (btn.getAttribute("data-recipe") === recipeKey) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        // 2. Write initial command prompt
        await writeTerminalLine(`$ compile-stack --recipe ${recipeKey}`, false, 50);
        await writeTerminalLine("Initializing compiler core engine... [OK]", false, 250);
        await writeTerminalLine("Reading console dials and fader parameters...", false, 150);

        // 3. Automate/Animate mixing console controls!
        animateConsoleToRecipe(recipe.controls);

        // 4. Continue terminal processing output lines
        await writeTerminalLine("Mapping capabilities configuration...", false, 300);
        await writeTerminalLine(`>> Target Product: ${recipe.label}`, false, 100);
        await writeTerminalLine("Fetching core dependencies from local toolchain...", false, 200);
        await writeTerminalLine("Compiling architecture layout stack...", false, 200);

        // 5. Assembly Animation (ingredients tag cloud rendering)
        await writeTerminalLine("Assembling architecture elements...", false, 300);
        
        // Assemble tags HTML
        const assembledContainer = document.createElement("div");
        assembledContainer.classList.add("recipe-stack-assembled");
        
        recipe.stack.forEach((tech, idx) => {
            const tag = document.createElement("span");
            tag.classList.add("ingredient-tag");
            tag.innerText = tech;
            assembledContainer.appendChild(tag);
            
            if (idx < recipe.stack.length - 1) {
                const plus = document.createElement("span");
                plus.classList.add("ingredient-plus");
                plus.innerText = "+";
                assembledContainer.appendChild(plus);
            }
        });
        
        terminalScreen.appendChild(assembledContainer);
        terminalScreen.scrollTop = terminalScreen.scrollHeight;

        await writeTerminalLine("Analyzing target integration systems...", false, 400);
        await writeTerminalLine("System compiled successfully! [STATUS_OK]", true, 200);

        // 6. Highlight matched projects
        if (recipe.projects && recipe.projects.length > 0) {
            const projHighlight = document.createElement("div");
            projHighlight.classList.add("terminal-project-highlight");
            projHighlight.innerHTML = `
                <div style="font-weight: bold; color: var(--secondary);">NANDINI'S REAL PROJECTS MATCHED:</div>
                <div style="margin-top: 5px;">
                    ${recipe.projects.map(p => `
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                            <span>• ${p.name}</span>
                            <button class="terminal-project-btn" data-terminal-open-proj="${p.id}">Run App</button>
                        </div>
                    `).join("")}
                </div>
            `;
            
            // Hook buttons
            projHighlight.querySelectorAll(".terminal-project-btn").forEach(btn => {
                const pId = btn.getAttribute("data-terminal-open-proj");
                btn.addEventListener("click", () => {
                    const projectsSection = document.getElementById("projects");
                    if (projectsSection) {
                        projectsSection.scrollIntoView({ behavior: "smooth" });
                    }
                    setTimeout(() => {
                        openProjectWindow(pId);
                    }, 600);
                });
            });
            
            terminalScreen.appendChild(projHighlight);
            terminalScreen.scrollTop = terminalScreen.scrollHeight;
        }
    }

    // Adjust Console faders and dials dynamically to target levels
    function animateConsoleToRecipe(controls) {
        // Red LEDs peak alert feedback
        const greenLed = document.querySelector(".led-green");
        const yellowLed = document.querySelector(".led-yellow");
        const redLed = document.querySelector(".led-red");
        
        greenLed.classList.add("active");
        yellowLed.classList.add("active");
        setTimeout(() => {
            yellowLed.classList.remove("active");
        }, 800);

        // 1. Build Fader Slider
        if (controls.build !== undefined) {
            updateFaderValue(controls.build);
        }
        // 2. Analyze Rotary Knob
        if (controls.analyze !== undefined) {
            // Map 0-100 to fader rotation angles (-135 to 135)
            const rot = -135 + (controls.analyze / 100) * 270;
            updateKnobAnalyze(rot);
        }
        // 3. Intelligence Equalizer peaks animation
        if (controls.intelligence !== undefined) {
            const eqFills = document.querySelectorAll(".eq-fill");
            const valDisplay = document.getElementById("val-intelligence");
            valDisplay.innerText = controls.intelligence > 90 ? "DB++" : "DB+";
            
            eqFills.forEach((fill, idx) => {
                const baseVal = controls.intelligence;
                const offset = idx === 1 ? 5 : (idx === 2 ? -8 : -2);
                fill.style.height = `${baseVal + offset}%`;
            });
        }
        // 4. Automate switch
        if (controls.automate !== undefined) {
            const switchVal = controls.automate > 75;
            switchAutomate.checked = switchVal;
            valAutomate.innerText = switchVal ? "ON" : "OFF";
            if (switchVal) yellowLed.classList.add("active");
        }
        // 5. Deploy dial
        if (controls.deploy !== undefined) {
            const rot = -135 + (controls.deploy / 100) * 270;
            updateKnobDeploy(rot);
        }
        // 6. Communicate VU Needle peak
        if (controls.communicate !== undefined) {
            const needleVal = -35 + (controls.communicate / 100) * 70;
            updateVUNeedle(needleVal);
            valCommunicate.innerText = controls.communicate > 85 ? "Pro+" : "Good";
        }
    }

    // Click recipe triggers listener
    recipeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const recipeKey = btn.getAttribute("data-recipe");
            compileRecipe(recipeKey);
        });
    });

    // Custom query parsing matching system
    if (querySubmitBtn) {
        querySubmitBtn.addEventListener("click", handleCustomQuery);
        queryInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") handleCustomQuery();
        });
    }

    function handleCustomQuery() {
        const text = queryInput.value.toLowerCase().trim();
        if (!text) return;

        // Reset inputs
        queryInput.value = "";
        
        // Match query keywords
        let matchedRecipe = "intelligent-product"; // default fallback
        if (text.includes("chat") || text.includes("bot") || text.includes("llm")) {
            matchedRecipe = "ai-chatbot";
        } else if (text.includes("rag") || text.includes("assistant") || text.includes("mesh")) {
            matchedRecipe = "rag-assistant";
        } else if (text.includes("predict") || text.includes("forecast") || text.includes("time") || text.includes("aeon")) {
            matchedRecipe = "prediction-system";
        } else if (text.includes("auto") || text.includes("workflow") || text.includes("loop")) {
            matchedRecipe = "automation-workflow";
        } else if (text.includes("web") || text.includes("full") || text.includes("seas")) {
            matchedRecipe = "fullstack-app";
        }

        compileRecipe(matchedRecipe);
    }


    // ================= INSIDE NANDINI'S BRAIN INTERACTIVE LOGIC =================
    const brainStagesData = {
        1: {
            num: "01",
            name: "UNDERSTAND",
            quote: "Understand the real problem before jumping into the solution.",
            skills: ["Problem Identification", "User Needs Research", "Requirement Definition", "Systems Analysis"],
            projects: []
        },
        2: {
            num: "02",
            name: "RESEARCH",
            quote: "Explore existing solutions, technologies, and possible approaches.",
            skills: ["Technology Exploration", "Competitive Benchmarking", "Data Exploration", "Open-Source Analysis"],
            projects: []
        },
        3: {
            num: "03",
            name: "PLAN",
            quote: "Break the problem into smaller pieces and decide what needs to be built.",
            skills: ["Product Strategy", "System Architecture", "Relational Database Design", "Milestone Tracking"],
            projects: []
        },
        4: {
            num: "04",
            name: "BUILD",
            quote: "Turn the idea into a working product.",
            skills: ["Full-Stack Development", "Python Backend", "FastAPI APIs", "React Dashboards", "SQL Storage", "Docker"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" },
                { id: "seas", name: "SEAS.app" }
            ]
        },
        5: {
            num: "05",
            name: "ADD INTELLIGENCE",
            quote: "Use AI, ML, LLMs, or automation when they genuinely improve the solution.",
            skills: ["Machine Learning Models", "Transformer Integration", "RAG Search Systems", "LangChain & LangGraph Orchestration"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" }
            ]
        },
        6: {
            num: "06",
            name: "TEST & IMPROVE",
            quote: "Test, refine, debug, and improve the product.",
            skills: ["Debugging & Diagnostics", "Performance Optimization", "User Feedback Analysis", "Iteration Planning"],
            projects: [
                { id: "aeon", name: "Aeon Toolkit.app" }
            ]
        },
        7: {
            num: "07",
            name: "REAL-WORLD IMPACT",
            quote: "The final goal is not just writing code. It is building something useful.",
            skills: ["Production Deployment", "Workflow Streamlining", "Local/Self-Hosted Security", "Impact Verification"],
            projects: [
                { id: "intellimesh", name: "IntelliMesh.app" },
                { id: "complainlytics", name: "Complainlytics.app" },
                { id: "seas", name: "SEAS.app" }
            ]
        }
    };

    // DOM Elements Cache
    const brainNodes = document.querySelectorAll(".brain-node");
    const brainOrbits = document.querySelectorAll(".brain-orbit");
    const brainPlaceholder = document.getElementById("brain-placeholder");
    const brainDetailContent = document.getElementById("brain-detail-content");
    const brainStageNum = document.getElementById("brain-stage-num");
    const brainStageName = document.getElementById("brain-stage-name");
    const brainStageQuote = document.getElementById("brain-stage-quote");
    const brainSkillsList = document.getElementById("brain-skills-list");
    const brainProjectsSection = document.getElementById("brain-projects-section");
    const brainProjectsList = document.getElementById("brain-projects-list");
    const brainConnectionLine = document.getElementById("brain-connection-line");

    let isSweepActive = false;
    let sweepTimeout = null;

    // Helper to load stage data
    function loadBrainStage(stageIdx, triggerSound = true) {
        const data = brainStagesData[stageIdx];
        if (!data) return;

        // Visual highlights
        brainNodes.forEach(node => {
            if (parseInt(node.getAttribute("data-stage")) === stageIdx) {
                node.classList.add("active-node");
            } else {
                node.classList.remove("active-node");
            }
        });

        brainOrbits.forEach(orbit => {
            if (parseInt(orbit.getAttribute("data-orbit")) === stageIdx) {
                orbit.classList.add("active-ring");
            } else {
                orbit.classList.remove("active-ring");
            }
        });

        // Draw connection line
        const activeNode = document.querySelector(`.brain-node[data-stage="${stageIdx}"]`);
        if (activeNode && brainConnectionLine) {
            const circle = activeNode.querySelector(".node-circle");
            const cx = circle.getAttribute("cx");
            const cy = circle.getAttribute("cy");
            
            brainConnectionLine.setAttribute("x2", cx);
            brainConnectionLine.setAttribute("y2", cy);
            brainConnectionLine.classList.add("active-line");
            brainConnectionLine.style.opacity = "0.6";
        }

        // Set screen texts
        brainStageNum.innerText = data.num;
        brainStageName.innerText = data.name;
        brainStageQuote.innerText = `"${data.quote}"`;

        // Render mindset tags
        brainSkillsList.innerHTML = "";
        data.skills.forEach(skill => {
            const tag = document.createElement("span");
            tag.classList.add("group-skill-tag");
            tag.innerText = skill;
            brainSkillsList.appendChild(tag);
        });

        // Render project links
        if (data.projects && data.projects.length > 0) {
            brainProjectsSection.style.display = "block";
            brainProjectsList.innerHTML = "";
            data.projects.forEach(proj => {
                const item = document.createElement("div");
                item.classList.add("brain-project-item");
                item.innerHTML = `
                    <span>${proj.name}</span>
                    <button class="terminal-project-btn" style="margin: 0; padding: 0.15rem 0.4rem; font-size: 0.65rem;" data-open-proj="${proj.id}">Run App</button>
                `;
                
                // Hook run buttons
                const btn = item.querySelector(".terminal-project-btn");
                btn.addEventListener("click", () => {
                    const projectsSection = document.getElementById("projects");
                    if (projectsSection) {
                        projectsSection.scrollIntoView({ behavior: "smooth" });
                    }
                    setTimeout(() => {
                        openProjectWindow(proj.id);
                    }, 600);
                });

                brainProjectsList.appendChild(item);
            });
        } else {
            brainProjectsSection.style.display = "none";
        }

        // Display switcher
        brainPlaceholder.style.display = "none";
        brainDetailContent.style.display = "block";

        if (triggerSound) {
            playBeep("click");
        }
    }

    // Helper window opener function for workspace navigation
    function openProjectWindow(projId) {
        if (typeof renderSpaciousWorkspace === "function") {
            renderSpaciousWorkspace(projId);
        }
    }

    // Connect node event listeners
    brainNodes.forEach(node => {
        const stageIdx = parseInt(node.getAttribute("data-stage"));
        if (isNaN(stageIdx)) return;
        
        node.addEventListener("mouseenter", () => {
            cancelBrainSweep();
            loadBrainStage(stageIdx, true);
        });

        node.addEventListener("click", (e) => {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            cancelBrainSweep();
            loadBrainStage(stageIdx, true);
        });
    });

    // Scroll sweep animation progression
    function startBrainSweep() {
        if (isSweepActive) return;
        isSweepActive = true;
        let current = 1;

        function step() {
            if (!isSweepActive) return;
            loadBrainStage(current, false); // Don't trigger hover sound during auto-sweep
            current++;
            
            if (current <= 7) {
                sweepTimeout = setTimeout(step, 900);
            } else {
                isSweepActive = false;
            }
        }
        step();
    }

    function cancelBrainSweep() {
        isSweepActive = false;
        if (sweepTimeout) {
            clearTimeout(sweepTimeout);
            sweepTimeout = null;
        }
    }

    // IntersectionObserver to start sweep when section is in viewport
    const brainSection = document.getElementById("brain");
    if (brainSection && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    startBrainSweep();
                    // Unobserve to trigger only once per visit
                    observer.unobserve(brainSection);
                }
            });
        }, { threshold: 0.25 });
        observer.observe(brainSection);
    }


    // ================= PORTFOLIO SECTIONS ACTIVE STATE SCROLL-SPY =================
    const navItems = document.querySelectorAll(".nav-links-desktop .nav-item, .mobile-nav-drawer .mobile-nav-item");
    const spySections = document.querySelectorAll(".scroll-spy-target, section");

    window.addEventListener("scroll", () => {
        let currentSectionId = "home";
        const scrollPosition = window.scrollY + 120;
        
        spySections.forEach(section => {
            if (scrollPosition >= section.offsetTop) {
                currentSectionId = section.getAttribute("id");
            }
        });

        // Set active nav link
        navItems.forEach(item => {
            item.classList.remove("active");
            if (item.getAttribute("href") === `#${currentSectionId}`) {
                item.classList.add("active");
            }
        });

        // Scrolled header state
        const navbar = document.getElementById("navbar");
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });


    // ================= MOBILE NAVIGATION DRAWER CONTROLLER =================
    const mobileToggle = document.getElementById("mobile-nav-toggle");
    const mobileDrawer = document.getElementById("mobile-nav-drawer");
    const mobileItems = document.querySelectorAll(".mobile-nav-item");

    if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener("click", () => {
            mobileDrawer.classList.toggle("open");
        });

        // Close drawer on link click
        mobileItems.forEach(item => {
            item.addEventListener("click", () => {
                mobileDrawer.classList.remove("open");
            });
        });
    }


    // ================= FORMSUBMIT AJAX OFFICIAL SPECIFICATION HANDLER =================
    const contactForm = document.getElementById("portfolio-contact-form");
    const contactSuccessState = document.getElementById("contact-success-state");
    const contactErrorState = document.getElementById("contact-error-state");
    const contactSubmitBtn = document.getElementById("contact-submit-btn");
    const sendAnotherBtn = document.getElementById("send-another-btn");
    const tryAgainBtn = document.getElementById("try-again-btn");
    const errorDescText = document.getElementById("error-desc-text");

    if (contactForm && contactSuccessState && contactErrorState) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("name-input").value.trim();
            const email = document.getElementById("email-input").value.trim();
            const subject = document.getElementById("subject-input").value.trim() || "New Portfolio Contact Request";
            const message = document.getElementById("message-input").value.trim();
            
            if (!name || !email || !message) return;

            // UI Loading State
            if (contactSubmitBtn) {
                contactSubmitBtn.disabled = true;
                contactSubmitBtn.innerText = "Transmitting to FormSubmit Gateway...";
            }

            const payload = {
                name: name,
                email: email,
                _subject: `[Portfolio Contact] ${subject}`,
                _replyto: email,
                _template: "table",
                _captcha: "false",
                message: message
            };

            console.log("=== FORMSUBMIT AJAX REQUEST DEBUG ===");
            console.log("Target Endpoint: https://formsubmit.co/ajax/nandinii.singh07@gmail.com");
            console.log("Submitted Payload Data:", payload);

            try {
                const response = await fetch("https://formsubmit.co/ajax/nandinii.singh07@gmail.com", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();
                console.log("=== FORMSUBMIT API RESPONSE ===");
                console.log("HTTP Status Code:", response.status);
                console.log("Raw Response JSON:", data);

                // STRICT VERIFICATION:
                // Only show success animation if response.ok AND (data.success === "true" || data.success === true)
                if (response.ok && (data.success === "true" || data.success === true)) {
                    console.log("✓ FormSubmit confirmed success! Transitioning to success animation.");
                    
                    contactForm.classList.add("fade-out");
                    if (typeof playBeep === "function") playBeep("boot");

                    setTimeout(() => {
                        contactForm.style.display = "none";
                        contactForm.classList.remove("fade-out");
                        contactSuccessState.style.display = "flex";

                        const checkmarkSvg = contactSuccessState.querySelector(".checkmark-svg");
                        if (checkmarkSvg) {
                            const newSvg = checkmarkSvg.cloneNode(true);
                            checkmarkSvg.parentNode.replaceChild(newSvg, checkmarkSvg);
                        }
                    }, 300);
                } else {
                    // FormSubmit returned false (e.g. activation pending or rate limit)
                    console.warn("⚠ FormSubmit API returned error/unactivated status:", data);
                    
                    let userErrorMsg = "Something went wrong. Please try again or contact me directly.";
                    if (data && data.message) {
                        if (data.message.toLowerCase().includes("activation")) {
                            userErrorMsg = "FormSubmit activation email pending! Check nandinii.singh07@gmail.com for the 'Activate Form' email from FormSubmit and click the link to activate form submissions.";
                        } else {
                            userErrorMsg = data.message;
                        }
                    }
                    throw new Error(userErrorMsg);
                }
            } catch (err) {
                console.error("❌ FormSubmit Request Failed:", err);

                contactForm.classList.add("fade-out");
                setTimeout(() => {
                    contactForm.style.display = "none";
                    contactForm.classList.remove("fade-out");
                    
                    if (errorDescText) {
                        errorDescText.innerText = err.message || "Something went wrong. Please try again or contact me directly.";
                    }
                    contactErrorState.style.display = "flex";
                }, 300);
            } finally {
                if (contactSubmitBtn) {
                    contactSubmitBtn.disabled = false;
                    contactSubmitBtn.innerText = "Send Message";
                }
            }
        });

        // "Send Another Message" button handler
        if (sendAnotherBtn) {
            sendAnotherBtn.addEventListener("click", () => {
                contactSuccessState.style.animation = "successFadeIn 0.3s ease reverse forwards";
                if (typeof playBeep === "function") playBeep("click");

                setTimeout(() => {
                    contactSuccessState.style.display = "none";
                    contactSuccessState.style.animation = "";
                    
                    contactForm.reset();
                    contactForm.style.display = "block";
                    contactForm.style.animation = "successFadeIn 0.4s ease-out forwards";
                }, 280);
            });
        }

        // "Try Again" button handler
        if (tryAgainBtn) {
            tryAgainBtn.addEventListener("click", () => {
                contactErrorState.style.animation = "successFadeIn 0.3s ease reverse forwards";
                if (typeof playBeep === "function") playBeep("click");

                setTimeout(() => {
                    contactErrorState.style.display = "none";
                    contactErrorState.style.animation = "";
                    
                    contactForm.style.display = "block";
                    contactForm.style.animation = "successFadeIn 0.4s ease-out forwards";
                }, 280);
            });
        }
    }

    // ================= PRESENTATION INTRO VIDEO PLAYER =================
    const playIntroBtn = document.getElementById("play-intro-btn");
    const videoModal = document.getElementById("video-modal");
    const closeVideoBtn = document.getElementById("close-video-btn");
    const introVideoPlayer = document.getElementById("intro-video-player");

    if (playIntroBtn && videoModal && closeVideoBtn && introVideoPlayer) {
        playIntroBtn.addEventListener("click", () => {
            videoModal.classList.add("open");
            playBeep("open");
            // Auto play
            introVideoPlayer.play().catch(err => {
                console.log("Auto-play blocked by browser. User must click play.", err);
            });
        });

        const closeVideo = () => {
            videoModal.classList.remove("open");
            playBeep("close");
            introVideoPlayer.pause();
            introVideoPlayer.currentTime = 0; // Rewind
        };

        closeVideoBtn.addEventListener("click", closeVideo);
        
        // Close on clicking overlay background
        videoModal.addEventListener("click", (e) => {
            if (e.target === videoModal) {
                closeVideo();
            }
        });
    }
});
