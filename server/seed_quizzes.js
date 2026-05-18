import pool from './db.js';

async function seedQuizzes() {
    console.log("--- Seeding Quizzes ---");
    try {
        // Admin ID is likely 1 or can be found. Assuming admin exists.
        const [admins] = await pool.query("SELECT id FROM Users WHERE role = 'ADMIN' LIMIT 1");
        if (admins.length === 0) {
            console.error("No admin found. Please create an admin user first.");
            return;
        }
        const adminId = admins[0].id;

        // Cleanup existing sample quizzes to avoid duplicates
        await pool.query("DELETE FROM Quiz WHERE creatorId = ?", [adminId]);

        const quizzes = [
            // TECHNOLOGY
            {
                title: 'Python Basics',
                description: 'Master the fundamentals of Python programming.',
                category: 'Technology',
                difficulty: 'Easy',
                timeLimit: 15,
                quizCode: 'PYTH01',
                questions: [
                    { q: 'What is the correct syntax to output "Hello World" in Python?', a: 'print("Hello World")', b: 'echo("Hello World")', c: 'p("Hello World")', d: 'v("Hello World")', correct: 'A', exp: 'The print() function is used to output data to the standard output device.' },
                    { q: 'Which data type is used for whole numbers?', a: 'float', b: 'str', c: 'int', d: 'list', correct: 'C', exp: 'Int (integer) is used for whole numbers.' }
                ]
            },
            {
                title: 'ReactJS Fundamentals',
                description: 'Test your knowledge of React components and hooks.',
                category: 'Technology',
                difficulty: 'Medium',
                timeLimit: 20,
                quizCode: 'REACT01',
                questions: [
                    { q: 'What is JSX?', a: 'A CSS library', b: 'JavaScript XML', c: 'A database', d: 'A server framework', correct: 'B', exp: 'JSX stands for JavaScript XML. It allows us to write HTML in React.' }
                ]
            },
            // SCIENCE
            {
                title: 'Solar System Exploration',
                description: 'Journey through our celestial neighborhood.',
                category: 'Science',
                difficulty: 'Easy',
                timeLimit: 10,
                quizCode: 'SOLAR01',
                questions: [
                    { q: 'Which planet is known as the Red Planet?', a: 'Venus', b: 'Mars', c: 'Jupiter', d: 'Saturn', correct: 'B', exp: 'Mars is known as the Red Planet due to the iron oxide on its surface.' }
                ]
            },
            // HISTORY
            {
                title: 'Indian Freedom Fighters',
                description: 'Learn about the heroes who shaped modern India.',
                category: 'History',
                difficulty: 'Medium',
                timeLimit: 20,
                quizCode: 'HIST01',
                questions: [
                    { q: 'Who is known as the "Father of the Nation" in India?', a: 'Nehru', b: 'Bose', c: 'Mahatma Gandhi', d: 'Patel', correct: 'C', exp: 'Mahatma Gandhi is globally recognized as the Father of the Nation for India.' }
                ]
            },
            // MATH
            {
                title: 'Basic Algebra',
                description: 'Equations, variables, and fun!',
                category: 'Math',
                difficulty: 'Medium',
                timeLimit: 15,
                quizCode: 'MATH01',
                questions: [
                    { q: 'If 2x + 5 = 13, what is x?', a: '3', b: '4', c: '5', d: '6', correct: 'B', exp: '2x = 13 - 5 => 2x = 8 => x = 4.' }
                ]
            },
            // LANGUAGE - TELUGU
            {
                title: 'తెలుగు వ్యాకరణం (Telugu Grammar)',
                description: 'తెలుగు భాషా ప్రావీణ్యాన్ని పరీక్షించండి.',
                category: 'Languages',
                difficulty: 'Medium',
                timeLimit: 15,
                quizCode: 'TEL01',
                questions: [
                    { q: 'తెలుగు అక్షరమాలలో అచ్చులు ఎన్ని?', a: '16', b: '36', c: '56', d: '12', correct: 'A', exp: 'తెలుగు అక్షరమాలలో 16 అచ్చులు ఉన్నాయి.' }
                ]
            },
            // ARTS
            {
                title: 'Painting Basics',
                description: 'Introduction to colors and strokes.',
                category: 'Arts',
                difficulty: 'Easy',
                timeLimit: 10,
                quizCode: 'ARTS01',
                questions: [
                    { q: 'Which are the primary colors?', a: 'Red, Green, Blue', b: 'Red, Yellow, Blue', c: 'Orange, Purple, Green', d: 'Black, White, Gray', correct: 'B', exp: 'Red, Yellow, and Blue are the traditional primary colors for painting.' }
                ]
            }
        ];

        for (const q of quizzes) {
            // Insert Quiz
            const [quizRes] = await pool.query(
                "INSERT INTO Quiz (creatorId, title, description, category, difficulty, timeLimit, quizCode, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'PUBLISHED')",
                [adminId, q.title, q.description, q.category, q.difficulty, q.timeLimit, q.quizCode]
            );
            const quizId = quizRes.insertId;

            // Insert Questions
            for (const ques of q.questions) {
                await pool.query(
                    "INSERT INTO Questions (quizId, question, optionA, optionB, optionC, optionD, correctAnswer, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    [quizId, ques.q, ques.a, ques.b, ques.c, ques.d, ques.correct, ques.exp]
                );
            }
        }

        console.log("✅ All Sample Quizzes Seeded Successfully!");

    } catch (err) {
        console.error("❌ Seeding failed:", err.message);
    } finally {
        process.exit();
    }
}

seedQuizzes();
