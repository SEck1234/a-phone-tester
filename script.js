
// =====================================
// PHONE MODEL DATABASE
// =====================================

const phoneModels = {
   
apple: {
    // iPhone 6 Series
    "iPhone 6": 1810,
    "iPhone 6 Plus": 2915,

    // iPhone 6s Series
    "iPhone 6s": 1715,
    "iPhone 6s Plus": 2750,

    // iPhone SE Series
    "iPhone SE (1st Generation)": 1624,
    "iPhone SE (2nd Generation)": 1821,
    "iPhone SE (3rd Generation)": 2018,

    // iPhone 7 Series
    "iPhone 7": 1960,
    "iPhone 7 Plus": 2900,

    // iPhone 8 Series
    "iPhone 8": 1821,
    "iPhone 8 Plus": 2691,

    // iPhone X Series
    "iPhone X": 2716,
    "iPhone XR": 2942,
    "iPhone XS": 2658,
    "iPhone XS Max": 3174,

    // iPhone 11 Series
    "iPhone 11": 3110,
    "iPhone 11 Pro": 3046,
    "iPhone 11 Pro Max": 3969,

    // iPhone 12 Series
    "iPhone 12 mini": 2227,
    "iPhone 12": 2815,
    "iPhone 12 Pro": 2815,
    "iPhone 12 Pro Max": 3687,

    // iPhone 13 Series
    "iPhone 13 mini": 2406,
    "iPhone 13": 3227,
    "iPhone 13 Pro": 3095,
    "iPhone 13 Pro Max": 4352,

    // iPhone 14 Series
    "iPhone 14": 3279,
    "iPhone 14 Plus": 4325,
    "iPhone 14 Pro": 3200,
    "iPhone 14 Pro Max": 4323,

    // iPhone 15 Series
    "iPhone 15": 3349,
    "iPhone 15 Plus": 4383,
    "iPhone 15 Pro": 3274,
    "iPhone 15 Pro Max": 4422,

    // iPhone 16 Series
    "iPhone 16": 3561,
    "iPhone 16 Plus": 4674,
    "iPhone 16 Pro": 3582,
    "iPhone 16 Pro Max": 4685
},


    samsung: {
        "Galaxy S25": 4000,
        "Galaxy S25+": 4900,
        "Galaxy S25 Ultra": 5000
    },

    google: {
        "Pixel 9": 4700,
        "Pixel 9 Pro XL": 5060
    }
};

// Populate model dropdown

function populatePhoneModels() {
    const brand = document.getElementById("phoneBrand").value;
    const modelSelect = document.getElementById("phoneModel");

    modelSelect.innerHTML =
        '<option value="">Select your model</option>';

    if (!brand) {
        modelSelect.disabled = true;
        showSelectedCapacity();
        return;
    }

    modelSelect.disabled = false;

    Object.keys(phoneModels[brand]).forEach(model => {
        const option = document.createElement("option");

        option.value = model;
        option.textContent = model;

        modelSelect.appendChild(option);
    });

    showSelectedCapacity();
}

// Display advertised capacity

function showSelectedCapacity() {
    const brand = document.getElementById("phoneBrand").value;
    const model = document.getElementById("phoneModel").value;

    const capacityValue = document.getElementById("capacityValue");
    const capacityDetails = document.getElementById("capacityDetails");

    if (!brand || !model || !phoneModels[brand][model]) {
        capacityValue.textContent = "Not selected";
        capacityDetails.textContent =
            "Choose your phone model to see its advertised capacity.";
        return;
    }

    const capacity = phoneModels[brand][model];

    capacityValue.textContent =
        capacity.toLocaleString() + " mAh";

    capacityDetails.textContent =
        model + " advertised typical battery capacity.";
}

// =====================================
// PHONECHECK - MAIN JAVASCRIPT
// =====================================

let passed = new Set();
let completed = new Set();

let cameraStream = null;
let microphoneStream = null;
let mediaRecorder = null;
let audioChunks = [];

// Update test status

function updateStatus(test, status, result) {
    const badge = document.getElementById(test + "Status");

    badge.textContent = status;
    badge.className = "badge";

    if (status === "Passed") {
        badge.classList.add("pass");
        passed.add(test);
        completed.add(test);
    } else if (status === "Failed") {
        badge.classList.add("fail");
        passed.delete(test);
        completed.add(test);
    } else {
        passed.delete(test);
        completed.delete(test);
    }

    updateDashboard();
}

// Update dashboard numbers

function updateDashboard() {
    const passedCount = passed.size;
    const completedCount = completed.size;
    const pendingCount = 6 - completedCount;
    const percentage = Math.round((completedCount / 6) * 100);

    document.getElementById("passedTests").textContent = passedCount;
    document.getElementById("pendingTests").textContent = pendingCount;

    document.getElementById("resultProgress").style.width =
        percentage + "%";

    document.getElementById("resultCount").textContent =
        completedCount + " of 6 tests completed";

    document.getElementById("resultPercent").textContent =
        percentage + "%";

    const message = document.getElementById("resultMessage");

    if (completedCount === 0) {
        message.textContent = "Complete your tests to see your results.";
    } else if (completedCount < 6) {
        message.textContent = "You are making progress! Keep testing.";
    } else if (passedCount === 6) {
        message.textContent = "All six tests passed!";
    } else {
        message.textContent = "Testing complete. Some tests need attention.";
    }
}

// =====================================
// 1. SPEAKER TEST
// =====================================

function testSpeaker() {
    try {
        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) {
            updateStatus("speaker", "Failed");
            alert("Your browser does not support the speaker test.");
            return;
        }

        const audioContext = new AudioContext();

        audioContext.resume().then(() => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = 440;

            gain.gain.value = 0.15;

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start();

            gain.gain.setTargetAtTime(
                0,
                audioContext.currentTime + 1,
                0.1
            );

            oscillator.stop(audioContext.currentTime + 1.5);

            oscillator.onended = () => {
                audioContext.close();
            };

            setTimeout(() => {
                const answer = confirm(
                    "Did you hear the test sound clearly?"
                );

                updateStatus(
                    "speaker",
                    answer ? "Passed" : "Failed"
                );
            }, 1600);
        });

    } catch (error) {
        updateStatus("speaker", "Failed");
        alert("Could not run the speaker test.");
    }
}

// =====================================
// 2. TOUCHSCREEN TEST
// =====================================

const touchSquares = document.querySelectorAll(".touch-square");

touchSquares.forEach(square => {
    square.addEventListener("pointerdown", () => {
        square.classList.add("touched");

        const touched = document.querySelectorAll(
            ".touch-square.touched"
        ).length;

        document.getElementById("touchProgress").textContent =
            touched + " / 9 areas tested";

        if (touched === 9) {
            updateStatus("touch", "Passed");
            alert("All nine touchscreen areas responded!");
        }
    });
});

function resetTouch() {
    touchSquares.forEach(square => {
        square.classList.remove("touched");
    });

    document.getElementById("touchProgress").textContent =
        "0 / 9 areas tested";

    updateStatus("touch", "Not Tested");
}

// =====================================
// 3. CAMERA TEST
// =====================================

async function testCamera() {
    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {
        updateStatus("camera", "Failed");
        alert("Camera access is unavailable. Use HTTPS or localhost.");
        return;
    }

    try {
        stopCamera();

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        const video = document.getElementById("cameraPreview");

        video.srcObject = cameraStream;
        video.style.display = "block";

        await video.play();

        const answer = confirm(
            "Can you see a live camera picture?"
        );

        updateStatus("camera", answer ? "Passed" : "Failed");

    } catch (error) {
        updateStatus("camera", "Failed");

        alert(
            "Camera could not be opened. Check your browser permissions."
        );
    }
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    const video = document.getElementById("cameraPreview");
    video.srcObject = null;
    video.style.display = "none";
}

// =====================================
// 4. MICROPHONE TEST
// =====================================

async function startRecording() {
    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia ||
        !window.MediaRecorder) {
        updateStatus("mic", "Failed");
        alert("Microphone recording is not supported by this browser.");
        return;
    }

    try {
        microphoneStream =
            await navigator.mediaDevices.getUserMedia({
                audio: true
            });

        audioChunks = [];

        mediaRecorder = new MediaRecorder(microphoneStream);

        mediaRecorder.ondataavailable = event => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, {
                type: mediaRecorder.mimeType
            });

            const audioURL = URL.createObjectURL(audioBlob);

            const playback = document.getElementById("audioPlayback");

            if (playback.dataset.previousUrl) {
                URL.revokeObjectURL(playback.dataset.previousUrl);
            }

            playback.src = audioURL;
            playback.dataset.previousUrl = audioURL;
            playback.style.display = "block";

            microphoneStream.getTracks().forEach(track => track.stop());
            microphoneStream = null;

            setTimeout(() => {
                const answer = confirm(
                    "Did your recording play back clearly?"
                );

                updateStatus("mic", answer ? "Passed" : "Failed");
            }, 300);
        };

        mediaRecorder.start();

        alert("Recording started! Speak for a few seconds, then press Stop Recording.");

    } catch (error) {
        updateStatus("mic", "Failed");
        alert("Could not access the microphone. Check permissions.");
    }
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
    } else {
        alert("Start a recording first!");
    }
}

// =====================================
// 5. BATTERY TEST
// =====================================

async function testBattery() {
    const batteryLevel = document.getElementById("batteryLevel");
    const batteryFill = document.getElementById("batteryFill");
    const batteryDetails = document.getElementById("batteryDetails");

    if (!navigator.getBattery) {
        batteryLevel.textContent = "N/A";
        batteryFill.style.width = "0%";

        batteryDetails.textContent =
            "Battery information is not supported by this browser.";

        updateStatus("battery", "Failed");

        return;
    }

    try {
        const battery = await navigator.getBattery();

        const percentage = Math.round(battery.level * 100);

        batteryLevel.textContent = percentage + "%";
        batteryFill.style.width = percentage + "%";

        batteryDetails.textContent = battery.charging
            ? "Your device reports that it is charging."
            : "Your device reports that it is not charging.";

        updateStatus("battery", "Passed");

    } catch (error) {
        batteryLevel.textContent = "N/A";
        batteryDetails.textContent =
            "Unable to retrieve battery information.";

        updateStatus("battery", "Failed");
    }
}

// =====================================
// 6. INTERNET TEST
// =====================================

async function testInternet() {
    const internetInfo = document.getElementById("internetInfo");

    internetInfo.textContent = "Checking connection...";

    try {
        if (!navigator.onLine) {
            throw new Error("Device is offline");
        }

        // Check actual access to an external server
        const response = await fetch(
            "https://www.gstatic.com/generate_204",
            {
                method: "GET",
                cache: "no-store",
                mode: "no-cors"
            }
        );

        internetInfo.textContent =
            "Your device can reach an internet server.";

        updateStatus("internet", "Passed");

    } catch (error) {
        internetInfo.textContent =
            "No internet connection could be confirmed.";

        updateStatus("internet", "Failed");
    }
}

// =====================================
// QUICK CHECKS
// =====================================

async function runQuickChecks() {
    await testBattery();
    await testInternet();

    alert(
        "Quick checks finished! Continue with the speaker, touchscreen, camera and microphone tests."
    );
}

// =====================================
// RESET ALL TESTS
// =====================================

function resetTests() {
    stopCamera();

    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
    }

    if (microphoneStream) {
        microphoneStream.getTracks().forEach(track => track.stop());
        microphoneStream = null;
    }

    const playback = document.getElementById("audioPlayback");

    playback.pause();

    if (playback.dataset.previousUrl) {
        URL.revokeObjectURL(playback.dataset.previousUrl);
    }

    playback.removeAttribute("src");
    playback.dataset.previousUrl = "";
    playback.style.display = "none";

    audioChunks = [];
    mediaRecorder = null;

    resetTouch();

    const tests = [
        "speaker",
        "camera",
        "mic",
        "battery",
        "internet"
    ];

    tests.forEach(test => {
        updateStatus(test, "Not Tested");
    });

    document.getElementById("batteryLevel").textContent = "--%";
    document.getElementById("batteryFill").style.width = "0%";
    document.getElementById("batteryDetails").textContent =
        "Waiting for test...";

    document.getElementById("internetInfo").textContent =
        "Connection not checked";

    updateDashboard();
}

// Initial dashboard

updateDashboard();


// =====================================
// 7. CHARGING PORT TEST
// =====================================

async function testCharging() {
    const info = document.getElementById("chargingInfo");
    const level = document.getElementById("chargingLevel");
    const details = document.getElementById("chargingDetails");

    if (!navigator.getBattery) {
        info.textContent =
            "Charging detection is not supported by this browser.";

        level.textContent = "N/A";
        details.textContent =
            "Your browser does not provide battery information.";

        updateStatus("charging", "Failed");
        return;
    }

    try {
        const battery = await navigator.getBattery();

        const percentage = Math.round(battery.level * 100);

        level.textContent = percentage + "%";

        if (battery.charging) {
            info.textContent =
                "Charging connection detected!";

            details.textContent =
                "Your device reports that it is charging.";

            updateStatus("charging", "Passed");

        } else {
            info.textContent =
                "No charging connection detected.";

            details.textContent =
                "Connect your charger and try again.";

            updateStatus("charging", "Failed");
        }

    } catch (error) {
        info.textContent =
            "Could not retrieve charging information.";

        updateStatus("charging", "Failed");
    }
}
