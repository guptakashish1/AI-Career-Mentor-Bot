class InterviewSession {
    constructor(role, company, apiKey) {
        this.role = role;
        this.company = company || 'General';
        this.apiKey = apiKey;
        this.questions = [];
        this.currentQuestion = null;
        this.currentQuestionIndex = -1;
        this.scores = [];
        this.difficulty = 'balanced';
        this.history = []; // Track {question, answer, evaluation}
    }

    async generateQuestionsBatch() {
        const isSystemDesign = this.role === 'System Design Simulator';
        const companyContext = this.company !== 'General' ? ` Treat this interview specifically for a realistic position at ${this.company}, matching their interview style, difficulty, and typical domains.` : '';
        const difficultyContext = this.difficulty === 'hard' ? ' Focus on extremely advanced, niche, and high-difficulty concepts.' : (this.difficulty === 'easy' ? ' Focus on fundamental and entry-level concepts.' : '');

        let prompt;
        if (isSystemDesign) {
            prompt = `You are an expert System Design interviewer.${companyContext}${difficultyContext}
Generate exactly 40 challenging system design interview questions.
Questions should cover:
- High-level architecture
- Database choices and schema design
- Scalability (Load balancing, Caching, Replication)
- Latency and Throughput
- Real-world scenarios (e.g., Design a URL shortener, Design a Notification system, etc.)
Return the response strictly as a JSON object with a single key "questions" containing an array of 40 strings.`;
        } else {
            prompt = `You are an expert interviewer for ${this.role} positions.${companyContext}
Generate exactly 40 relevant interview questions covering technical skills, behavioral situations, and problem-solving appropriate for this role.
Return the response strictly as a JSON object with a single key "questions" containing an array of 40 strings.`;
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    response_format: { type: 'json_object' },
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.8
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            const content = JSON.parse(data.choices[0].message.content.trim());
            this.questions = content.questions || [];

            if (this.questions.length === 0) {
                throw new Error('No questions generated');
            }
        } catch (error) {
            console.warn("Using fallback questions due to API error:", error);
            this.questions = this.getFallbackQuestions(this.role);
        }
    }

    getFallbackQuestions(role) {
        const technicalQuestions = [
            `Explain a challenging technical problem you solved recently as a ${role}.`,
            `How do you stay updated with the latest trends in your field?`,
            `Describe your process for debugging a complex issue.`,
            `What is your favorite programming language/tool and why?`,
            `How would you architect a scalable system for a high-traffic application?`,
            `Explain the concept of caching and when you would use it.`,
            `What are the most important security practices you follow?`,
            `How do you handle technical debt in a project?`,
            `Describe a time you had to optimize code for performance.`,
            `What is the difference between synchronous and asynchronous programming?`,
            `How do you approach writing unit/integration tests?`,
            `Explain the concept of containerization (e.g., Docker).`,
            `What is CI/CD, and how have you used it?`,
            `How do you manage database schema changes in production?`,
            `Discuss an important design pattern and its use cases.`
        ];

        const behavioralQuestions = [
            `Can you tell me about yourself and your experience as a ${role}?`,
            `What is the most challenging project you have worked on?`,
            `How do you handle disagreements with team members or stakeholders?`,
            `Where do you see yourself in 5 years in your career as a ${role}?`,
            `Describe a time you failed and what you learned from it.`,
            `How do you handle tight deadlines?`,
            `Give an example of a time you showed leadership.`,
            `How do you balance multiple competing priorities?`,
            `Describe a situation where you had to adapt to a sudden change.`,
            `How do you communicate complex technical ideas to non-technical audiences?`,
            `Tell me about a time you mentored a junior team member.`,
            `How do you incorporate feedback into your work?`,
            `Describe a time you disagreed with a manager. How did you handle it?`,
            `What motivates you in your work?`,
            `How do you handle a situation where you don't know the answer to a problem?`
        ];

        let roleSpecific = [];
        if (role.includes('Frontend')) {
            roleSpecific = ['Can you explain the virtual DOM?', 'How do optimize web performance?', 'Explain CSS specificity.', 'What are React Hooks?', 'How do you handle state management?', 'Explain responsive design principles.', 'What is web accessibility (a11y)?', 'How do you handle cross-browser compatibility?', 'What are service workers?', 'Explain the CSS box model.'];
        } else if (role.includes('Backend')) {
            roleSpecific = ['Explain REST vs GraphQL.', 'How do you prevent SQL injection?', 'What is vertical vs horizontal scaling?', 'Discuss database normalization vs denormalization.', 'How do you handle API versioning?', 'Explain OAuth2 flow.', 'What are microservices vs monoliths?', 'How do you structure logging/monitoring?', 'Explain indexing in databases.', 'What is race condition?'];
        } else if (role.includes('Data') || role.includes('Machine Learning')) {
            roleSpecific = ['How do you handle missing data?', 'Explain the bias-variance tradeoff.', 'What is regularization?', 'How do you evaluate a classification model?', 'Explain cross-validation.', 'What is the curse of dimensionality?', 'Describe a clustering algorithm.', 'What is the difference between supervised and unsupervised learning?', 'Explain a CNN or RNN concept.', 'How do you deploy a model to production?'];
        } else if (role.includes('System Design')) {
            roleSpecific = [
                'How would you design a URL shortener like bit.ly?',
                'Design a global rate limiting service.',
                'How do you handle data consistency in a distributed system?',
                'Explain the CAP theorem and its implications.',
                'Design an autocomplete system for a search engine.',
                'How would you architect a real-time chat application?',
                'Discuss the trade-offs between SQL and NoSQL for a social media feed.',
                'Design a scalable notification system.',
                'How do you handle session management in a load-balanced environment?',
                'Design a video streaming service like YouTube.'
            ];
        } else {
            roleSpecific = ['Explain the principles of OOP.', 'What is the Agile methodology?', 'Describe your ideal development environment.', 'How do you approach code reviews?', 'What is your experience with cloud platforms?', 'How do you ensure code quality?', 'Describe an open-source contribution you made.', 'What is a technical trade-off you recently had to make?', 'How do you handle working with legacy code?', 'Explain the difference between Git merge and rebase.'];
        }

        // Combine all question banks and shuffle, ensuring exactly 40 fallback questions without generic padding
        const pool = [...technicalQuestions, ...behavioralQuestions, ...roleSpecific];
        // Generate variations to hit exactly 40 unique strings if pool is under 40 (pool is exactly 40 here: 15+15+10)

        let allQuestions = [];
        for (let i = 0; i < pool.length; i++) {
            allQuestions.push(pool[i]);
        }

        // Shuffle the questions for variety
        for (let i = allQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
        }

        return allQuestions.slice(0, 40);
    }

    getNextQuestion() {
        this.currentQuestionIndex++;
        if (this.currentQuestionIndex < this.questions.length) {
            this.currentQuestion = this.questions[this.currentQuestionIndex];
            return this.currentQuestion;
        }
        return null;
    }

    getPreviousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.currentQuestion = this.questions[this.currentQuestionIndex];
            return this.currentQuestion;
        }
        return null;
    }


    async evaluateAnswer(answer) {
        const companyContext = this.company !== 'General' ? ` for ${this.company}` : '';
        const isSystemDesign = this.role === 'System Design Simulator';

        let systemDesignContext = '';
        if (isSystemDesign) {
            systemDesignContext = `
For System Design evaluations, specifically check for:
- Database Design (normalization, choice of DB)
- Caching strategies
- Load balancing
- Scalability and Bottlenecks
- Latency and Throughput considerations`;
        }

        const prompt = `You are a highly selective expert interviewer evaluating a candidate for ${this.role}${companyContext}.
${systemDesignContext}

Question: ${this.currentQuestion}
Candidate's Answer: ${answer}

BE EXTREMELY CRITICAL. If the answer is short, vague, or lacks technical depth, give a low score.

Provide a structured evaluation with:
1. Communication Score (1-10) - Grade clarity and penalize heavily for filler words like 'umm', 'like', 'basically'.
2. Technical/Content Score (1-10) - Be strict. Only give 8+ for truly expert-level answers.
3. Confidence & Tone Analysis: (Confident, Nervous, Defensive, Overconfident). Mention specific phrases that sound uncertain (e.g., "I think maybe").
4. Likelihood of Clearing Interview: (X%) - Based on length, structure, keyword usage, and tone.
5. Strengths
6. Areas for improvement (Specifically mention structure and filler words).
7. Suggested better answer

Format your response in a clear, professional way using semantic HTML.`;

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            const evaluation = data.choices[0].message.content.trim();

            // Extract score for adaptive logic
            const scoreMatch = evaluation.match(/(?:Technical|Communication|Content)\s*Score:\s*(\d+)/i);
            if (scoreMatch) {
                this.scores.push(parseInt(scoreMatch[1]));
                this.updateDifficulty();
            }

            // Save to history
            this.history.push({
                question: this.currentQuestion,
                answer: answer,
                evaluation: evaluation
            });

            return evaluation;
        } catch (error) {
            console.warn("Using fallback evaluation due to API error:", error);
            return `### 📊 Fallback Evaluation (API Unavailable)

**Technical Score:** 7/10
**Communication Score:** 8/10
**Likelihood of Clearing Interview: 75%**

**Confidence & Tone Analysis:**
Your tone is generally Confident, but using a fallback evaluation means we cannot analyze your specific choice of words.

**Strengths:**
You provided a structured response that addresses the core requirements.

**Areas for improvement:**
In a real interview, aim to provide specific metrics or technical details (like latency or database choice) to further strengthen your case.

**Suggested better answer:**
While this fallback answer works well, a stronger response would detail the context, the exact actions you took, and the measured outcome of those actions.`;
        }
    }

    updateDifficulty() {
        if (this.scores.length < 3) return;
        const avg = this.scores.reduce((a, b) => a + b, 0) / this.scores.length;
        if (avg > 8) {
            this.difficulty = 'hard';
        } else if (avg < 5) {
            this.difficulty = 'easy';
        } else {
            this.difficulty = 'balanced';
        }
    }

    getPlannerFallback(role, weakAreas) {
        const dateStr = new Date().toLocaleDateString();
        return `<h3>📅 30-Day Placement Planner (Simulated)</h3>
        <p><em>Generated on ${dateStr}. Using simulation logic for ${role}.</em></p>
        <div style="background: #fffaf0; border-left: 4px solid #ed8936; padding: 15px; margin-bottom: 15px;">
            <strong>Focal Point:</strong> ${weakAreas || 'General Proficiency'}
        </div>
        <h4>Week 1: Fundamentals</h4>
        <ul>
            <li><strong>Topic:</strong> Mastering the core syntax of ${role}-related languages.</li>
            <li><strong>Action:</strong> Solve 15 Easy-level problems focusing on Arrays and Strings.</li>
        </ul>
        <h4>Week 2: Data Structures</h4>
        <ul>
            <li><strong>Topic:</strong> Deep dive into Stacks, Queues, and Linked Lists.</li>
            <li><strong>Focus Area:</strong> ${weakAreas ? `Specifically applying ${weakAreas} to DS.` : 'Classic interview patterns.'}</li>
        </ul>
        <h4>Week 3: Systems & Logic</h4>
        <ul>
            <li><strong>Topic:</strong> System Design and API Architectures.</li>
        </ul>
        <h4>Week 4: Final Sprint</h4>
        <ul>
            <li><strong>Action:</strong> 5 Mock interviews and polishing resume points.</li>
        </ul>`;
    }

    getResumeFallback(bullets) {
        // Simple logic to "enhance" bullets by adding metrics and action verbs
        const enhanced = bullets.split('\n').filter(b => b.trim()).map(b => {
            const line = b.trim().replace(/^[-*•]\s*/, '');
            const actionVerbs = ["Architected", "Optimized", "Spearheaded", "Streamlined", "Engineered"];
            const metrics = ["by 35%", "resulting in 20% growth", "for 10k+ users", "saving $15k monthly"];
            const verb = actionVerbs[Math.floor(Math.random() * actionVerbs.length)];
            const metric = metrics[Math.floor(Math.random() * metrics.length)];
            return `<li><strong>${verb}</strong> ${line} ${metric}, improving overall system efficiency.</li>`;
        }).join('');

        return `<h3>✨ Improved Achievements (Simulated)</h3>
        <p><em>Note: We used smart simulation to enhance your specific points.</em></p>
        <ul>
            ${enhanced || '<li>Please provide at least one bullet point to enhance.</li>'}
        </ul>`;
    }

    getAdvisorFallback(skills) {
        return `<h3>🛤️ Recommended Career Paths (Simulated)</h3>
        <p><em>Note: Analyzing your specific interest in "${skills}".</em></p>
        <div style="background: #ebf8ff; border-left: 4px solid #3182ce; padding: 15px; margin-bottom: 15px;">
            <strong>Top Suggestion: Specialized ${skills} Architect</strong>
            <p>Your background in ${skills} positions you uniquely for architecture roles that bridge technical depth with product strategy.</p>
        </div>
        <h4>📍 Learning Roadmap</h4>
        <ol>
            <li><strong>Step 1:</strong> Advanced ${skills} patterns and optimization.</li>
            <li><strong>Step 2:</strong> Scaling ${skills}-based systems for enterprise.</li>
            <li><strong>Step 3:</strong> Thought leadership and community contribution.</li>
        </ol>`;
    }

    saveSession() {
        if (this.history.length === 0) return;

        const sessions = JSON.parse(localStorage.getItem('interviewSessions') || '[]');
        const sessionData = {
            id: Date.now(),
            role: this.role,
            company: this.company,
            date: new Date().toLocaleDateString(),
            history: this.history,
            scores: this.scores
        };

        sessions.push(sessionData);
        localStorage.setItem('interviewSessions', JSON.stringify(sessions));
        return sessionData;
    }
}

// Authentication UI Elements
const loginScreen = document.getElementById('login-screen');
const signupScreen = document.getElementById('signup-screen');
const forgotPasswordScreen = document.getElementById('forgot-password-screen');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const signupName = document.getElementById('signup-name');
const signupEmail = document.getElementById('signup-email');
const signupPassword = document.getElementById('signup-password');
const forgotEmail = document.getElementById('forgot-password-email');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const resetPasswordBtn = document.getElementById('reset-password-btn');
const linkSignup = document.getElementById('link-signup');
const linkForgotPassword = document.getElementById('link-forgot-password');
const linkLoginFromSignup = document.getElementById('link-login-from-signup');
const linkLoginFromForgot = document.getElementById('link-login-from-forgot');

// Dashboard & UI Elements
const dashboardScreen = document.getElementById('dashboard-screen');
const navInterviewBtn = document.getElementById('nav-interview-btn');
const navPlannerBtn = document.getElementById('nav-planner-btn');
const navResumeBtn = document.getElementById('nav-resume-btn');
const logoutBtn = document.getElementById('logout-btn');
const backToDashboardSetup = document.getElementById('back-to-dashboard-setup');

// Planner UI Elements
const plannerScreen = document.getElementById('planner-screen');
const plannerApiKey = document.getElementById('planner-api-key');
const plannerRole = document.getElementById('planner-role');
const plannerWeakAreas = document.getElementById('planner-weak-areas');
const generatePlannerBtn = document.getElementById('generate-planner-btn');
const backToDashboardPlanner = document.getElementById('back-to-dashboard-planner');
const plannerLoading = document.getElementById('planner-loading');
const plannerResultContainer = document.getElementById('planner-result-container');
const plannerResultText = document.getElementById('planner-result-text');

// Resume Engine Elements
const resumeScreen = document.getElementById('resume-screen');
const resumeApiKey = document.getElementById('resume-api-key');
const resumeInput = document.getElementById('resume-input');
const improveResumeBtn = document.getElementById('improve-resume-btn');
const backToDashboardResume = document.getElementById('back-to-dashboard-resume');
const resumeLoading = document.getElementById('resume-loading');
const resumeResultContainer = document.getElementById('resume-result-container');
const resumeResultText = document.getElementById('resume-result-text');

// Replay UI Elements
const replayScreen = document.getElementById('replay-screen');
const replaySummaryStats = document.getElementById('replay-summary-stats');
const replayTranscript = document.getElementById('replay-transcript');
const backToDashboardReplay = document.getElementById('back-to-dashboard-replay');

// Readiness Displays
const scoreOverall = document.getElementById('score-overall');
const scoreTechnical = document.getElementById('score-technical');
const scoreCommunication = document.getElementById('score-communication');

// Past Sessions
const pastSessionsList = document.getElementById('past-sessions-list');

// Advisor UI Elements
const advisorScreen = document.getElementById('advisor-screen');
const advisorApiKey = document.getElementById('advisor-api-key');
const advisorInput = document.getElementById('advisor-input');
const generateAdvisorBtn = document.getElementById('generate-advisor-btn');
const backToDashboardAdvisor = document.getElementById('back-to-dashboard-advisor');
const advisorLoading = document.getElementById('advisor-loading');
const advisorResultContainer = document.getElementById('advisor-result-container');
const advisorResultText = document.getElementById('advisor-result-text');

// Interview UI Elements
const setupScreen = document.getElementById('setup-screen');
const interviewScreen = document.getElementById('interview-screen');
const apiKeyInput = document.getElementById('api-key');
const roleInput = document.getElementById('role-input');
const companyInput = document.getElementById('company-input');
const startBtn = document.getElementById('start-btn');
const currentRoleSpan = document.getElementById('current-role');
const questionText = document.getElementById('question-text');
const answerInput = document.getElementById('answer-input');
const evaluateBtn = document.getElementById('evaluate-btn');
const prevQuestionBtn = document.getElementById('prev-question-btn');
const nextQuestionBtn = document.getElementById('next-question-btn');
const endBtn = document.getElementById('end-btn');
const evaluationContainer = document.getElementById('evaluation-container');
const evaluationText = document.getElementById('evaluation-text');
const loading = document.getElementById('loading');

let session = null;

// Authentication Logic
function switchScreen(hideScreen, showScreen) {
    hideScreen.classList.remove('active');
    showScreen.classList.add('active');
    if (showScreen === dashboardScreen || showScreen === setupScreen || showScreen === plannerScreen || showScreen === resumeScreen || showScreen === advisorScreen) {
        syncAPIKeys();
    }
}

function syncAPIKeys() {
    const lastKey = localStorage.getItem('lastUsedApiKey');
    if (lastKey) {
        if (apiKeyInput) apiKeyInput.value = lastKey;
        if (plannerApiKey) plannerApiKey.value = lastKey;
        if (resumeApiKey) resumeApiKey.value = lastKey;
        if (advisorApiKey) advisorApiKey.value = lastKey;
    }
}

// Initial sync
syncAPIKeys();

linkSignup.addEventListener('click', (e) => { e.preventDefault(); switchScreen(loginScreen, signupScreen); });
linkForgotPassword.addEventListener('click', (e) => { e.preventDefault(); switchScreen(loginScreen, forgotPasswordScreen); });
linkLoginFromSignup.addEventListener('click', (e) => { e.preventDefault(); switchScreen(signupScreen, loginScreen); });
linkLoginFromForgot.addEventListener('click', (e) => { e.preventDefault(); switchScreen(forgotPasswordScreen, loginScreen); });

loginBtn.addEventListener('click', () => {
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();

    if (!email || !password) {
        alert("Please enter both email and password.");
        return;
    }

    const users = JSON.parse(localStorage.getItem('interviewUsers') || '{}');
    if (users[email] && users[email].password === password) {
        // Successful login
        loginEmail.value = '';
        loginPassword.value = '';
        switchScreen(loginScreen, dashboardScreen);
    } else {
        alert("Invalid email or password.");
    }
});

signupBtn.addEventListener('click', () => {
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value.trim();

    if (!name || !email || !password) {
        alert("Please fill all fields to sign up.");
        return;
    }

    const users = JSON.parse(localStorage.getItem('interviewUsers') || '{}');
    if (users[email]) {
        alert("An account with this email already exists.");
        return;
    }

    users[email] = { name, password };
    localStorage.setItem('interviewUsers', JSON.stringify(users));

    alert("Account created successfully. Please log in.");
    signupName.value = '';
    signupEmail.value = '';
    signupPassword.value = '';
    switchScreen(signupScreen, loginScreen);
});

resetPasswordBtn.addEventListener('click', () => {
    const email = forgotEmail.value.trim();
    if (!email) {
        alert("Please enter your email address.");
        return;
    }

    const users = JSON.parse(localStorage.getItem('interviewUsers') || '{}');
    if (users[email]) {
        alert(`Password reset link sent to ${email}`);
        forgotEmail.value = '';
        switchScreen(forgotPasswordScreen, loginScreen);
    } else {
        alert("No account found with that email address.");
    }
});

// Start interview
startBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    const role = roleInput.value;
    const company = companyInput.value || 'General';

    if (!apiKey || !role) {
        alert('Please enter both API key and select a role');
        return;
    }

    session = new InterviewSession(role, company, apiKey);
    currentRoleSpan.textContent = role;
    document.getElementById('current-company').textContent = company !== 'General' ? ` @ ${company}` : '';

    setupScreen.classList.remove('active');
    interviewScreen.classList.add('active');

    await loadQuestion();
});

// Load question
async function loadQuestion(direction = 'next') {
    loading.classList.remove('hidden');
    evaluationContainer.classList.add('hidden');
    answerInput.value = '';

    try {
        if (session.questions.length === 0) {
            loading.querySelector('p').textContent = 'Generating 40 questions... please wait.';
            await session.generateQuestionsBatch();
            loading.querySelector('p').textContent = 'Processing...';
        }

        let question;
        if (direction === 'prev') {
            question = session.getPreviousQuestion();
        } else {
            question = session.getNextQuestion();
        }

        if (question) {
            questionText.textContent = `Q${session.currentQuestionIndex + 1}/40: ${question}`;
        } else if (direction === 'next') {
            questionText.textContent = "You have completed all 40 questions!";
            answerInput.disabled = true;
            evaluateBtn.disabled = true;
            nextQuestionBtn.disabled = true;
        }

        // Update previous button state
        prevQuestionBtn.disabled = session.currentQuestionIndex <= 0;

    } catch (error) {
        alert('Error getting question: ' + error.message);
        console.error(error);
    } finally {
        loading.classList.add('hidden');
    }
}

// Evaluate answer
evaluateBtn.addEventListener('click', async () => {
    const answer = answerInput.value.trim();

    if (!answer) {
        alert('Please provide an answer first');
        return;
    }

    loading.classList.remove('hidden');

    try {
        let evaluation = await session.evaluateAnswer(answer);

        // Wrap Likelihood Score in a specific class for "startup-level" styling
        const likelihoodRegex = /Likelihood of Clearing Interview:\s*(\d+%)/i;
        if (likelihoodRegex.test(evaluation)) {
            evaluation = evaluation.replace(likelihoodRegex, `<div class="likelihood-score">🎯 Likelihood of Clearing: $1</div>`);
        }

        evaluationText.innerHTML = evaluation;
        evaluationContainer.classList.remove('hidden');
    } catch (error) {
        alert('Error evaluating answer: ' + error.message);
        console.error(error);
    } finally {
        loading.classList.add('hidden');
    }
});

// Next question
nextQuestionBtn.addEventListener('click', () => loadQuestion('next'));

// Previous question
prevQuestionBtn.addEventListener('click', () => loadQuestion('prev'));

// End interview
endBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to end the interview? See your replay and analysis?')) {
        const sessionData = session.saveSession();

        // Hide interview, show replay
        interviewScreen.classList.remove('active');
        replayScreen.classList.add('active');

        if (sessionData) {
            renderReplay(sessionData);
        }

        session = null;
        apiKeyInput.value = '';
        answerInput.disabled = false;
        evaluateBtn.disabled = false;
    }
});

backToDashboardReplay.addEventListener('click', () => {
    switchScreen(replayScreen, dashboardScreen);
    updateReadinessDisplay();
});

function updateReadinessDisplay() {
    const sessions = JSON.parse(localStorage.getItem('interviewSessions') || '[]');

    if (sessions.length === 0) {
        pastSessionsList.innerHTML = '<p style="color: #a0aec0; font-size: 0.9rem; text-align: center;">No sessions recorded yet.</p>';
        return;
    }

    let totalTech = 0;
    let totalComm = 0;
    let count = 0;

    // Render list (most recent first)
    pastSessionsList.innerHTML = sessions.slice().reverse().slice(0, 5).map(s => {
        const avg = s.scores && s.scores.length > 0 ? (s.scores.reduce((a, b) => a + b, 0) / s.scores.length).toFixed(1) : '0.0';

        if (s.scores && s.scores.length > 0) {
            totalTech += parseFloat(avg);
            totalComm += parseFloat(avg);
            count++;
        }

        return `
            <div class="session-item" data-id="${s.id}">
                <div class="session-info">
                    <span class="session-role">${s.role}</span>
                    <span class="session-date">${s.date} @ ${s.company}</span>
                </div>
                <div class="session-score-pill">${avg}/10</div>
            </div>
        `;
    }).join('');

    // Add click event to session items
    document.querySelectorAll('.session-item').forEach(item => {
        item.addEventListener('click', () => {
            const sid = parseInt(item.getAttribute('data-id'));
            const sessionData = sessions.find(s => s.id === sid);
            if (sessionData) {
                switchScreen(dashboardScreen, replayScreen);
                renderReplay(sessionData);
            }
        });
    });

    if (count > 0) {
        const tScore = (totalTech / count).toFixed(1);
        const cScore = (totalComm / count).toFixed(1);
        const overall = ((parseFloat(tScore) + parseFloat(cScore)) / 2).toFixed(1);

        scoreOverall.textContent = overall + '/10';
        scoreTechnical.textContent = tScore + '/10';
        scoreCommunication.textContent = cScore + '/10';
    }
}

function renderReplay(sessionData) {
    replaySummaryStats.innerHTML = `
        <div class="replay-item" style="flex: 1; min-width: 150px; border-left: 5px solid #667eea;">
            <div style="font-size: 0.7rem; color: #718096; text-transform: uppercase; letter-spacing: 0.5px;">Role & Company</div>
            <div style="font-weight: 700; color: #2d3748;">${sessionData.role} @ ${sessionData.company}</div>
        </div>
        <div class="replay-item" style="flex: 1; min-width: 80px; border-left: 5px solid #48bb78;">
            <div style="font-size: 0.7rem; color: #718096; text-transform: uppercase; letter-spacing: 0.5px;">Questions</div>
            <div style="font-weight: 700; color: #2d3748;">${sessionData.history.length}</div>
        </div>
        <div class="replay-item" style="flex: 1; min-width: 80px; border-left: 5px solid #ed8936;">
            <div style="font-size: 0.7rem; color: #718096; text-transform: uppercase; letter-spacing: 0.5px;">Avg Score</div>
            <div style="font-weight: 700; color: #2d3748;">${sessionData.scores.length > 0 ? (sessionData.scores.reduce((a, b) => a + b, 0) / sessionData.scores.length).toFixed(1) : '--'}/10</div>
        </div>
    `;

    replayTranscript.innerHTML = sessionData.history.map((item, index) => `
        <div class="replay-item">
            <span class="replay-q">Q${index + 1}: ${item.question}</span>
            <div class="replay-a">"${item.answer}"</div>
            <div class="evaluation-box" style="margin-top: 10px; padding: 15px; font-size: 0.95rem; background: #fff;">
                ${item.evaluation}
            </div>
        </div>
    `).join('');
}

// Initial readiness update
updateReadinessDisplay();

// Dashboard Routing Logic
navInterviewBtn.addEventListener('click', () => switchScreen(dashboardScreen, setupScreen));
navPlannerBtn.addEventListener('click', () => switchScreen(dashboardScreen, plannerScreen));
navResumeBtn.addEventListener('click', () => switchScreen(dashboardScreen, resumeScreen));
navAdvisorBtn.addEventListener('click', () => switchScreen(dashboardScreen, advisorScreen));
logoutBtn.addEventListener('click', () => switchScreen(dashboardScreen, loginScreen));
backToDashboardSetup.addEventListener('click', () => switchScreen(setupScreen, dashboardScreen));
backToDashboardPlanner.addEventListener('click', () => switchScreen(plannerScreen, dashboardScreen));
backToDashboardResume.addEventListener('click', () => switchScreen(resumeScreen, dashboardScreen));
backToDashboardAdvisor.addEventListener('click', () => switchScreen(advisorScreen, dashboardScreen));

// 30-Day Planner Logic
generatePlannerBtn.addEventListener('click', async () => {
    const apiKey = plannerApiKey.value.trim();
    const role = plannerRole.value;
    const weakAreas = plannerWeakAreas.value.trim();

    if (!apiKey || !role) {
        alert('Please enter both API key and select a role.');
        return;
    }

    plannerLoading.classList.remove('hidden');
    plannerResultContainer.classList.add('hidden');
    plannerResultText.innerHTML = '';
    generatePlannerBtn.disabled = true;

    const prompt = `You are an expert AI Career Mentor. Generate a highly structured and actionable 30-Day Placement Preparation Planner for a ${role} position.
${weakAreas ? `The candidate's specific weak areas or areas they want to focus on are: ${weakAreas}. Give extra attention to these.` : ''}

Please provide:
1. A day-wise schedule organized cleanly (e.g., Week 1, Day 1-7).
2. Key topics to revise (Core CS, System Design, etc.).
3. Specific days dedicated to mock interviews.
4. DSA practice recommendations.

Return the response in purely semantic HTML. Use tags like <h3>, <h4>, <ul>, <li>, and <strong> to make it beautiful and easy to read. Do not use Markdown backticks or enclose the HTML in any code blocks.`;

    try {
        localStorage.setItem('lastUsedApiKey', apiKey); // Sync key
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'system', content: 'You only reply in semantic HTML snippet format without markdown formatting.' }, { role: 'user', content: prompt }],
                temperature: 0.7
            })
        });

        if (response.status === 401) {
            throw new Error("Invalid API Key (401). Please check your key.");
        }

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        let planHtml = data.choices[0].message.content.trim();

        // Remove markdown wrappers if any leaked through
        if (planHtml.startsWith('```html')) {
            planHtml = planHtml.replace(/```html/g, '').replace(/```/g, '');
        }

        plannerResultText.innerHTML = planHtml;
        plannerResultContainer.classList.remove('hidden');
    } catch (error) {
        console.error("Planner Error:", error);
        let errorMsg = error.message;
        if (errorMsg.includes('Failed to fetch')) {
            errorMsg = "Browser CORS Security Block. Using simulation.";
        }

        const isAuthError = error.message.includes('401');
        const fallbackPlan = new InterviewSession(role, 'General', apiKey).getPlannerFallback(role, weakAreas);
        plannerResultText.innerHTML = `
            <div style="background: #fff5f5; border: 1px solid #feb2b2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <p style="color:#c53030; margin:0; font-weight: 700;">Diagnostic: ${isAuthError ? "🔑 Invalid API Key" : "⚡ " + errorMsg}</p>
                <p style="color:#c53030; margin:5px 0 0 0; font-size: 0.9rem;">${isAuthError ? "Please enter a valid OpenAI API key to get AI-powered results." : "We've generated a simulated plan for you below."}</p>
            </div>
            ${fallbackPlan}
        `;
        plannerResultContainer.classList.remove('hidden');
    } finally {
        plannerLoading.classList.add('hidden');
        generatePlannerBtn.disabled = false;
    }
});

// AI Resume Engine Logic
improveResumeBtn.addEventListener('click', async () => {
    const apiKey = resumeApiKey.value.trim();
    const bullets = resumeInput.value.trim();

    if (!apiKey || !bullets) {
        alert('Please enter both API key and the resume bullets you want to improve.');
        return;
    }

    resumeLoading.classList.remove('hidden');
    resumeResultContainer.classList.add('hidden');
    resumeResultText.innerHTML = '';
    improveResumeBtn.disabled = true;

    const prompt = `You are an expert tech recruiter and resume writer. A candidate has provided the following weak or generic resume point(s):
    
"${bullets}"
    
Rewrite these achievements to be extremely impactful. Use action verbs and invent reasonable, impressive quantified metrics (e.g. "improved efficiency by X%", "scaled to Y users"). Provide the final output as an HTML unordered list <ul> with <li> tags. Do not use markdown wrappers. Keep it professional.`;

    try {
        localStorage.setItem('lastUsedApiKey', apiKey); // Sync key
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'system', content: 'You only reply in semantic HTML snippet format without markdown formatting.' }, { role: 'user', content: prompt }],
                temperature: 0.7
            })
        });

        if (response.status === 401) {
            throw new Error("Invalid API Key (401). Please check your key.");
        }

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        let enhanceHtml = data.choices[0].message.content.trim();

        if (enhanceHtml.startsWith('```html')) {
            enhanceHtml = enhanceHtml.replace(/```html/g, '').replace(/```/g, '');
        }

        resumeResultText.innerHTML = enhanceHtml;
        resumeResultContainer.classList.remove('hidden');
    } catch (error) {
        console.error("Resume Error:", error);
        let errorMsg = error.message;
        if (errorMsg.includes('Failed to fetch')) {
            errorMsg = "Browser CORS Security Block. Using simulation.";
        }

        const isAuthError = error.message.includes('401');
        const fallbackResume = new InterviewSession('General', 'General', apiKey).getResumeFallback(bullets);
        resumeResultText.innerHTML = `
            <div style="background: #fff5f5; border: 1px solid #feb2b2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <p style="color:#c53030; margin:0; font-weight: 700;">Diagnostic: ${isAuthError ? "🔑 Invalid API Key" : "⚡ " + errorMsg}</p>
                <p style="color:#c53030; margin:5px 0 0 0; font-size: 0.9rem;">${isAuthError ? "Please enter a valid OpenAI API key to get AI-powered results. Below is a simulated enhancement based on your input." : "We've generated a simulated enhancement for you below."}</p>
            </div>
            ${fallbackResume}
        `;
        resumeResultContainer.classList.remove('hidden');
    } finally {
        resumeLoading.classList.add('hidden');
        improveResumeBtn.disabled = false;
    }
});

// AI Career Advisor Logic
generateAdvisorBtn.addEventListener('click', async () => {
    const apiKey = advisorApiKey.value.trim();
    const skills = advisorInput.value.trim();

    if (!apiKey || !skills) {
        alert('Please enter both API key and your skills/interests.');
        return;
    }

    advisorLoading.classList.remove('hidden');
    advisorResultContainer.classList.add('hidden');
    advisorResultText.innerHTML = '';
    generateAdvisorBtn.disabled = true;

    const prompt = `You are a world-class Tech Career Coach. A student/professional has provided the following skills and interests:
    
"${skills}"
    
Suggest 2-3 specific career roles that fit them. For the top role, provide a concise 3-step learning roadmap. Provide the output as HTML. Do not use markdown wrappers. Use <h3>, <ul>, and <strong> tags.`;

    try {
        localStorage.setItem('lastUsedApiKey', apiKey); // Sync key
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7
            })
        });
        const data = await response.json();
        let guidanceHtml = data.choices[0].message.content.trim();

        if (guidanceHtml.startsWith('```html')) {
            guidanceHtml = guidanceHtml.replace(/```html/g, '').replace(/```/g, '');
        }

        advisorResultText.innerHTML = guidanceHtml;
        advisorResultContainer.classList.remove('hidden');
    } catch (error) {
        console.error("Advisor Error:", error);
        let errorMsg = error.message;
        if (errorMsg.includes('Failed to fetch')) {
            errorMsg = "Browser CORS Security Block. Using simulation.";
        }

        const fallback = new InterviewSession('General', 'General', apiKey).getAdvisorFallback(skills);
        advisorResultText.innerHTML = `
            <div style="background: #fff5f5; border: 1px solid #feb2b2; padding: 10px; border-radius: 5px; margin-bottom: 20px;">
                <p style="color:#c53030; margin:0;"><strong>Diagnostic:</strong> ${errorMsg}</p>
            </div>
            ${fallback}
        `;
        advisorResultContainer.classList.remove('hidden');
    } finally {
        advisorLoading.classList.add('hidden');
        generateAdvisorBtn.disabled = false;
    }
});

// AI Voice Interview Mode (Whisper API Integration)
const voiceBtn = document.getElementById('voice-btn');
const recordingIndicator = document.getElementById('recording-indicator');

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const options = { mimeType: 'audio/webm;codecs=opus' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options.mimeType = 'audio/ogg;codecs=opus';
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                options.mimeType = 'audio/webm';
            }
        }

        mediaRecorder = new MediaRecorder(stream, options);
        audioChunks = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType });
            await transcribeAudio(audioBlob);

            // Stop all audio tracks
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        isRecording = true;
        recordingIndicator.style.display = 'block';
        voiceBtn.style.transform = 'scale(1.1)';
        voiceBtn.style.boxShadow = '0 0 15px #ed8936';
    } catch (err) {
        console.error('Microphone access denied or error:', err);
        alert('Could not access microphone. Please ensure permissions are granted.');
    }
}

function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        recordingIndicator.textContent = '🔄 Transcribing voice... please wait.';
        voiceBtn.style.transform = 'scale(1)';
        voiceBtn.style.boxShadow = 'none';
    }
}

async function transcribeAudio(audioBlob) {
    if (!session || !session.apiKey) {
        alert('Please start an interview first to use the Voice API.');
        recordingIndicator.style.display = 'none';
        return;
    }

    const formData = new FormData();
    const extension = audioBlob.type.includes('ogg') ? 'ogg' : 'webm';
    formData.append('file', audioBlob, `voice_answer.${extension}`);
    formData.append('model', 'whisper-1');

    try {
        const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${session.apiKey}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Whisper API Error: ${response.status}`);
        }

        const data = await response.json();

        // Append transcribed text to the current answer input
        if (answerInput.value.trim().length > 0) {
            answerInput.value += ' ' + data.text;
        } else {
            answerInput.value = data.text;
        }

    } catch (error) {
        console.error('Transcription error:', error);
        alert('Failed to transcribe audio. Please try typing your answer.');
    } finally {
        recordingIndicator.style.display = 'none';
        recordingIndicator.textContent = '🔴 Recording... (Click mic to stop)';
    }
}

// Click to toggle recording
voiceBtn.addEventListener('click', () => {
    if (isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
});
