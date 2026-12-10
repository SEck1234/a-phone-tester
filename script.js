
const TOTAL_TESTS = 7;

const testNames = {
  speaker: "Speaker",
  touch: "Touchscreen",
  camera: "Camera",
  microphone: "Microphone",
  battery: "Battery information",
  internet: "Internet connection",
  charging: "Charging status"
};

const statuses = {
  speaker: "pending",
  touch: "pending",
  camera: "pending",
  microphone: "pending",
  battery: "pending",
  internet: "pending",
  charging: "pending"
};

const batteryModels = {
  apple: {
    "iPhone 6": 1810,
    "iPhone 6 Plus": 2915,
    "iPhone 6s": 1715,
    "iPhone 6s Plus": 2750,
    "iPhone SE (1st Generation)": 1624,
    "iPhone 7": 1960,
    "iPhone 7 Plus": 2900,
    "iPhone 8": 1821,
    "iPhone 8 Plus": 2691,
    "iPhone X": 2716,
    "iPhone XR": 2942,
    "iPhone XS": 2658,
    "iPhone XS Max": 3174,
    "iPhone 11": 3110,
    "iPhone 11 Pro": 3046,
    "iPhone 11 Pro Max": 3969,
    "iPhone SE (2nd Generation)": 1821,
    "iPhone 12 mini": 2227,
    "iPhone 12": 2815,
    "iPhone 12 Pro": 2815,
    "iPhone 12 Pro Max": 3687,
    "iPhone 13 mini": 2406,
    "iPhone 13": 3227,
    "iPhone 13 Pro": 3095,
    "iPhone 13 Pro Max": 4352,
    "iPhone SE (3rd Generation)": 2018,
    "iPhone 14": 3279,
    "iPhone 14 Plus": 4325,
    "iPhone 14 Pro": 3200,
    "iPhone 14 Pro Max": 4323,
    "iPhone 15": 3349,
    "iPhone 15 Plus": 4383,
    "iPhone 15 Pro": 3274,
    "iPhone 15 Pro Max": 4422,
    "iPhone 16": 3561,
    "iPhone 16 Plus": 4674,
    "iPhone 16 Pro": 3582,
    "iPhone 16 Pro Max": 4685
  },

  samsung: {
    "Galaxy S20": 4000,
    "Galaxy S20+": 4500,
    "Galaxy S20 Ultra": 5000,
    "Galaxy S21": 4000,
    "Galaxy S21+": 4800,
    "Galaxy S21 Ultra": 5000,
    "Galaxy S22": 3700,
    "Galaxy S22+": 4500,
    "Galaxy S22 Ultra": 5000,
    "Galaxy S23": 3900,
    "Galaxy S23+": 4700,
    "Galaxy S23 Ultra": 5000,
    "Galaxy S24": 4000,
    "Galaxy S24+": 4900,
    "Galaxy S24 Ultra": 5000,
    "Galaxy S25": 4000,
    "Galaxy S25+": 4900,
    "Galaxy S25 Ultra": 5000
  },

  google: {
    "Pixel 6": 4614,
    "Pixel 6 Pro": 5003,
    "Pixel 6a": 4410,
    "Pixel 7": 4355,
    "Pixel 7 Pro": 5000,
    "Pixel 7a": 4385,
    "Pixel 8": 4575,
    "Pixel 8 Pro": 5050,
    "Pixel 8a": 4492,
    "Pixel 9": 4700,
    "Pixel 9 Pro": 4700,
    "Pixel 9 Pro XL": 5060
  }
};

const statusLabels = {
  pending: "Not tested",
  running: "Running",
  passed: "Passed",
  failed: "Failed",
  unavailable: "Unavailable"
};

let activeStreams = [];
let batteryManager = null;
let toastTimer = null;
let runningAll = false;

const $ = (id) => document.getElementById(id);

// Create a place for each test's extra output.
Object.keys(testNames).forEach((test) => {
  const card = document.querySelector(`[data-test="${test}"]`);
  const output = document.createElement("div");

  output.className = "test-output";
  output.id = `output-${test}`;

  const paragraph = card.querySelector("p");
  paragraph.insertAdjacentElement("afterend", output);
});

// Show a small notification.
function showToast(message) {
  const toast = $("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// Update one test's status.
function updateStatus(test, status) {
  statuses[test] = status;

  const badge = $(`status-${test}`);

  badge.textContent = statusLabels[status];
  badge.className = `status-pill ${status}`;

  updateDashboard();
}

// Update dashboard numbers and report.
function updateDashboard() {
  const values = Object.values(statuses);

  const completed = values.filter(
    status => ["passed", "failed", "unavailable"].includes(status)
  ).length;

  const passed = values.filter(status => status === "passed").length;
  const failed = values.filter(status => status === "failed").length;
  const remaining = TOTAL_TESTS - completed;
  const percent = Math.round((completed / TOTAL_TESTS) * 100);

  $("completedCount").innerHTML = `${completed} <small>/ ${TOTAL_TESTS}</small>`;
  $("passedCount").textContent = passed;
  $("attentionCount").textContent = failed;
  $("remainingCount").textContent = remaining;

  $("progressText").textContent =
    `${completed} of ${TOTAL_TESTS} tests completed`;

  $("progressPercent").textContent = `${percent}%`;
  $("progressFill").style.width = `${percent}%`;

  updateReport(completed, passed, failed);
}

// Build the diagnostic summary.
function updateReport(completed, passed, failed) {
  const reportEmpty = $("reportEmpty");
  const reportResults = $("reportResults");

  if (completed === 0) {
    reportEmpty.hidden = false;
    reportResults.hidden = true;
    return;
  }

  reportEmpty.hidden = true;
  reportResults.hidden = false;

  const score = Math.round((passed / TOTAL_TESTS) * 100);

  $("scoreValue").textContent = `${score}%`;
  $("scoreRing").style.background =
    `conic-gradient(var(--purple) ${score * 3.6}deg, #362b45 0deg)`;

  if (completed === TOTAL_TESTS) {
    $("reportTitle").textContent = "Diagnostics completed";
    $("reportSubtitle").textContent =
      `${passed} passed · ${failed} failed · ${
        TOTAL_TESTS - passed - failed
      } unavailable`;
  } else {
    $("reportTitle").textContent = "Testing in progress";
    $("reportSubtitle").textContent =
      `${completed} of ${TOTAL_TESTS} checks completed`;
  }

  $("reportList").innerHTML = Object.entries(statuses)
    .filter(([test, status]) => status !== "pending" && status !== "running")
    .map(([test, status]) => {
      let className = "pending-text";

      if (status === "passed") className = "passed-text";
      if (status === "failed") className = "failed-text";
      if (status === "unavailable") className = "unavailable-text";

      return `
        <div class="report-row">
          <span>${testNames[test]}</span>
          <span class="${className}">${statusLabels[status]}</span>
        </div>
      `;
    }).join("");
}

// Add a message to a test card.
function setOutput(test, content) {
  $(`output-${test}`).innerHTML = content;
}

// Clean up camera and microphone streams.
function stopAllStreams() {
  activeStreams.forEach(stream => {
    stream.getTracks().forEach(track => track.stop());
  });

  activeStreams = [];
}

// --------------------------------------------------
// SPEAKER TEST
// --------------------------------------------------

async function testSpeaker() {
  updateStatus("speaker", "running");
  setOutput("speaker", "Playing a short test tone...");

  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("Audio playback is not supported.");
    }

    const audioContext = new AudioContextClass();

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 440;

    gain.gain.value = 0.12;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.8);

    setTimeout(async () => {
      await audioContext.close();

      const heard = window.confirm(
        "Did you hear the test tone clearly?"
      );

      if (heard) {
        updateStatus("speaker", "passed");
        setOutput("speaker", "You confirmed that the test tone was audible.");
      } else {
        updateStatus("speaker", "failed");
        setOutput("speaker", "You reported that you could not hear the tone.");
      }
    }, 1000);

  } catch (error) {
    updateStatus("speaker", "unavailable");
    setOutput("speaker", "Audio playback could not be started. Check browser permissions.");
  }
}

// --------------------------------------------------
// TOUCHSCREEN TEST
// --------------------------------------------------


function testTouchscreen() {
  updateStatus("touch", "running");

  const touched = new Set();
  const activeTouchPointers = new Set();
  let maximumSimultaneousTouches = 0;

  setOutput("touch", `
    <strong>Part 1: Tap all 9 tiles</strong>
    <div class="touch-test-area" id="touchGrid">
      ${Array.from({ length: 9 }, (_, index) => `
        <button class="touch-tile" type="button" data-tile="${index}">
          ${index + 1}
        </button>
      `).join("")}
    </div>
    <div id="touchProgress">0 of 9 tiles selected</div>

    <div class="multitouch-test">
      <strong>Part 2: Multi-touch test</strong>
      <p>Place two or more fingers on the area at the same time, then lift them.</p>
      <div class="multitouch-pad" id="multitouchPad">
        <span id="multitouchPrompt">Touch here with multiple fingers</span>
      </div>
      <div class="multitouch-stats">
        <span>Fingers touching now: <strong id="activeTouchCount">0</strong></span>
        <span>Maximum detected: <strong id="maxTouchCount">0</strong></span>
      </div>
    </div>

    <button class="test-action" type="button" id="finishTouchTest">
      Finish touchscreen test
    </button>
    <p class="touch-help">The multi-touch check requires a touchscreen and at least two simultaneous touch points.</p>
  `);

  document.querySelectorAll(".touch-tile").forEach(tile => {
    tile.addEventListener("click", () => {
      const number = tile.dataset.tile;
      if (touched.has(number)) return;

      touched.add(number);
      tile.classList.add("done");
      tile.textContent = "✓";

      $("touchProgress").textContent =
        `${touched.size} of 9 tiles selected`;
    });
  });

  const pad = $("multitouchPad");

  pad.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") return;

    event.preventDefault();
    activeTouchPointers.add(event.pointerId);

    maximumSimultaneousTouches = Math.max(
      maximumSimultaneousTouches,
      activeTouchPointers.size
    );

    $("activeTouchCount").textContent = activeTouchPointers.size;
    $("maxTouchCount").textContent = maximumSimultaneousTouches;

    if (maximumSimultaneousTouches >= 2) {
      $("multitouchPrompt").textContent = "Multiple touches detected!";
      pad.classList.add("multitouch-success");
    }
  });

  const releasePointer = event => {
    if (activeTouchPointers.delete(event.pointerId)) {
      $("activeTouchCount").textContent = activeTouchPointers.size;
    }
  };

  pad.addEventListener("pointerup", releasePointer);
  pad.addEventListener("pointercancel", releasePointer);
  pad.addEventListener("lostpointercapture", releasePointer);

  $("finishTouchTest").addEventListener("click", () => {
    const tilesComplete = touched.size === 9;
    const multitouchComplete = maximumSimultaneousTouches >= 2;

    if (!tilesComplete || !multitouchComplete) {
      const missing = [];
      if (!tilesComplete) missing.push("tap all 9 tiles");
      if (!multitouchComplete) missing.push("detect at least 2 fingers at once");

      showToast(`Please ${missing.join(" and ")} before finishing.`);
      return;
    }

    updateStatus("touch", "passed");
    setOutput(
      "touch",
      `Touchscreen test passed. All 9 tiles registered, and ${maximumSimultaneousTouches} simultaneous touch points were detected.`
    );
    showToast("Touchscreen and multi-touch test completed!");
  });
}


// --------------------------------------------------
// CAMERA TEST
// --------------------------------------------------

async function testCamera() {
  updateStatus("camera", "running");
  setOutput("camera", "Requesting camera permission...");

  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera access is not supported in this browser.");
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    activeStreams.push(stream);

    const videoId = "cameraPreview";

    setOutput("camera", `
      <strong>Camera preview is active.</strong>
      <video id="${videoId}" autoplay playsinline muted></video>
      <button class="test-action" id="stopCameraButton">Stop camera</button>
    `);

    const video = $(videoId);
    video.srcObject = stream;

    await video.play();

    updateStatus("camera", "passed");

    $("stopCameraButton").addEventListener("click", () => {
      stream.getTracks().forEach(track => track.stop());
      activeStreams = activeStreams.filter(item => item !== stream);
      setOutput("camera", "Camera preview stopped.");
    });

  } catch (error) {
    updateStatus("camera", "unavailable");
    setOutput("camera", "Camera access was unavailable or permission was denied.");
  }
}

// --------------------------------------------------
// MICROPHONE TEST
// --------------------------------------------------

async function testMicrophone() {
  updateStatus("microphone", "running");
  setOutput("microphone", "Requesting microphone permission...");

  let stream;

  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Microphone access is not supported.");
    }

    if (!window.MediaRecorder) {
      throw new Error("Audio recording is not supported.");
    }

    stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

    activeStreams.push(stream);

    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = event => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      activeStreams = activeStreams.filter(item => item !== stream);

      const audioBlob = new Blob(chunks, {
        type: recorder.mimeType || "audio/webm"
      });

      const audioURL = URL.createObjectURL(audioBlob);

      setOutput("microphone", `
        <strong>Recording finished. Play it back:</strong>
        <audio controls src="${audioURL}"></audio>
        <button class="test-action" id="micConfirm">I heard my recording</button>
        <button class="test-action" id="micRetry">Try again</button>
      `);

      $("micConfirm").addEventListener("click", () => {
        updateStatus("microphone", "passed");
        setOutput("microphone", "You confirmed that your recording played back.");
      });

      $("micRetry").addEventListener("click", testMicrophone);
    };

    setOutput("microphone", "Recording for 3 seconds...");
    recorder.start();

    setTimeout(() => {
      if (recorder.state === "recording") {
        recorder.stop();
      }
    }, 3000);

  } catch (error) {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      activeStreams = activeStreams.filter(item => item !== stream);
    }

    updateStatus("microphone", "unavailable");
    setOutput("microphone", "Microphone access or recording is unavailable.");
  }
}

// --------------------------------------------------
// BATTERY INFORMATION
// --------------------------------------------------

async function getBatteryInformation() {
  if (!navigator.getBattery) {
    throw new Error("Battery information is not supported.");
  }

  batteryManager = await navigator.getBattery();
  return batteryManager;
}

function showBatteryDetails(battery) {
  const level = Math.round(battery.level * 100);
  const charging = battery.charging ? "Charging" : "Not charging";

  setOutput("battery", `
    <strong>Battery level: ${level}%</strong><br>
    <span>${charging}</span>
  `);
}

async function testBattery() {
  updateStatus("battery", "running");
  setOutput("battery", "Checking browser battery information...");

  try {
    const battery = await getBatteryInformation();

    showBatteryDetails(battery);
    updateStatus("battery", "passed");

    if (!batteryManager._phoneCheckListeners) {
      battery.addEventListener("levelchange", () => {
        showBatteryDetails(battery);
      });

      battery.addEventListener("chargingchange", () => {
        showBatteryDetails(battery);
      });

      batteryManager._phoneCheckListeners = true;
    }

  } catch (error) {
    updateStatus("battery", "unavailable");
    setOutput("battery", "Your browser does not provide battery information.");
  }
}

// --------------------------------------------------
// INTERNET TEST
// --------------------------------------------------

async function testInternet() {
  updateStatus("internet", "running");
  setOutput("internet", "Checking internet connection...");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const start = performance.now();

    await fetch(
      "https://www.gstatic.com/generate_204?phonecheck=" + Date.now(),
      {
        method: "GET",
        mode: "no-cors",
        cache: "no-store",
        signal: controller.signal
      }
    );

    const duration = Math.round(performance.now() - start);

    updateStatus("internet", "passed");
    setOutput("internet", `Connection request completed in approximately ${duration} ms.`);

  } catch (error) {
    updateStatus("internet", "failed");
    setOutput("internet", "The connection test could not reach its test server.");
  } finally {
    clearTimeout(timeout);
  }
}

// --------------------------------------------------
// CHARGING STATUS TEST
// --------------------------------------------------

async function testCharging() {
  updateStatus("charging", "running");
  setOutput("charging", "Checking charging status...");

  try {
    const battery = await getBatteryInformation();

    if (battery.charging) {
      updateStatus("charging", "passed");
      setOutput("charging", "Your browser reports that the device is charging.");
    } else {
      updateStatus("charging", "failed");
      setOutput("charging", "Your browser reports that the device is not charging.");
    }

  } catch (error) {
    updateStatus("charging", "unavailable");
    setOutput("charging", "Charging status is not exposed by this browser.");
  }
}

// --------------------------------------------------
// RUN INDIVIDUAL TESTS
// --------------------------------------------------

const testFunctions = {
  speaker: testSpeaker,
  touch: testTouchscreen,
  camera: testCamera,
  microphone: testMicrophone,
  battery: testBattery,
  internet: testInternet,
  charging: testCharging
};

document.querySelectorAll("[data-run]").forEach(button => {
  button.addEventListener("click", () => {
    const test = button.dataset.run;

    if (statuses[test] === "running") {
      showToast("This test is already running.");
      return;
    }

    testFunctions[test]();
  });
});

// --------------------------------------------------
// RUN ALL TESTS
// --------------------------------------------------

$("runAllButton").addEventListener("click", async () => {
  if (runningAll) return;

  runningAll = true;
  $("runAllButton").disabled = true;
  $("runAllButton").textContent = "Running tests...";

  for (const test of Object.keys(testFunctions)) {
    if (test === "touch") {
      testTouchscreen();
      continue;
    }

    if (test === "speaker") {
      testSpeaker();
      await new Promise(resolve => setTimeout(resolve, 1200));
      continue;
    }

    if (test === "camera" || test === "microphone") {
      // These tests need individual permission and user interaction.
      // They are not automatically started in a full test run.
      updateStatus(test, "unavailable");
      setOutput(test, "Run this test individually to grant permission.");
      continue;
    }

    await testFunctions[test]();
  }

  runningAll = false;
  $("runAllButton").disabled = false;
  $("runAllButton").innerHTML = "<span>▶</span> Run all tests";

  showToast("Automatic diagnostic checks finished.");
});

// --------------------------------------------------
// RESET TESTS
// --------------------------------------------------

$("resetButton").addEventListener("click", () => {
  stopAllStreams();

  Object.keys(statuses).forEach(test => {
    updateStatus(test, "pending");
    setOutput(test, "");
  });

  updateDashboard();
  showToast("All diagnostic tests have been reset.");
});

// --------------------------------------------------
// PHONE MODEL DATABASE
// --------------------------------------------------

function populatePhoneModels() {
  const brand = $("brandSelect").value;
  const modelSelect = $("modelSelect");

  modelSelect.innerHTML = "";

  Object.keys(batteryModels[brand]).forEach(model => {
    const option = document.createElement("option");

    option.value = model;
    option.textContent = model;

    modelSelect.appendChild(option);
  });

  showSelectedCapacity();
}

function showSelectedCapacity() {
  const brand = $("brandSelect").value;
  const model = $("modelSelect").value;
  const capacity = batteryModels[brand][model];

  $("capacityValue").innerHTML = capacity
    ? `${capacity.toLocaleString()} <small>mAh</small>`
    : `— <small>mAh</small>`;
}

$("brandSelect").addEventListener("change", populatePhoneModels);
$("modelSelect").addEventListener("change", showSelectedCapacity);

// --------------------------------------------------
// DEVICE INFORMATION
// --------------------------------------------------

function getBrowserName() {
  const ua = navigator.userAgent;

  if (ua.includes("Edg/")) return "Microsoft Edge";
  if (ua.includes("OPR/")) return "Opera";
  if (ua.includes("Chrome/")) return "Google Chrome";
  if (ua.includes("Firefox/")) return "Mozilla Firefox";
  if (ua.includes("Safari/")) return "Safari";

  return "Unknown browser";
}

function getPlatformName() {
  const ua = navigator.userAgent;

  if (/iPhone|iPad|iPod/.test(ua)) return "iOS / iPadOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Mac/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";

  return navigator.platform || "Unknown";
}

function showDeviceInformation() {
  $("browserInfo").textContent = getBrowserName();
  $("platformInfo").textContent = getPlatformName();
  $("screenInfo").textContent =
    `${window.screen.width} × ${window.screen.height}`;
}

// --------------------------------------------------
// PRINT REPORT
// --------------------------------------------------

$("printButton").addEventListener("click", () => {
  window.print();
});

// --------------------------------------------------
// NAVIGATION HIGHLIGHT
// --------------------------------------------------

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

// --------------------------------------------------
// INITIALIZE WEBSITE
// --------------------------------------------------

populatePhoneModels();
showDeviceInformation();
updateDashboard();
