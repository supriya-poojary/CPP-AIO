/* =======================================
   AIONYX Course Player — C++ Mastery
   ======================================= */

const API_BASE = '/api/courses';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'student-login';
}

const urlParams = new URLSearchParams(window.location.search);
const courseId = urlParams.get('id');

let currentCourse = {};
let currentPage = 1;
let totalPages = 1;
let nextLocked = true; // Strict progress lock

// IDE State
let mainEditor = null;
let currentExerciseId = null;
let exerciseSolutions = {};
let exerciseOriginals = {};

// Store code snippets for "Load in IDE" buttons
let codeSnippets = {};

// ===========================
//  FETCH COURSE INFO
// ===========================
async function fetchCourse() {
    try {
        const res = await fetch(`${API_BASE}/${courseId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to load course');
        currentCourse = await res.json();
        totalPages = currentCourse.total_pages || 20;

        document.getElementById('courseTitle').textContent = currentCourse.title || 'C++ Mastery';
        initMainIde();
        fetchProgress();
    } catch (err) {
        console.error('fetchCourse error:', err);
        document.getElementById('courseTitle').textContent = 'C++ Mastery';
        initMainIde();
        loadPage(1);
    }
}

// ===========================
//  INITIALIZE CODEMIRROR IDE
// ===========================
function initMainIde() {
    const container = document.getElementById('ideEditorMain');
    if (!container) return;
    container.innerHTML = '';

    mainEditor = CodeMirror(container, {
        value: '// Welcome to AIONYX C++ IDE!\n// Select an exercise or load code from the lesson.\n\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello AIONYX!" << endl;\n    return 0;\n}',
        mode: 'text/x-c++src',
        theme: 'dracula',
        lineNumbers: true,
        tabSize: 4,
        indentUnit: 4,
        lineWrapping: true,
        matchBrackets: true,
        autoCloseBrackets: true,
        extraKeys: {
            "Ctrl-Enter": function () { runMainForge(); }
        }
    });
}

// ===========================
//  IDE TAB SWITCHING (Console/Input)
// ===========================
function switchIdeTab(tab) {
    document.querySelectorAll('.ide-footer-tab').forEach(function (t) {
        t.classList.remove('active');
    });
    var activeTab = document.querySelector('[data-tab="' + tab + '"]');
    if (activeTab) activeTab.classList.add('active');

    var output = document.getElementById('ideOutput');
    var input = document.getElementById('ideInput');

    if (tab === 'output') {
        if (output) output.style.display = 'block';
        if (input) input.style.display = 'none';
    } else {
        if (output) output.style.display = 'none';
        if (input) input.style.display = 'flex';
    }
}

// ===========================
//  RUN CODE (Piston API)
// ===========================
async function runMainForge() {
    var code = mainEditor.getValue();
    var stdin = document.getElementById('customStdin').value || '';
    var output = document.getElementById('ideOutput');
    var runBtn = document.getElementById('mainRunBtn');

    if (!code.trim()) {
        alert("Write some code first!");
        return;
    }

    // Switch to console tab
    switchIdeTab('output');
    output.innerHTML = '<div class="output-tag">Compiling...</div><div style="color: #3498db;"><i class="fas fa-spinner fa-spin"></i> Sending to compiler...</div>';
    runBtn.disabled = true;

    try {
        var response = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: 'cpp',
                version: '*',
                files: [{ content: code }],
                stdin: stdin
            })
        });

        var data = await response.json();

        // Compilation Error
        if (data.compile && data.compile.stderr) {
            output.innerHTML = '<div class="output-tag" style="color: #ff5f56;">&#x2716; Compilation Error</div>' +
                '<pre style="color: #ff5f56; font-family: Fira Code, monospace; font-size: 0.85rem; white-space: pre-wrap; margin: 0;">' +
                escapeHtml(data.compile.stderr) + '</pre>';
            return;
        }

        // Runtime result
        if (data.run) {
            if (data.run.stderr) {
                output.innerHTML = '<div class="output-tag" style="color: #f39c12;">&#x26A0; Runtime Error</div>' +
                    '<pre style="color: #f39c12; font-family: Fira Code, monospace; font-size: 0.85rem; white-space: pre-wrap; margin: 0;">' +
                    escapeHtml(data.run.stderr) + '</pre>';
            } else {
                output.innerHTML = '<div class="output-tag" style="color: #2ecc71;">&#x2714; Output Received</div>' +
                    '<pre style="color: #2ecc71; font-family: Fira Code, monospace; font-size: 0.85rem; white-space: pre-wrap; margin: 0;">' +
                    escapeHtml(data.run.stdout || '(No output)') + '</pre>' +
                    '<div style="margin-top: 10px; padding: 10px; background: rgba(46, 204, 113, 0.1); border-radius: 8px; border: 1px solid rgba(46, 204, 113, 0.2); color: #2ecc71; font-size: 0.8rem;">' +
                    '<i class="fas fa-unlock"></i> Code verified! You can now proceed to the next lesson.' +
                    '</div>';

                unlockNextPage();
            }
        } else {
            output.innerHTML = '<div class="output-tag" style="color: #ff5f56;">Error</div><div style="color: #ff5f56;">Unexpected response from compiler.</div>';
        }

    } catch (err) {
        output.innerHTML = '<div class="output-tag" style="color: #ff5f56;">Connection Error</div><div style="color: #ff5f56;">Could not connect to execution server. Check your internet.</div>';
    } finally {
        runBtn.disabled = false;
    }
}

function unlockNextPage() {
    nextLocked = false;
    var nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.style.opacity = '1';
        nextBtn.innerHTML = 'NEXT <i class="fas fa-chevron-right"></i>';
        nextBtn.classList.add('glow-pulse');
    }
}

// HTML escaper for output
function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// ===========================
//  THEORY TAB SWITCHING
// ===========================
function switchTab(tab) {
    document.querySelectorAll('.theory-tab').forEach(function (t) {
        t.classList.remove('active');
    });
    var activeTab = document.querySelector('[data-ltab="' + tab + '"]');
    if (activeTab) activeTab.classList.add('active');

    var views = ['statement', 'solution', 'aihelp'];
    views.forEach(function (v) {
        var el = document.getElementById(v + 'View');
        if (el) el.style.display = (v === tab) ? 'block' : 'none';
    });
}

// ===========================
//  PROCESS MARKDOWN CONTENT
//  — This is the core function that turns
//  the lesson content into rich HTML with
//  C++ code blocks and exercises
// ===========================
function processMarkdown(content) {
    exerciseOriginals = {};
    exerciseSolutions = {};
    codeSnippets = {};
    var firstExId = null;

    // Normalize line endings: \r\n → \n
    var text = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    // ---- STEP 1: Extract :::terminal blocks (exercises with solutions) ----
    // Format:
    //   :::terminal cpp
    //   <code>
    //   :::solution
    //   <solution code>
    //   :::
    //   :::
    text = text.replace(/:::terminal\s+(\w+)\n([\s\S]*?):::solution\n([\s\S]*?):::\n:::/g, function (match, lang, code, solution) {
        var id = 'ex_' + Math.random().toString(36).substr(2, 6);
        exerciseOriginals[id] = code.trim();
        exerciseSolutions[id] = solution.trim();

        if (!firstExId) firstExId = id;

        // Return a visual exercise card in the lesson
        return '\n<div class="exercise-card">' +
            '<div class="exercise-card-header">' +
            '<i class="fas fa-laptop-code"></i> <strong>PRACTICE EXERCISE</strong>' +
            '</div>' +
            '<div class="exercise-card-body">' +
            '<p>The starter code has been loaded in the IDE (right side). Complete the <code>TODO</code> comments and click <strong>RUN</strong> to test!</p>' +
            '<pre class="exercise-preview"><code class="language-cpp">' + escapeHtml(code.trim()) + '</code></pre>' +
            '</div>' +
            '</div>\n';
    });

    // Also handle :::terminal without :::solution
    text = text.replace(/:::terminal\s+(\w+)\n([\s\S]*?):::\n/g, function (match, lang, code) {
        var id = 'ex_' + Math.random().toString(36).substr(2, 6);
        exerciseOriginals[id] = code.trim();

        if (!firstExId) firstExId = id;

        return '\n<div class="exercise-card">' +
            '<div class="exercise-card-header">' +
            '<i class="fas fa-laptop-code"></i> <strong>PRACTICE EXERCISE</strong>' +
            '</div>' +
            '<div class="exercise-card-body">' +
            '<p>The code has been loaded in the IDE. Try running it!</p>' +
            '<pre class="exercise-preview"><code class="language-cpp">' + escapeHtml(code.trim()) + '</code></pre>' +
            '</div>' +
            '</div>\n';
    });

    // ---- STEP 2: Extract ```cpp code blocks and add LOAD IN IDE buttons ----
    var snippetCounter = 0;
    text = text.replace(/```(?:cpp|c\+\+)\n([\s\S]*?)```/g, function (match, code) {
        var snippetId = 'snippet_' + snippetCounter++;
        codeSnippets[snippetId] = code.trim();

        return '\n<div class="code-block-wrapper">' +
            '<pre class="code-display"><code class="language-cpp">' + escapeHtml(code.trim()) + '</code></pre>' +
            '<button class="load-ide-btn" onclick="loadSnippetToIde(\'' + snippetId + '\')">' +
            '<i class="fas fa-arrow-right"></i> LOAD IN IDE</button>' +
            '</div>\n';
    });

    // ---- STEP 3: Auto-load first exercise into IDE ----
    if (firstExId) {
        setTimeout(function () {
            loadExerciseToIde(firstExId);
        }, 200);
    }

    // ---- STEP 4: Parse remaining markdown ----
    return marked.parse(text);
}

// ===========================
//  LOAD EXERCISE INTO IDE
// ===========================
function loadExerciseToIde(id) {
    currentExerciseId = id;
    var code = exerciseOriginals[id];
    if (!code || !mainEditor) return;

    mainEditor.setValue(code);
    switchIdeTab('output');

    var output = document.getElementById('ideOutput');
    if (output) {
        output.innerHTML = '<div class="output-tag" style="color: #2ecc71;">Exercise Loaded</div>' +
            '<div style="color: #8b949e;">Complete the TODOs in the code, then click <strong style="color:#2ecc71;">RUN</strong> to test.</div>';
    }

    // Populate Solution Tab
    var solutionContent = document.getElementById('solutionContent');
    if (solutionContent) {
        if (exerciseSolutions[id]) {
            solutionContent.innerHTML =
                '<h3 style="color: var(--primary); margin-bottom: 1rem;"><i class="fas fa-check-circle"></i> Expert Solution (C++)</h3>' +
                '<pre class="code-display"><code class="language-cpp">' + escapeHtml(exerciseSolutions[id]) + '</code></pre>' +
                '<p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 12px;">' +
                '<i class="fas fa-lightbulb" style="color: var(--primary);"></i> ' +
                'Study this solution to understand the correct approach. Try writing it yourself first!</p>';

            // Highlight the solution
            var codeEl = solutionContent.querySelector('code');
            if (window.hljs) hljs.highlightElement(codeEl);
        } else {
            solutionContent.innerHTML = '<p style="color: var(--text-muted); padding: 2rem; text-align: center;">' +
                '<i class="fas fa-info-circle"></i> No solution available for this exercise.</p>';
        }
    }
}

// ===========================
//  LOAD CODE SNIPPET INTO IDE
// ===========================
function loadSnippetToIde(snippetId) {
    var code = codeSnippets[snippetId];
    if (!code || !mainEditor) return;

    mainEditor.setValue(code);
    switchIdeTab('output');

    var output = document.getElementById('ideOutput');
    if (output) {
        output.innerHTML = '<div class="output-tag" style="color: #3498db;">Code Loaded</div>' +
            '<div style="color: #8b949e;">Code snippet loaded into editor. Click <strong style="color:#2ecc71;">RUN</strong> to execute.</div>';
    }
}

// ===========================
//  RESET EDITOR
// ===========================
function resetActiveEditor() {
    if (currentExerciseId && exerciseOriginals[currentExerciseId]) {
        mainEditor.setValue(exerciseOriginals[currentExerciseId]);
    } else {
        mainEditor.setValue('// Write your C++ code here\n\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello!" << endl;\n    return 0;\n}');
    }
}

// ===========================
//  AI CHAT
// ===========================
function sendAiMessage() {
    var inputEl = document.getElementById('aiChatInput');
    var container = document.getElementById('aiChatMessages');
    var sendBtn = document.getElementById('aiChatSendBtn');

    var msg = inputEl.value.trim();
    if (!msg) return;

    // Add user message
    var userDiv = document.createElement('div');
    userDiv.className = 'user-msg';
    userDiv.innerHTML = '<div class="msg-avatar"><i class="fas fa-user"></i></div>' +
        '<div class="msg-body">' +
        '<div class="msg-text">' + escapeHtml(msg) + '</div>' +
        '<div class="msg-time">' + new Date().toLocaleTimeString() + '</div>' +
        '</div>';
    container.appendChild(userDiv);
    inputEl.value = '';
    sendBtn.disabled = true;
    container.scrollTop = container.scrollHeight;

    // Generate AI reply after short delay
    setTimeout(function () {
        var reply = generateAiResponse(msg);
        var aiDiv = document.createElement('div');
        aiDiv.className = 'ai-msg';
        aiDiv.innerHTML = '<div class="msg-avatar"><i class="fas fa-robot"></i></div>' +
            '<div class="msg-body">' +
            '<div class="msg-text">' + reply + '</div>' +
            '<div class="msg-time">' + new Date().toLocaleTimeString() + '</div>' +
            '</div>';
        container.appendChild(aiDiv);
        container.scrollTop = container.scrollHeight;
        sendBtn.disabled = false;
    }, 800);
}

function generateAiResponse(question) {
    var q = question.toLowerCase();

    if (q.includes('error') || q.includes('bug') || q.includes('wrong') || q.includes('not working')) {
        return '🔍 <strong>Debugging Tips for C++:</strong>' +
            '<ul style="margin-top:6px;padding-left:1.2rem;font-size:0.9rem;">' +
            '<li>Check <code>#include &lt;iostream&gt;</code> is at the top</li>' +
            '<li>Every statement must end with <code>;</code></li>' +
            '<li>Make sure all <code>{</code> have matching <code>}</code></li>' +
            '<li>Variable names are case-sensitive</li>' +
            '<li>Use <code>std::cout</code> or add <code>using namespace std;</code></li>' +
            '</ul>';
    }

    if (q.includes('loop') || q.includes('for') || q.includes('while')) {
        return '🔄 <strong>C++ Loops:</strong><br><br>' +
            '<strong>For Loop:</strong><br><code>for (int i = 0; i &lt; 10; i++) { ... }</code><br><br>' +
            '<strong>While Loop:</strong><br><code>while (condition) { ... }</code><br><br>' +
            '<strong>Key:</strong> Always update the loop variable to avoid infinite loops!';
    }

    if (q.includes('function') || q.includes('return')) {
        return '⚡ <strong>C++ Functions:</strong><br><br>' +
            '<code>int add(int a, int b) {<br>&nbsp;&nbsp;return a + b;<br>}</code><br><br>' +
            'Use <code>void</code> if the function returns nothing. Use <code>int</code>, <code>double</code>, etc. for the return type.';
    }

    if (q.includes('class') || q.includes('object') || q.includes('oop')) {
        return '🏗️ <strong>C++ Classes:</strong><br><br>' +
            '<code>class Car {<br>public:<br>&nbsp;&nbsp;string brand;<br>&nbsp;&nbsp;void drive() { cout &lt;&lt; "Driving!"; }<br>};</code><br><br>' +
            'Create objects with: <code>Car myCar;</code>';
    }

    if (q.includes('pointer') || q.includes('reference') || q.includes('memory')) {
        return '📍 <strong>Pointers &amp; References:</strong><br><br>' +
            '<strong>Reference:</strong> <code>int &amp;ref = x;</code> (alias for x)<br>' +
            '<strong>Pointer:</strong> <code>int *ptr = &amp;x;</code> (stores address of x)<br>' +
            '<strong>Dereference:</strong> <code>*ptr</code> gives the value at the address';
    }

    if (q.includes('array') || q.includes('vector')) {
        return '📊 <strong>C++ Arrays:</strong><br><br>' +
            '<code>int nums[5] = {1, 2, 3, 4, 5};</code><br>' +
            'Access: <code>nums[0]</code> = first element<br>' +
            'Loop through: <code>for (int i = 0; i &lt; 5; i++) { cout &lt;&lt; nums[i]; }</code>';
    }

    if (q.includes('string') || q.includes('text')) {
        return '📝 <strong>C++ Strings:</strong><br><br>' +
            '<code>#include &lt;string&gt;<br>string name = "AIONYX";</code><br><br>' +
            '<code>.length()</code> — get length<br>' +
            '<code>name[0]</code> — first character<br>' +
            '<code>name + " Academy"</code> — join strings';
    }

    if (q.includes('syntax') || q.includes('how to') || q.includes('cout') || q.includes('print')) {
        return '📚 <strong>C++ Basics:</strong><br><br>' +
            '<strong>Print:</strong> <code>cout &lt;&lt; "text" &lt;&lt; endl;</code><br>' +
            '<strong>Variable:</strong> <code>int age = 20;</code><br>' +
            '<strong>Input:</strong> <code>cin &gt;&gt; variable;</code><br>' +
            '<strong>If:</strong> <code>if (x &gt; 10) { ... }</code>';
    }

    if (q.includes('solution') || q.includes('answer') || q.includes('hint') || q.includes('help')) {
        return '💡 <strong>Try these steps:</strong>' +
            '<ol style="margin-top:6px;padding-left:1.2rem;font-size:0.9rem;">' +
            '<li>Read the exercise TODO comments carefully</li>' +
            '<li>Think about what variables you need</li>' +
            '<li>Write one line at a time and test with RUN</li>' +
            '<li>Check the <strong>Solution</strong> tab if stuck</li>' +
            '</ol>';
    }

    return '👋 I can help with C++ topics! Try asking:<br>' +
        '<ul style="margin-top:6px;padding-left:1.2rem;font-size:0.9rem;">' +
        '<li>"How do I use a for loop?"</li>' +
        '<li>"What is a pointer?"</li>' +
        '<li>"How to create a class?"</li>' +
        '<li>"Why am I getting an error?"</li>' +
        '<li>"Give me a hint for this exercise"</li>' +
        '</ul>';
}

// ===========================
//  LOAD PAGE
// ===========================
async function loadPage(page) {
    currentPage = page;
    nextLocked = true; // Lock the next page until code is run on THIS page

    var loader = document.getElementById('loader');
    var topPageTitle = document.getElementById('topPageTitle');
    var markdownBody = document.getElementById('markdownBody');
    var statementView = document.getElementById('statementView');

    // Show loader, hide content
    if (statementView) statementView.style.display = 'none';
    if (loader) loader.style.display = 'block';

    // Switch to Statement tab
    switchTab('statement');
    currentExerciseId = null;

    try {
        if (currentPage > totalPages) {
            // Final page — Assessment
            if (topPageTitle) topPageTitle.textContent = 'Final Assessment';
            markdownBody.innerHTML =
                '<div style="text-align:center; padding:3rem 1rem;">' +
                '<h2 style="color:var(--primary); margin-bottom:1rem;">🎯 Course Complete!</h2>' +
                '<p style="color:var(--text-muted); margin-bottom:2rem;">You have completed all 20 lessons.<br>Take the final assessment to earn your certificate.</p>' +
                '<button onclick="window.location.href=\'quiz.html?id=' + courseId + '\'" ' +
                'style="background:linear-gradient(135deg,var(--primary),var(--secondary)); color:white; border:none; padding:14px 36px; border-radius:10px; font-weight:700; font-size:1rem; cursor:pointer;">' +
                'START ASSESSMENT</button></div>';
        } else {
            var res = await fetch(API_BASE + '/' + courseId + '/pages/' + currentPage, {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            var pageData = await res.json();

            if (topPageTitle) topPageTitle.textContent = pageData.title || ('Lesson ' + currentPage);
            markdownBody.innerHTML = processMarkdown(pageData.content || '');

            // Apply syntax highlighting
            if (window.hljs) {
                markdownBody.querySelectorAll('pre code').forEach((block) => {
                    hljs.highlightElement(block);
                });
                // Also highlight exercise previews
                markdownBody.querySelectorAll('.exercise-preview code').forEach((block) => {
                    hljs.highlightElement(block);
                });
            }
        }
    } catch (err) {
        console.error('loadPage error:', err);
        markdownBody.innerHTML = '<p style="color:#ff5f56; padding:2rem;">Failed to load lesson content. Please check your connection and refresh.</p>';
    } finally {
        if (loader) loader.style.display = 'none';
        if (statementView) statementView.style.display = 'block';

        // Scroll theory pane to top
        var scroller = document.querySelector('.theory-scroller');
        if (scroller) scroller.scrollTo(0, 0);
    }

    // Update progress UI
    updateProgressUI();

    // Save progress to database
    saveProgress();
}

// ===========================
//  PROGRESS UI UPDATE
// ===========================
function updateProgressUI() {
    var progress = Math.round(((currentPage - 1) / totalPages) * 100);
    if (progress > 100) progress = 100;

    var progressText = document.getElementById('progressTextTop');
    var progressBar = document.getElementById('progressBarTop');

    if (progressText) progressText.textContent = progress + '%';
    if (progressBar) progressBar.style.width = progress + '%';

    // Disable prev button on first page
    var prevBtn = document.getElementById('prevBtn');
    if (prevBtn) prevBtn.disabled = (currentPage <= 1);

    // Initial state of next button on new page load
    var nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        if (currentPage > totalPages) {
            nextBtn.style.display = 'none';
        } else {
            nextBtn.disabled = true;
            nextBtn.style.opacity = '0.5';
            nextBtn.innerHTML = '<i class="fas fa-lock" style="margin-right:5px;"></i> NEXT';
            nextBtn.classList.remove('glow-pulse');
        }
    }
}

// ===========================
//  SAVE PROGRESS TO DATABASE
// ===========================
function saveProgress() {
    if (!token || !courseId) return;

    var percentage = Math.round((currentPage / totalPages) * 100);
    if (percentage > 100) percentage = 100;

    fetch(API_BASE + '/' + courseId + '/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
            pageNumber: currentPage,
            completionPercentage: percentage
        })
    }).then(function (res) {
        if (!res.ok) console.warn('Progress save returned:', res.status);
    }).catch(function (err) {
        console.error('Progress save failed:', err);
    });
}

// ===========================
//  PAGE NAVIGATION
// ===========================
function changePage(delta) {
    var next = currentPage + delta;
    if (next >= 1 && next <= totalPages + 1) {
        loadPage(next);
    }
}

// ===========================
//  FETCH SAVED PROGRESS
// ===========================
async function fetchProgress() {
    try {
        var res = await fetch(API_BASE + '/' + courseId + '/progress', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res.ok) {
            var data = await res.json();
            var dbPage = data.current_page || 1;

            const urlPage = urlParams.get('page');
            if (urlPage) {
                let requestedPage = parseInt(urlPage);
                if (requestedPage > dbPage) {
                    console.warn('Skipping ahead blocked.');
                    loadPage(dbPage);
                } else {
                    loadPage(requestedPage);
                    // If revisiting an old page, allow moving forward
                    if (requestedPage < dbPage) {
                        unlockNextPage();
                    }
                }
            } else {
                loadPage(dbPage);
            }
        } else {
            loadPage(1);
        }
    } catch (e) {
        console.error('fetchProgress error:', e);
        loadPage(1);
    }
}

// ===========================
//  AUTO-SAVE EVERY 60 SECONDS
// ===========================
setInterval(function () {
    saveProgress();
}, 60000);

// ===========================
//  START
// ===========================
if (courseId) {
    fetchCourse();
} else {
    document.getElementById('markdownBody').innerHTML = '<p style="color:#ff5f56; padding:2rem;">No course ID provided. Go back to dashboard.</p>';
}
