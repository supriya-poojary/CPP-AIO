const pool = require('../config/db');

exports.getCourse = async (req, res) => {
    const { id } = req.params;
    try {
        const courseRes = await pool.query('SELECT * FROM courses WHERE id = $1', [id]);
        if (courseRes.rows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const course = courseRes.rows[0];

        // Fetch outline
        const pagesRes = await pool.query('SELECT page_number, title FROM course_pages WHERE course_id = $1 ORDER BY page_number', [id]);
        course.outline = pagesRes.rows;

        res.json(course);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getPage = async (req, res) => {
    const { id, pageNumber } = req.params;
    try {
        const result = await pool.query('SELECT * FROM course_pages WHERE course_id = $1 AND page_number = $2', [id, pageNumber]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Page not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getQuiz = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT id, course_id, question_text, options FROM quiz_questions WHERE course_id = $1', [id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateProgress = async (req, res) => {
    const { id } = req.params;
    const { pageNumber, completionPercentage } = req.body;
    const studentId = req.user.id;

    if (!studentId) {
        return res.status(401).json({ message: 'User not authenticated' });
    }

    try {
        // Ensure completion_percentage column exists
        await pool.query(`
            ALTER TABLE student_course_progress 
            ADD COLUMN IF NOT EXISTS completion_percentage INTEGER DEFAULT 0
        `).catch(() => { });

        // Upsert progress with completion percentage
        const pct = completionPercentage || Math.round((pageNumber / 20) * 100);
        await pool.query(`
            INSERT INTO student_course_progress (student_id, course_id, current_page, completion_percentage, last_accessed)
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
            ON CONFLICT (student_id, course_id)
            DO UPDATE SET 
                current_page = GREATEST(student_course_progress.current_page, EXCLUDED.current_page),
                completion_percentage = GREATEST(student_course_progress.completion_percentage, EXCLUDED.completion_percentage),
                last_accessed = CURRENT_TIMESTAMP
        `, [studentId, id, pageNumber, Math.min(pct, 100)]);

        res.json({ message: 'Progress updated', percentage: Math.min(pct, 100) });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.submitQuiz = async (req, res) => {
    const { id } = req.params;
    const { answers } = req.body;
    const studentId = req.user.id;

    if (!studentId) {
        return res.status(401).json({ message: 'User not authenticated' });
    }

    try {
        const questionsRes = await pool.query('SELECT id, question_text, correct_answer, explanation FROM quiz_questions WHERE course_id = $1', [id]);
        const questions = questionsRes.rows;

        let score = 0;
        let total = questions.length;
        const results = [];

        questions.forEach(q => {
            const isCorrect = answers[q.id] === q.correct_answer;
            if (isCorrect) score++;

            results.push({
                questionId: q.id,
                questionText: q.question_text,
                userAnswer: answers[q.id],
                correctAnswer: q.correct_answer,
                isCorrect,
                explanation: q.explanation
            });
        });

        const percentage = total === 0 ? 0 : (score / total) * 100;
        const isCompleted = percentage >= 100; // Requirement: 100% Correct for completion

        await pool.query(`
            INSERT INTO student_course_progress (student_id, course_id, is_completed, quiz_score, last_accessed)
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
            ON CONFLICT (student_id, course_id)
            DO UPDATE SET is_completed = EXCLUDED.is_completed, quiz_score = EXCLUDED.quiz_score, last_accessed = CURRENT_TIMESTAMP
        `, [studentId, id, isCompleted, Math.round(percentage)]);

        res.json({
            score,
            total,
            percentage,
            passed: isCompleted,
            results,
            message: isCompleted ? 'Mastery Achieved! All correct.' : `You got ${score}/${total} correct. 100% is required for completion.`
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getProgress = async (req, res) => {
    const { id } = req.params;
    const studentId = req.user.id;

    if (!studentId) {
        return res.status(401).json({ message: 'User not authenticated' });
    }

    try {
        const result = await pool.query('SELECT * FROM student_course_progress WHERE course_id = $1 AND student_id = $2', [id, studentId]);
        if (result.rows.length === 0) {
            return res.json({ current_page: 1, is_completed: false, quiz_score: null });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};
