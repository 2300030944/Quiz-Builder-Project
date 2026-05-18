CREATE DATABASE IF NOT EXISTS quiz_builder;
USE quiz_builder;

CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    profilePic VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Quiz (
    id INT AUTO_INCREMENT PRIMARY KEY,
    creatorId INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
    timeLimit INT COMMENT 'Time limit in minutes',
    quizCode VARCHAR(20) UNIQUE NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (creatorId) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE Questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quizId INT NOT NULL,
    question TEXT NOT NULL,
    optionA VARCHAR(255) NOT NULL,
    optionB VARCHAR(255) NOT NULL,
    optionC VARCHAR(255) NOT NULL,
    optionD VARCHAR(255) NOT NULL,
    correctAnswer ENUM('A', 'B', 'C', 'D') NOT NULL,
    FOREIGN KEY (quizId) REFERENCES Quiz(id) ON DELETE CASCADE
);

CREATE TABLE Results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    quizId INT NOT NULL,
    score INT NOT NULL,
    totalQuestions INT NOT NULL,
    timeTaken INT COMMENT 'Time taken in seconds',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (quizId) REFERENCES Quiz(id) ON DELETE CASCADE
);
