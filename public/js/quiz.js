const API_BASE = '/api/courses';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'student-login';
}

const urlParams = new URLSearchParams(window.location.search);
const courseId = urlParams.get('id');

if (!courseId) {
    alert('Invalid Assessment Context: Missing Course ID');
    window.location.href = 'student-dashboard';
}

let questions = [];
let userAnswers = {};

async function initializeAssessment() {
    try {
        // Fetch Course Title
        const courseRes = await fetch(`${API_BASE}/${courseId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (courseRes.ok) {
            const courseData = await courseRes.json();
            document.getElementById('courseLabel').textContent = courseData.title;
        }

        // Fetch Quiz Questions
        const quizRes = await fetch(`${API_BASE}/${courseId}/quiz`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!quizRes.ok) throw new Error('Failed to load assessment data');

        questions = await quizRes.json();
        document.getElementById('totalQuestions').textContent = questions.length;

        renderQuestions();

        document.getElementById('quizLoader').style.display = 'none';
        document.getElementById('questionsWrapper').style.display = 'block';
        document.getElementById('quizControls').style.display = 'block';

    } catch (err) {
        console.error(err);
        alert('Logical Synchronization Error. Please ensure the course model is deployed.');
    }
}

function renderQuestions() {
    const wrapper = document.getElementById('questionsWrapper');
    wrapper.innerHTML = '';

    questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = 'quiz-card';
        card.id = `card-${q.id}`;

        let options = q.options;
        if (typeof options === 'string') options = JSON.parse(options);

        // Escape content
        const escapedOptions = options.map(opt => opt.replace(/</g, "&lt;").replace(/>/g, "&gt;"));

        card.innerHTML = `
            <div class="question-header">
                <i class="fas fa-microchip"></i> <span>STATION ${idx + 1} / ${questions.length}</span>
            </div>
            <div class="question-text">${q.question_text}</div>
            <div class="options-grid">
                ${escapedOptions.map((opt, i) => `
                    <div class="option-item" onclick="selectOption(${q.id}, '${options[i]}', this)">
                        ${opt}
                    </div>
                `).join('')}
            </div>
        `;
        wrapper.appendChild(card);
    });
}

function selectOption(qId, answer, element) {
    userAnswers[qId] = answer;

    // UI Feedback
    const parent = element.parentElement;
    Array.from(parent.children).forEach(child => child.classList.remove('selected'));
    element.classList.add('selected');

    updateProgress();
}

function updateProgress() {
    const answered = Object.keys(userAnswers).length;
    document.getElementById('answeredCount').textContent = answered;

    const progress = (answered / questions.length) * 100;
    document.getElementById('pbFill').style.width = `${progress}%`;
}

async function submitAssessment() {
    if (Object.keys(userAnswers).length < questions.length) {
        alert('Incomplete Model: All verification nodes must be active.');
        return;
    }

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing Neural Load...';

    try {
        const res = await fetch(`${API_BASE}/${courseId}/quiz/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ answers: userAnswers })
        });

        if (!res.ok) throw new Error('Submission signal lost');

        const result = await res.json();
        showFinalResults(result);

    } catch (err) {
        console.error(err);
        alert('Fatal Synchronization Error.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Verification <i class="fas fa-shield-check"></i>';
    }
}

function showFinalResults(result) {
    document.getElementById('questionsWrapper').style.display = 'none';
    document.getElementById('quizControls').style.display = 'none';
    document.getElementById('pbFill').style.width = '100%';

    const resultWrapper = document.getElementById('resultWrapper');
    resultWrapper.style.display = 'block';

    document.getElementById('finalScore').textContent = `${Math.round(result.percentage)}%`;
    document.getElementById('resultMsg').textContent = result.message;

    if (result.passed) {
        document.getElementById('resultTitle').innerHTML = 'Logical Mastery <span class="text-success">Confirmed</span>';
        confettiEffect();
    } else {
        document.getElementById('resultTitle').innerHTML = 'Validation <span class="text-error">Required</span>';
    }

    // Render detailed feedback
    const analysisDiv = document.getElementById('detailedAnalysis');
    analysisDiv.innerHTML = '<h3 style="margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">Logical Analysis Trace</h3>';

    result.results.forEach((res, idx) => {
        const item = document.createElement('div');
        item.style.marginBottom = '2.5rem';
        item.style.padding = '2rem';
        item.style.background = 'var(--surface)';
        item.style.border = `1px solid ${res.isCorrect ? 'var(--success)' : 'var(--error)'}`;
        item.style.borderRadius = '16px';

        item.innerHTML = `
            <div style="font-weight: 800; margin-bottom: 1rem; color: ${res.isCorrect ? 'var(--success)' : 'var(--error)'}">
                <i class="fas ${res.isCorrect ? 'fa-check-circle' : 'fa-times-circle'}"></i> 
                NODE ${idx + 1}: ${res.isCorrect ? 'ALIGNED' : 'MISALIGNED'}
            </div>
            <div style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem;">${res.questionText}</div>
            <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                <div style="flex: 1; padding: 1rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                    <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">YOUR SIGNAL</span>
                    ${res.userAnswer || 'NO SIGNAL'}
                </div>
                <div style="flex: 1; padding: 1rem; background: rgba(46,204,113,0.1); border-radius: 8px;">
                    <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">MASTER SIGNAL</span>
                    ${res.correctAnswer}
                </div>
            </div>
            <div class="explanation-card">
                <i class="fas fa-brain" style="color: var(--primary);"></i> <strong>REASONING:</strong> ${res.explanation}
            </div>
        `;
        analysisDiv.appendChild(item);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function confettiEffect() {
    // Basic CSS-only or simple JS confetti if needed
    console.log('Mastery Achieved!');
}

function exitAssessment() {
    window.location.href = `course-player?id=${courseId}`;
}

// Initial Run
initializeAssessment();
