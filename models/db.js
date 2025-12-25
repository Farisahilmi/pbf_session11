// Simulating a database with in-memory arrays

const users = [
    {
        id: 1,
        email: "admin@example.com",
        password: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/lLa", // bcrypt hash of 'password'
        role: "admin"
    },
    {
        id: 2,
        email: "member@example.com",
        password: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/lLa", // bcrypt hash of 'password'
        role: "member"
    }
];
const articles = [
    {
        id: 1,
        title: "Introduction to Express",
        content: "Express is a minimal and flexible Node.js web application framework.",
        authorId: 1, // Admin user
        author: "admin@example.com"
    },
    {
        id: 2,
        title: "Understanding Middleware",
        content: "Middleware functions are functions that have access to the request object, the response object...",
        authorId: 2, // Member user
        author: "member@example.com"
    }
];

module.exports = {
    users,
    articles
};
