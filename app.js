// SETTINGS
let settings = JSON.parse(localStorage.getItem("settings")) || {
    trainingMode: "custom",
    sessionLength: 5
};

// COMMANDS
let commands = JSON.parse(localStorage.getItem("commands")) || [
    { text: "Sit", description: "", delay: 5, beginner: true },
    { text: "Down", description: "", delay: 8, beginner: true },
    { text: "Stay", description: "", delay: 10, beginner: true },
    { text: "Come", description: "", delay: 5, beginner: true },
    { text: "Heel", description: "", delay: 6, beginner: false }
];

let timer = null;
let sessionTimer = null;
let lastCommandIndex = -1;

// THEME
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
}

// STORAGE
function saveCommands() {
    localStorage.setItem("commands", JSON.stringify(commands));
}

// RENDER COMMAND LIST
function renderCommands() {
    const list = document.getElementById("commandList");
    list.innerHTML = "";

    commands.forEach((cmd, index) => {
        list.innerHTML += `
            <div class="command-item">
                <strong>${cmd.text}</strong><br>
                <em>${cmd.description || ""}</em><br>
                Delay: ${cmd.delay}s<br>
                <label>
                    <input type="checkbox" ${cmd.beginner ? "checked" : ""} 
                        onchange="toggleBeginner(${index}, this.checked)">
                    Beginner-friendly
                </label><br>
                <button onclick="deleteCommand(${index})">Delete</button>
            </div>
        `;
    });
}

function toggleBeginner(index, value) {
    commands[index].beginner = value;
    saveCommands();
}

// ADD COMMAND
function addCommand() {
    const text = document.getElementById("newCommand").value.trim();
    const description = document.getElementById("newDescription").value.trim();
    const beginner = document.getElementById("newBeginner").checked;
    const delay = Number(document.getElementById("newDelay").value);

    if (!text) return;

    commands.push({ text, description, delay, beginner });
    saveCommands();
    renderCommands();

    document.getElementById("newCommand").value = "";
    document.getElementById("newDescription").value = "";
    document.getElementById("newBeginner").checked = false;
    document.getElementById("newDelay").value = 5;
}

function deleteCommand(index) {
    commands.splice(index, 1);
    saveCommands();
    renderCommands();
}

// SPEECH
function speak(text) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    speechSynthesis.speak(utter);
}

// REWARD SOUND
function playRewardSound() {
    const sound = document.getElementById("rewardSound").value;
    if (!sound) return;
    new Audio(sound).play();
}

// TIMER BAR
function startTimerBar(duration) {
    const bar = document.getElementById("timerBar");
    bar.style.transition = "none";
    bar.style.width = "0%";
    void bar.offsetWidth;
    bar.style.transition = `width ${duration}ms linear`;
    bar.style.width = "100%";
}

// SESSION TIMER
function startSessionTimer(minutes) {
    const total = minutes * 60 * 1000;
    const bar = document.getElementById("sessionTimerBar");

    bar.style.transition = "none";
    bar.style.width = "100%";
    void bar.offsetWidth;
    bar.style.transition = `width ${total}ms linear`;
    bar.style.width = "0%";

    sessionTimer = setTimeout(() => {
        stopTraining();
        alert("Session complete!");
    }, total);
}

// TRAINING LOOP
function nextCommand() {
    let pool;

    switch (settings.trainingMode) {
        case "beginner":
            pool = commands.filter(c => c.beginner);
            break;
        case "intermediate":
            pool = commands;
            break;
        case "advanced":
            pool = commands;
            break;
        default:
            pool = commands;
    }

    if (pool.length === 0) {
        alert("No commands available for this mode.");
        stopTraining();
        return;
    }

    let index;
    do {
        index = Math.floor(Math.random() * pool.length);
    } while (index === lastCommandIndex && pool.length > 1);

    lastCommandIndex = index;

    const cmd = pool[index];

    document.getElementById("command").textContent = cmd.text;

    speak(cmd.text);
    playRewardSound();

    let delay = cmd.delay * 1000;

    if (settings.trainingMode === "advanced") {
        delay = Math.max(2000, delay * 0.7);
    }

    startTimerBar(delay);

    timer = setTimeout(nextCommand, delay);
}

function startTraining() {
    stopTraining();
    startSessionTimer(settings.sessionLength);
    nextCommand();
}

function stopTraining() {
    if (timer) clearTimeout(timer);
    if (sessionTimer) clearTimeout(sessionTimer);

    timer = null;
    sessionTimer = null;

    document.getElementById("timerBar").style.width = "0%";
    document.getElementById("sessionTimerBar").style.width = "100%";
}

// SETTINGS PANEL
function openSettings() {
    document.getElementById("trainingMode").value = settings.trainingMode;
    document.getElementById("sessionLength").value = settings.sessionLength;
    document.getElementById("settingsPanel").style.display = "block";
}

function closeSettings() {
    document.getElementById("settingsPanel").style.display = "none";
}

function saveSettings() {
    settings.trainingMode = document.getElementById("trainingMode").value;
    settings.sessionLength = Number(document.getElementById("sessionLength").value);
    localStorage.setItem("settings", JSON.stringify(settings));
    closeSettings();
}

renderCommands();
