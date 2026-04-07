document.addEventListener("DOMContentLoaded", () => {
    // Screen Elements
    const screenInput = document.getElementById("input-screen");
    const screenResult = document.getElementById("screen-result");
    const backBtn = document.getElementById("back-btn");

    // Input Screen Elements
    const form = document.getElementById("sos-form");
    const input = document.getElementById("emergency-input");
    const submitBtn = document.getElementById("submit-btn");
    const btnText = document.querySelector(".btn-text");
    const spinnerContainer = document.querySelector(".spinner-container");
    const loadingText = document.getElementById("loading-text");
    const errorMessage = document.getElementById("error-message");
    const micBtn = document.getElementById("mic-btn");
    const micStatus = document.getElementById("mic-status");
    
    // Tutorial Elements
    const screenTutorial = document.getElementById("tutorial-screen");
    const startBtn = document.getElementById("start-btn");

    // Language Selection
    const languageSelectTut = document.getElementById("language-select-tut");
    const languageSelectMain = document.getElementById("language-select");
    let selectedLanguage = "en";

    const tutorialTranslations = {
        en: {
            welcome: "Welcome to AstraSOS",
            subtitle: "Your AI Emergency Dispatcher",
            step1: "<strong>Detailed Incident Reporting:</strong> Describe the emergency in any language (English, Hindi, Telugu, etc.). AI parses messy descriptions into structured data instantly.",
            step2: "<strong>Intelligent Analysis:</strong> Click Analyze to let the AI process the situation, identify injuries, estimate severity, and prioritize response units.",
            step3: "<strong>Guided Action Plan:</strong> Follow the step-by-step instructions provided by the AI. Stay calm; help is on the way based on your input.",
            voiceHint: "🎤 Tip: Use <strong>Voice Input</strong> for hands-free emergency reporting.",
            startBtn: "Start Now",
            inputTitle: "AstraSOS",
            inputSubtitle: "AI Emergency Road Safety System for India",
            inputInstruction: "Describe the emergency (Multilingual, Hinglish supported):"
        },
        hi: {
            welcome: "AstraSOS में आपका स्वागत है",
            subtitle: "आपका AI आपातकालीन डिस्पैचर",
            step1: "<strong>विस्तृत घटना रिपोर्टिंग:</strong> किसी भी भाषा (अंग्रेजी, हिंदी, तेलुगु, आदि) में आपातकाल का वर्णन करें। AI तुरंत जटिल विवरणों को व्यवस्थित डेटा में बदल देता है।",
            step2: "<strong>बुद्धिमान विश्लेषण:</strong> AI को स्थिति का विश्लेषण करने, चोटों की पहचान करने और गंभीरता का अनुमान लगाने के लिए 'Analyze' पर क्लिक करें।",
            step3: "<strong>निर्देशित कार्य योजना:</strong> AI द्वारा प्रदान किए गए चरण-दर-चरण निर्देशों का पालन करें। शांत रहें; आपकी जानकारी के आधार पर मदद रास्ते में है।",
            voiceHint: "🎤 टिप: हाथों से मुक्त रिपोर्टिंग के लिए <strong>वॉयस इनपुट</strong> का उपयोग करें।",
            startBtn: "अभी शुरू करें",
            inputTitle: "AstraSOS",
            inputSubtitle: "भारत के लिए AI आपातकालीन सड़क सुरक्षा प्रणाली",
            inputInstruction: "आपातकाल का वर्णन करें (बहुभाषी, हिंग्लिश समर्थित):"
        },
        te: {
            welcome: "AstraSOS కి స్వాగతం",
            subtitle: "మీ AI ఎమర్జెన్సీ డిస్పాచర్",
            step1: "<strong>వివరణాత్మక నివేదిక:</strong> మీకు నచ్చిన భాషలో (ఇంగ్లీష్, హిందీ, తెలుగు, మొదలైనవి) అత్యవసర పరిస్థితిని వివరించండి. AI వెంటనే వివరాలను విశ్లేషిస్తుంది.",
            step2: "<strong>తెలివైన విశ్లేషణ:</strong> పరిస్థితిని విశ్లేషించడానికి, గాయాలను గుర్తించడానికి మరియు తీవ్రతను అంచనా వేయడానికి 'Analyze' క్లిక్ చేయండి.",
            step3: "<strong>మార్గదర్శక కార్యాచరణ:</strong> AI అందించిన దశల వారీ సూచనలను అనుసరించండి. ప్రశాంతంగా ఉండండి; మీ సమాచారం ఆధారంగా సహాయం అందుతుంది.",
            voiceHint: "🎤 చిట్కా: వాయిస్ ఇన్‌పుట్ ఫీచర్‌ని ఉపయోగించండి.",
            startBtn: "ఇప్పుడే ప్రారంభించండి",
            inputTitle: "AstraSOS",
            inputSubtitle: "భారతదేశం కోసం AI ఎమర్జెన్సీ రోడ్ సేఫ్టీ సిస్టమ్",
            inputInstruction: "అత్యవసర పరిస్థితిని వివరించండి:"
        },
        ta: {
            welcome: "AstraSOS-க்கு வரவேற்கிறோம்",
            subtitle: "உங்கள் AI அவசர கால உதவியாளர்",
            step1: "<strong>விரிவான அறிக்கை:</strong> எந்த மொழியிலும் (ஆங்கிலம், இந்தி, தெலுங்கு, தமிழ் போன்றவை) அவசரநிலையை விவரிக்கவும். AI உடனடியாக விவரங்களை பகுப்பாய்வு செய்யும்.",
            step2: "<strong>புத்திசாலித்தனமான பகுப்பாய்வு:</strong> நிலையை ஆய்வு செய்ய 'Analyze' என்பதை கிளிக் செய்யவும். இது காயங்களை கண்டறிந்து முன்னுரிமை அளிக்கும்.",
            step3: "<strong>வழிகாட்டப்பட்ட திட்டம்:</strong> AI வழங்கும் படிப்படியான வழிமுறைகளைப் பின்பற்றவும். நிதானமாக இருங்கள்; உதவி விரைவில் கிடைக்கும்.",
            voiceHint: "🎤 குறிப்பு: குரல் உள்ளீட்டு வசதியைப் பயன்படுத்தவும்.",
            startBtn: "இப்போதே தொடங்கு",
            inputTitle: "AstraSOS",
            inputSubtitle: "இந்தியாவிற்கான AI சாலை பாதுகாப்பு அமைப்பு",
            inputInstruction: "அவசரநிலையை விவரிக்கவும்:"
        },
        kn: {
            welcome: "AstraSOS ಗೆ ಸುಸ್ವಾಗತ",
            subtitle: "ನಿಮ್ಮ AI ತುರ್ತು ಸಂವಹನ ವ್ಯವಸ್ಥೆ",
            step1: "<strong>ವಿವರವಾದ ವರದಿ:</strong> ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ. AI ತಕ್ಷಣವೇ ಮಾಹಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.",
            step2: "<strong>ಬುದ್ಧಿವಂತ ವಿಶ್ಲೇಷಣೆ:</strong> ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲು 'Analyze' ಕ್ಲಿಕ್ ಮಾಡಿ. ಇದು ಗಾಯದ ತೀವ್ರತೆಯನ್ನು ಗುರುತಿಸುತ್ತದೆ.",
            step3: "<strong>ಮಾರ್ಗದರ್ಶಿ ಯೋಜನೆ:</strong> AI ಒದಗಿಸಿದ ಸೂಚನೆಗಳನ್ನು ಪಾಲಿಸಿ. ಶಾಂತರಾಗಿರಿ; ಸಹಾಯ ಶೀಘ್ರದಲ್ಲೇ ತಲುಪಲಿದೆ.",
            voiceHint: "🎤 ಸಲಹೆ: ವಾಯ್ಸ್ ಇನ್‌ಪುಟ್ ಬಳಸಿ.",
            startBtn: "ಈಗಲೇ ಪ್ರಾರಂಭಿಸಿ",
            inputTitle: "AstraSOS",
            inputSubtitle: "ಭಾರತಕ್ಕಾಗಿ AI ರಸ್ತೆ ಸುರಕ್ಷತಾ ವ್ಯವಸ್ಥೆ",
            inputInstruction: "ತುರ್ತು ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ:"
        },
        ml: {
            welcome: "AstraSOS-ലേക്ക് സ്വാഗതം",
            subtitle: "നിങ്ങളുടെ AI എമർജൻസി ഡിസ്പാച്ചർ",
            step1: "<strong>വിശദമായ റിപ്പോർട്ടിംഗ്:</strong> ഏതെങ്കിലും ഭാഷയിൽ സാഹചര്യം വിവരിക്കുക. AI വിവരങ്ങൾ വേഗത്തിൽ വിശകലനം ചെയ്യും.",
            step2: "<strong>വിദഗ്ദ്ധ വിശകലനം:</strong> പരിക്കുകളും ഗൗരവവും തിരിച്ചറിയാൻ 'Analyze' ക്ലിಕ್ ചെയ്യുക.",
            step3: "<strong>നിർദ്ദേശങ്ങൾ പാലിക്കുക:</strong> AI നൽകുന്ന നിർദ്ദേശങ്ങൾ പിന്തുടരുക. പരിഭ്രാന്തരാകരുത്, സഹായം ഉടൻ എത്തും.",
            voiceHint: "🎤 ടിപ്പ്: വോയ്‌സ് ഇൻപുട്ട് ഉപയോഗിക്കുക.",
            startBtn: "തുടങ്ങാം",
            inputTitle: "AstraSOS",
            inputSubtitle: "ഇന്ത്യയ്ക്കായുള്ള AI റോഡ് സുരക്ഷാ സംവിധാനം",
            inputInstruction: "സാഹചര്യം വിവരിക്കുക:"
        },
        bn: {
            welcome: "AstraSOS-এ স্বাগতম",
            subtitle: "আপনার AI জরুরি অবস্থার সাহায্যকারী",
            step1: "<strong>বিস্তারিত রিপোর্টিং:</strong> যেকোনো ভাষায় আপনার জরুরি অবস্থা বর্ণনা করুন। AI দ্রুত বিস্তারিত তথ্য বিশ্লেষণ করবে।",
            step2: "<strong>বুদ্ধিমান বিশ্লেষণ:</strong> পরিস্থিতির গুরুত্ব এবং আঘাত বুঝতে 'Analyze' বাটনে ক্লিক করুন।",
            step3: "<strong>নির্দেশিত পরিকল্পনা:</strong> AI প্রদত্ত ধাপগুলি অনুসরণ করুন। শান্ত থাকুন; সাহায্য দ্রুত পৌঁছাবে।",
            voiceHint: "🎤 টিপ: ভয়েস ইনপুট ব্যবহার করুন।",
            startBtn: "এখনই শুরু করুন",
            inputTitle: "AstraSOS",
            inputSubtitle: "ভারতের জন্য AI জরুরি সড়ক নিরাপত্তা ব্যবস্থা",
            inputInstruction: "জরুরি অবস্থা বর্ণনা করুন:"
        },
        mr: {
            welcome: "AstraSOS मध्ये आपले स्वागत आहे",
            subtitle: "तुमचा AI आपत्कालीन डिस्पॅचर",
            step1: "<strong>तपशीलवार माहिती:</strong> कोणत्याही भाषेत अपघाताची माहिती द्या. AI त्वरित सर्व माहितीचे विश्लेषण करेल।",
            step2: "<strong>बुद्धिमान विश्लेषण:</strong> परिस्थिती आणि जखमांचे गांभीर्य समजण्यासाठी 'Analyze' वर क्लिक करा।",
            step3: "<strong>मार्गदर्शक योजना:</strong> AI ने दिलेल्या सूचनांचे पालन करा। घाबरू नका; मदत लवकरच पोहोचेल।",
            voiceHint: "🎤 टीप: व्हॉइस इनपुट वैशिष्ट्याचा वापर करा।",
            startBtn: "आता सुरू करा",
            inputTitle: "AstraSOS",
            inputSubtitle: "भारतासाठी AI आपत्कालीन रस्ते सुरक्षा प्रणाली",
            inputInstruction: "आपत्कालीन परिस्थितीचे वर्णन करा:"
        },
        ar: {
            welcome: "مرحباً بكم في AstraSOS",
            subtitle: "مرسل الطوارئ بالذكاء الاصطناعي",
            step1: "<strong>تغطية مفصلة للحوادث:</strong> صف الحالة الطارئة بأي لغة. سيقوم الذكاء الاصطناعي بتحليل البيانات فوراً.",
            step2: "<strong>تحليل ذكي:</strong> انقر على تحليل لمعالجة الموقف، وتحديد الإصابات، وتحديد الأولويات.",
            step3: "<strong>خطة عمل موجهة:</strong> اتبع تعليمات الذكاء الاصطناعي خطوة بخطوة. ابقَ هادئاً، المساعدة في الطريق.",
            voiceHint: "🎤 نصيحة: استخدم الإدخال الصوتي.",
            startBtn: "ابدأ الآن",
            inputTitle: "AstraSOS",
            inputSubtitle: "نظام سلامة الطرق الذكي للهند",
            inputInstruction: "صف الحالة الطارئة:"
        },
        es: {
            welcome: "Bienvenido a AstraSOS",
            subtitle: "Tu despachador de emergencias con IA",
            step1: "<strong>Reporte Detallado:</strong> Describe la emergencia en cualquier idioma. La IA procesará la información al instante.",
            step2: "<strong>Análisis Inteligente:</strong> Haz clic en Analizar para identificar lesiones y priorizar la respuesta.",
            step3: "<strong>Plan de Acción Guiado:</strong> Sigue las instrucciones paso a paso de la IA. Mantén la calma; la ayuda está en camino.",
            voiceHint: "🎤 Consejo: Usa la entrada de voz para reportar sin manos.",
            startBtn: "Comenzar ahora",
            inputTitle: "AstraSOS",
            inputSubtitle: "Sistema de Seguridad Vial con IA para India",
            inputInstruction: "Describe la emergencia:"
        }
    };

    function updateMultilingualUI(lang) {
        const t = tutorialTranslations[lang] || tutorialTranslations.en;
        
        // Tutorial Screen
        document.getElementById("tut-welcome").textContent = t.welcome;
        document.getElementById("tut-subtitle").textContent = t.subtitle;
        document.getElementById("step-1-text").innerHTML = t.step1;
        document.getElementById("step-2-text").innerHTML = t.step2;
        document.getElementById("step-3-text").innerHTML = t.step3;
        document.getElementById("tut-voice-hint").innerHTML = t.voiceHint;
        startBtn.textContent = t.startBtn;

        // Input Screen
        document.getElementById("app-title").textContent = t.inputTitle;
        document.getElementById("app-subtitle").textContent = t.inputSubtitle;
        document.getElementById("input-instruction").textContent = t.inputInstruction;
        
        // Sync Dropdowns
        languageSelectTut.value = lang;
        languageSelectMain.value = lang;
        selectedLanguage = lang;
    }

    // Result Screen Elements
    const criticalAlert = document.getElementById("critical-alert");
    const dispatchBtn = document.getElementById("dispatch-btn");
    const dispatchPanel = document.getElementById("dispatch-status-panel");
    const dispatchLog = document.getElementById("dispatch-log");
    
    // Local API URL
    const API_URL = "http://localhost:8000/analyze";

    // Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    let isRecording = false;
    
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.continuous = true;
        recognition.interimResults = true;

        const stopRecording = () => {
            if (!isRecording) return;
            isRecording = false;
            recognition.stop();
            micStatus.classList.add("hidden");
            micBtn.innerHTML = "🎤";
            micBtn.classList.remove("recording");
        };

        recognition.onstart = function() {
            isRecording = true;
            micStatus.classList.remove("hidden");
            micBtn.innerHTML = "🛑";
            micBtn.classList.add("recording");
        };

        recognition.onresult = function(event) {
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }
            if (finalTranscript) {
                input.value = input.value ? input.value + " " + finalTranscript : finalTranscript;
            }
        };

        recognition.onerror = function(event) {
            console.error("Speech recognition error", event.error);
            stopRecording();
        };

        recognition.onend = function() {
            stopRecording();
        };

        micBtn.addEventListener("click", () => {
            if (isRecording) {
                stopRecording();
            } else {
                try { recognition.start(); } catch(e) {}
            }
        });
    } else {
        micBtn.style.display = "none";
        console.warn("Speech Recognition API not supported in this browser.");
    }

    // Tutorial Logic will be handled by window.onload and startApp

    // Language Change Handling
    languageSelectTut.addEventListener("change", (e) => {
        updateMultilingualUI(e.target.value);
    });

    languageSelectMain.addEventListener("change", (e) => {
        updateMultilingualUI(e.target.value);
    });

    // Default UI Initialization
    updateMultilingualUI(selectedLanguage);

    // Navigation
    function showResultScreen() {
        screenInput.classList.remove("active");
        setTimeout(() => {
            screenInput.classList.add("hidden");
            screenResult.classList.remove("hidden");
            // Small delay to allow display:block to apply before opacity transition
            setTimeout(() => screenResult.classList.add("active"), 50);
        }, 400);
    }

    function showInputScreen() {
        screenResult.classList.remove("active");
        setTimeout(() => {
            screenResult.classList.add("hidden");
            screenInput.classList.remove("hidden");
            setTimeout(() => screenInput.classList.add("active"), 50);
        }, 400);
    }

    backBtn.addEventListener("click", () => {
        showInputScreen();
        // Reset form and states gracefully
        setTimeout(() => {
            input.value = "";
            submitBtn.disabled = false;
            btnText.classList.remove("hidden");
            spinnerContainer.classList.add("hidden");
            errorMessage.classList.add("hidden");
            dispatchPanel.classList.add("hidden");
            dispatchLog.innerHTML = "";
            dispatchBtn.innerHTML = "<span>🚑</span> Dispatch Emergency Services";
            dispatchBtn.disabled = false;
            dispatchBtn.style.opacity = "1";
        }, 400); 
    });

    // Form Submission
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const text = input.value.trim();
        if (!text) return;

        const lowerText = text.toLowerCase();
        if (text.length < 8 || lowerText === "hello" || lowerText === "hi" || lowerText === "test") {
            showError("⚠️ Please provide a detailed description of the emergency.");
            return;
        }

        // UI Loading State
        submitBtn.disabled = true;
        btnText.classList.add("hidden");
        spinnerContainer.classList.remove("hidden");
        errorMessage.classList.add("hidden");

        const loadingSteps = [
            "Analyzing situation...",
            "Detecting injuries...",
            "Estimating severity...",
            "Identifying emergency services...",
            "Generating response..."
        ];

        let sequenceRunning = true;
        const runSequence = async () => {
            for (let i = 0; i < loadingSteps.length; i++) {
                if (!sequenceRunning) break;
                loadingText.textContent = loadingSteps[i];
                await new Promise(r => setTimeout(r, 900));
            }
        };

        const sequencePromise = runSequence();

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    text,
                    language: selectedLanguage
                })
            });

            if (!response.ok) throw new Error("Server Error");

            const data = await response.json();
            
            await sequencePromise; // wait for cinematic loading to finish

            if (data.error || data.severity === 0) {
                showError(data.error || "⚠️ Not an emergency. Please provide a valid emergency description.");
                return; // Halt completely
            } else {
                checkLocationAndProceed(data);
            }

        } catch (error) {
            sequenceRunning = false;
            showError("⚠️ Unable to analyze. Please try again. (" + error.message + ")");
            console.error(error);
        } finally {
            submitBtn.disabled = false;
            btnText.classList.remove("hidden");
            spinnerContainer.classList.add("hidden");
        }
    });

    function showError(msg) {
        errorMessage.innerHTML = msg;
        errorMessage.classList.remove("hidden");
    }

    // Location Intercept Logic
    const locationModal = document.getElementById("location-modal");
    const skipLocBtn = document.getElementById("skip-location-btn");
    const submitLocBtn = document.getElementById("submit-location-btn");
    const manualLocInput = document.getElementById("manual-location-input");

    let pendingData = null;

    function checkLocationAndProceed(data) {
        const loc = (data.location || "").toUpperCase();
        const hasMissingLocation = (data.missing_info || []).some(info => info.toLowerCase().includes("location") || info.toLowerCase().includes("address") || info.toLowerCase().includes("where"));
        
        if (!loc || loc === "UNKNOWN_LOCATION_REQUIRED" || loc.includes("UNKNOWN") || loc.includes("NEARBY ROAD") || loc.includes("NEARBY HIGHWAY") || hasMissingLocation) {
            pendingData = data;
            screenInput.classList.remove("active");
            setTimeout(() => {
                locationModal.classList.remove("hidden");
                void locationModal.offsetWidth; // Trigger reflow
                locationModal.classList.add("active");
            }, 400);
        } else {
            renderResults(data);
            showResultScreen();
        }
    }

    function proceedToResultsFromModal() {
        if (!pendingData) return;
        locationModal.classList.remove("active");
        setTimeout(() => {
            locationModal.classList.add("hidden");
            renderResults(pendingData);
            
            // Display Results Screen (Screen 2)
            screenInput.classList.add("hidden");
            screenResult.classList.remove("hidden");
            setTimeout(() => screenResult.classList.add("active"), 50);
            
            pendingData = null;
            manualLocInput.value = "";
        }, 300);
    }

    submitLocBtn.addEventListener("click", () => {
        if (pendingData) {
            const val = manualLocInput.value.trim();
            if (val) {
                pendingData.location = val;
                pendingData.map_link = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(val);
                
                const locQuery = encodeURIComponent(val);
                pendingData.nearby_services = {
                    hospitals_map: `https://www.google.com/maps/search/hospitals+near+${locQuery}`,
                    police_map: `https://www.google.com/maps/search/police+station+near+${locQuery}`,
                    fire_map: `https://www.google.com/maps/search/fire+station+near+${locQuery}`
                };
                
                proceedToResultsFromModal();
            } else {
                manualLocInput.style.borderColor = "var(--danger)";
                manualLocInput.placeholder = "Location is mandatory!";
            }
        }
    });

    function renderResults(data) {
        // Core Info
        document.getElementById("out-type").textContent = data.accident_type || "Unknown";
        document.getElementById("location").innerText = data.location || "Unknown";
        
        const mapLinkSpan = document.getElementById("out-map-link");
        if (data.map_link) {
            mapLinkSpan.href = data.map_link;
            mapLinkSpan.classList.remove("hidden");
        } else {
            mapLinkSpan.classList.add("hidden");
        }

        document.getElementById("out-injuries").textContent = data.injuries || "Unknown";

        // Severity
        const severity = data.severity || 0;
        const priority = (data.priority_level || "").toLowerCase();
        
        const ring = document.getElementById("severity-ring");
        const score = document.getElementById("severity-score");
        const badge = document.getElementById("priority-label");

        score.textContent = `${severity}/100`;
        badge.textContent = priority.toUpperCase() || "UNKNOWN";
        badge.className = `badge ${priority}`;

        if (severity >= 85) {
            ring.style.borderColor = "var(--danger)";
            criticalAlert.classList.remove("hidden");
            document.querySelectorAll('.card').forEach(c => {
                c.style.borderColor = 'rgba(248, 81, 73, 0.4)';
            });
        }
        else if (severity >= 70) {
            ring.style.borderColor = "var(--warning)";
        }
        else if (severity >= 40) {
            ring.style.borderColor = "var(--brand-accent)";
        }
        else {
            ring.style.borderColor = "var(--success)";
        }

        // Auto Dispatch Simulation Button Display
        dispatchBtn.disabled = false;
        dispatchBtn.style.opacity = "1";
        dispatchBtn.innerHTML = "<span>🚑</span> Dispatch Emergency Services";

        // Reset borders if not critical
        if (severity < 85) {
            criticalAlert.classList.add("hidden");
            document.querySelectorAll('.card').forEach(c => {
                c.style.borderColor = 'var(--border-color)';
            });
        }

        // Action Plan
        if (!data.action_plan || data.action_plan.length === 0) {
            document.getElementById("action-plan").innerHTML = "<li>No actions available</li>";
        } else {
            document.getElementById("action-plan").innerHTML =
                data.action_plan.map((step, i) => `<li>${i + 1}. ${step}</li>`).join("");
        }

        // Services
        document.getElementById("services").innerHTML =
            (data.services_required || []).map(s => `<span>${s.replace(/_/g, " ")}</span>`).join("");

        // Local Intel
        const localIntelContainer = document.getElementById("local-intel-container");
        if (data.nearest_hospital || data.nearest_police_station) {
            localIntelContainer.classList.remove("hidden");
            document.getElementById("out-hospital").textContent = data.nearest_hospital || "N/A";
            document.getElementById("out-police").textContent = data.nearest_police_station || "N/A";
        } else {
            localIntelContainer.classList.add("hidden");
        }

        // Reasoning
        document.getElementById("out-reasoning").textContent = data.reasoning || "No reasoning provided.";

        // Nearby Services Extraction
        const nearbySection = document.getElementById("nearby-services");
        if (data.nearby_services && nearbySection) {
            const services = data.nearby_services;
            nearbySection.classList.remove("hidden");
            
            document.getElementById("hospital-btn").onclick = () => {
                window.open(services.hospitals_map, "_blank");
            };
            document.getElementById("police-btn").onclick = () => {
                window.open(services.police_map, "_blank");
            };
            document.getElementById("fire-btn").onclick = () => {
                window.open(services.fire_map, "_blank");
            };
        } else if (nearbySection) {
            nearbySection.classList.add("hidden");
        }

        // Missing Info
        const missingContainer = document.getElementById("missing-info-container");
        const missingList = document.getElementById("missing-info-list");
        missingList.innerHTML = "";
        
        const missingInfo = data.missing_info || [];
        if (missingInfo.length > 0 && !(missingInfo.length === 1 && !missingInfo[0])) {
            missingContainer.classList.remove("hidden");
            missingInfo.forEach(info => {
                const li = document.createElement("li");
                li.textContent = info;
                missingList.appendChild(li);
            });
        } else {
            missingContainer.classList.add("hidden");
        }
    }

    // Auto Dispatch Simulation Logic
    dispatchBtn.addEventListener("click", async () => {
        dispatchBtn.disabled = true;
        dispatchBtn.style.opacity = "0.7";
        dispatchBtn.innerHTML = "<span>🚑</span> Dispatching...";
        
        dispatchPanel.classList.remove("hidden");
        dispatchLog.innerHTML = "";
        
        const dispatchSteps = [
            "> Connecting to ambulance service...",
            "> Alerting nearest hospital...",
            "> Notifying police station...",
            "> Dispatch successful. Units en route."
        ];
        
        for (let i = 0; i < dispatchSteps.length; i++) {
            await new Promise(r => setTimeout(r, 1000));
            const li = document.createElement("li");
            li.style.opacity = "0";
            li.style.transition = "opacity 0.3s ease-in";
            
            if (i === dispatchSteps.length - 1) {
                li.style.color = "var(--success)";
                li.style.fontWeight = "bold";
                li.textContent = dispatchSteps[i];
            } else {
                li.textContent = dispatchSteps[i];
                li.style.color = "var(--text-primary)";
            }
            
            dispatchLog.appendChild(li);
            void li.offsetWidth;
            li.style.opacity = "1";
            
            // Auto scroll container if needed
            dispatchPanel.scrollTop = dispatchPanel.scrollHeight;
        }
        
    });
});

window.onload = function () {
    const seen = localStorage.getItem("seenTutorial");
    const tut = document.getElementById("tutorial-screen");
    const inp = document.getElementById("input-screen");
    
    if (!seen) {
        tut.classList.remove("hidden");
        tut.classList.add("active");
        inp.classList.add("hidden");
        inp.classList.remove("active");
    } else {
        tut.classList.add("hidden");
        tut.classList.remove("active");
        inp.classList.remove("hidden");
        inp.classList.add("active");
    }
};

function startApp() {
    localStorage.setItem("seenTutorial", "true");
    const tut = document.getElementById("tutorial-screen");
    const inp = document.getElementById("input-screen");
    
    tut.classList.remove("active");
    setTimeout(() => {
        tut.classList.add("hidden");
        inp.classList.remove("hidden");
        setTimeout(() => inp.classList.add("active"), 50);
    }, 400);
}
