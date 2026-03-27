document.addEventListener("DOMContentLoaded", () => {
    // Screen Elements
    const screenInput = document.getElementById("screen-input");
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
                body: JSON.stringify({ text })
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
        document.getElementById("out-location").textContent = data.location || "Unknown";
        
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
        // Button is now always visible for user testing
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
        const actionList = document.getElementById("action-plan-list");
        actionList.innerHTML = "";
        (data.action_plan || []).forEach(step => {
            const li = document.createElement("li");
            li.textContent = step;
            if (severity >= 85) li.style.fontWeight = "600";
            actionList.appendChild(li);
        });

        // Services
        const servicesTags = document.getElementById("services-tags");
        servicesTags.innerHTML = "";
        (data.services_required || []).forEach(svc => {
            const span = document.createElement("span");
            span.className = "tag";
            span.textContent = svc.replace(/_/g, " ");
            if (severity >= 85 && svc.toLowerCase().includes("ambulance")) {
                span.style.backgroundColor = "var(--danger-bg)";
                span.style.borderColor = "var(--danger)";
                span.style.color = "var(--danger)";
                span.style.fontWeight = "700";
            }
            servicesTags.appendChild(span);
        });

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
        
        dispatchBtn.innerHTML = "<span>✅</span> Dispatched";
        dispatchBtn.style.opacity = "1";
    });
});
