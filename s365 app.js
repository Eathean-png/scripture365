// --- Mock Database / Reading Plan Configuration ---
// Generating structural targets for standard days (3 OT, 1 NT)
// Sundays receive an empty object block flagged as true for structural exclusion
const totalDays = 365;
const readingPlan = [];

const otBooks = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth"];
const ntBooks = ["Matthew", "Mark", "Luke", "John", "Acts", "Romans"];

let otChapterCounter = 1;
let otBookIndex = 0;
let ntChapterCounter = 1;
let ntBookIndex = 0;

for (let i = 1; i <= totalDays; i++) {
    // Flag every 7th day as a Sunday rest state
    if (i % 7 === 0) {
        readingPlan.push({
            dayNumber: i,
            isSunday: true
        });
    } else {
        // Build mock sequential reading structural sets
        readingPlan.push({
            dayNumber: i,
            isSunday: false,
            chapters: [
                `${otBooks[otBookIndex]} ${otChapterCounter}`,
                `${otBooks[otBookIndex]} ${otChapterCounter + 1}`,
                `${otBooks[otBookIndex]} ${otChapterCounter + 2}`,
                `${ntBooks[ntBookIndex]} ${ntChapterCounter}`
            ]
        });

        // Increment mock indices cleanly
        otChapterCounter += 3;
        if (otChapterCounter > 40) {
            otChapterCounter = 1;
            otBookIndex = (otBookIndex + 1) % otBooks.length;
        }
        ntChapterCounter += 1;
        if (ntChapterCounter > 25) {
            ntChapterCounter = 1;
            ntBookIndex = (ntBookIndex + 1) % ntBooks.length;
        }
    }
}

// --- State Management ---
let currentSelectedDay = 1;
// LocalStorage tracker initialization
let userProgress = JSON.parse(localStorage.getItem('scripture365_progress')) || {};

// --- DOM Component Fetching ---
const dayTitle = document.getElementById('day-title');
const readingContent = document.getElementById('reading-content');
const sundayContent = document.getElementById('sunday-content');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const calendarGrid = document.getElementById('calendar-grid');
const currentDisplayDate = document.getElementById('current-date-display');

const ot1 = document.getElementById('ot-1');
const ot2 = document.getElementById('ot-2');
const ot3 = document.getElementById('ot-3');
const nt1 = document.getElementById('nt-1');
const checkboxes = document.querySelectorAll('.chapter-check');

// Initialize Dashboard Application
function initApp() {
    renderDate();
    renderCalendarGrid();
    loadDay(currentSelectedDay);
    setupEventListeners();
}

function renderDate() {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDisplayDate.textContent = today.toLocaleDateString('en-US', options).toUpperCase();
}

// Generate the sidebar tracking interface layout dynamically
function renderCalendarGrid() {
    calendarGrid.innerHTML = '';
    readingPlan.forEach(day => {
        const btn = document.createElement('button');
        btn.classList.add('day-btn');
        btn.id = `btn-day-${day.dayNumber}`;
        
        if (day.isSunday) {
            btn.classList.add('sunday');
            btn.innerHTML = `<span>D${day.dayNumber}</span><span style="font-size:0.65rem; opacity: 0.5;">REST</span>`;
        } else {
            btn.innerHTML = `<span>D${day.dayNumber}</span>`;
            // Check state to append progress completion visual indicators
            if (isDayFullyCompleted(day.dayNumber)) {
                btn.classList.add('completed');
            }
        }

        if (day.dayNumber === currentSelectedDay) {
            btn.classList.add('active');
        }

        btn.addEventListener('click', () => loadDay(day.dayNumber));
        calendarGrid.appendChild(btn);
    });
}

function isDayFullyCompleted(dayNum) {
    const progress = userProgress[dayNum];
    if (!progress) return false;
    return progress.filter(Boolean).length === 4;
}

// Display target context inside Left Main card based on dynamic element click events
function loadDay(dayNum) {
    // Clean old active states out of right panel
    document.querySelector('.day-btn.active')?.classList.remove('active');
    
    currentSelectedDay = dayNum;
    const targetDayBtn = document.getElementById(`btn-day-${dayNum}`);
    if (targetDayBtn) targetDayBtn.classList.add('active');

    const dayData = readingPlan.find(d => d.dayNumber === dayNum);
    dayTitle.textContent = `Day ${dayNum}`;

    if (dayData.isSunday) {
        readingContent.classList.add('hidden');
        sundayContent.classList.remove('hidden');
        updateProgressVisuals(100); // Sundays are default complete/rest
    } else {
        sundayContent.classList.add('hidden');
        readingContent.classList.remove('hidden');

        // Set contextual reading assignments text
        ot1.textContent = dayData.chapters[0];
        ot2.textContent = dayData.chapters[1];
        ot3.textContent = dayData.chapters[2];
        nt1.textContent = dayData.chapters[3];

        // Hydrate previous user local storage selections
        const dayChecks = userProgress[dayNum] || [false, false, false, false];
        checkboxes.forEach((cb, idx) => {
            cb.checked = dayChecks[idx];
        });

        calculateAndDisplayProgress();
    }
}

function calculateAndDisplayProgress() {
    const dayData = readingPlan.find(d => d.dayNumber === currentSelectedDay);
    if (dayData.isSunday) return;

    const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
    const percentage = Math.round((checkedCount / 4) * 100);
    
    updateProgressVisuals(percentage);

    // Save tracking data array back to LocalStorage
    if (!userProgress[currentSelectedDay]) {
        userProgress[currentSelectedDay] = [false, false, false, false];
    }
    checkboxes.forEach((cb, idx) => {
        userProgress[currentSelectedDay][idx] = cb.checked;
    });

    localStorage.setItem('scripture365_progress', JSON.stringify(userProgress));

    // Live update UI element lists classes inside the navigation sidebar state instantly
    const targetBtn = document.getElementById(`btn-day-${currentSelectedDay}`);
    if (targetBtn) {
        if (checkedCount === 4) {
            targetBtn.classList.add('completed');
        } else {
            targetBtn.classList.remove('completed');
        }
    }
}

function updateProgressVisuals(percent) {
    progressFill.style.width = `${percent}%`;
    progressText.textContent = `${percent}% Done`;
}

function setupEventListeners() {
    checkboxes.forEach(cb => {
        cb.addEventListener('change', calculateAndDisplayProgress);
    });
}

// Boot the dashboard engine execution loop
window.addEventListener('DOMContentLoaded', initApp);