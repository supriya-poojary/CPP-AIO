const API_BASE = '/api/courses';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'student-login';
}

const urlParams = new URLSearchParams(window.location.search);
const courseId = urlParams.get('id') || '1'; // Default to 1 if no ID

let currentCourse = {};
let studentProgress = { current_page: 1, completion_percentage: 0 };

async function init() {
    await fetchProgress();
    await fetchCourseDetails();
    setupLogout();
}

async function fetchCourseDetails() {
    try {
        const res = await fetch(`${API_BASE}/${courseId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch course');
        currentCourse = await res.json();

        renderHero();
        renderTrack();
    } catch (err) {
        console.error(err);
        document.getElementById('courseTitle').textContent = 'Error Loading Course';
    }
}

async function fetchProgress() {
    try {
        const res = await fetch(`${API_BASE}/${courseId}/progress`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            studentProgress = await res.json();
        }
    } catch (err) {
        console.warn('Progress fetch failed, using defaults');
    }
}

function renderHero() {
    document.getElementById('courseTitle').textContent = currentCourse.title || 'C++ Mastery';
    document.getElementById('totalLessons').textContent = currentCourse.outline ? currentCourse.outline.length : '20';

    const pct = studentProgress.completion_percentage || 0;
    document.getElementById('completionPct').textContent = `${pct}%`;

    const resumeBtn = document.getElementById('resumeBtn');
    const quizBtn = document.getElementById('quizBtn');
    const startPage = studentProgress.current_page || 1;
    const countTotal = currentCourse.outline ? currentCourse.outline.length : 20;
    const isCompleted = pct >= 100 || startPage > countTotal;

    resumeBtn.href = `course-player?id=${courseId}&page=${startPage}`;
    resumeBtn.innerHTML = pct > 0 ? `<i class="fas fa-play"></i> RESUME LEARNING` : `<i class="fas fa-rocket"></i> START TRACK`;

    if (quizBtn) {
        if (isCompleted) {
            quizBtn.href = `/quiz?id=${courseId}`;
            quizBtn.style.opacity = '1';
            quizBtn.style.pointerEvents = 'auto';
            quizBtn.innerHTML = `<i class="fas fa-tasks"></i> TAKE ASSESSMENT`;
            quizBtn.onclick = null;
        } else {
            quizBtn.href = 'javascript:void(0)';
            quizBtn.style.opacity = '0.5';
            quizBtn.style.cursor = 'not-allowed';
            quizBtn.innerHTML = `<i class="fas fa-lock"></i> ASSESSMENT LOCKED`;
            quizBtn.title = "Complete all lessons to unlock assessment";
            quizBtn.onclick = (e) => {
                e.preventDefault();
                alert("Please complete all 20 lessons before taking the assessment!");
            };
        }
    }
}

function renderTrack() {
    const container = document.getElementById('lessonContainer');
    if (!currentCourse.outline) return;

    container.innerHTML = '';
    const progressPage = studentProgress.current_page || 1;

    currentCourse.outline.forEach((lesson, index) => {
        const lessonNum = lesson.page_number;
        let status = 'locked';
        let statusClass = 'status-locked';
        let statusIcon = '<i class="fas fa-lock"></i>';
        let isLocked = true;

        if (lessonNum < progressPage) {
            status = 'Completed';
            statusClass = 'status-completed';
            statusIcon = '<i class="fas fa-check-circle"></i>';
            isLocked = false;
        } else if (lessonNum === progressPage) {
            status = 'Current';
            statusClass = 'status-current';
            statusIcon = '<i class="fas fa-arrow-right"></i>';
            isLocked = false;
        }

        const div = document.createElement('div');
        div.className = `lesson-item ${status.toLowerCase()}`;
        if (isLocked) {
            div.style.opacity = '0.7';
            div.style.cursor = 'not-allowed';
            div.title = "Complete previous lessons to unlock";
        }

        div.innerHTML = `
            <div class="lesson-index">${lessonNum}</div>
            <div class="lesson-info">
                <div class="lesson-title">${lesson.title}</div>
                <div class="lesson-meta">Lesson ${lessonNum} • 15-20 mins</div>
            </div>
            <div class="lesson-actions">
                <span class="status-badge ${statusClass}">${status}</span>
            </div>
            <div class="lesson-icon">${statusIcon}</div>
        `;

        div.onclick = () => {
            if (isLocked) {
                alert(`Lesson ${lessonNum} is locked. Please complete Lesson ${progressPage} first!`);
                return;
            }
            window.location.href = `course-player?id=${courseId}&page=${lessonNum}`;
        };

        container.appendChild(div);
    });
}

function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.clear();
            window.location.href = 'student-login';
        };
    }
}

init();
