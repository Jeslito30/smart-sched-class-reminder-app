
export const initDB = async (db) => {
  try {
    await db.execAsync(`
      
      -- Create the users table if it doesn't exist
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        profile_picture TEXT
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        type TEXT NOT NULL,
        location TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        userId INTEGER NOT NULL,
        FOREIGN KEY (userId) REFERENCES users (id)
      );
      -- Optional: Set journal mode for performance
      PRAGMA journal_mode=WAL;
    `);
    console.log("Database tables ensured/created.");

    // Migration: Add location column if it doesn't exist
    const tableInfo = await db.getAllAsync("PRAGMA table_info(tasks);");
    const hasLocationColumn = tableInfo.some(info => info.name === 'location');

    if (!hasLocationColumn) {
      await db.execAsync("ALTER TABLE tasks ADD COLUMN location TEXT;");
      console.log("Added 'location' column to 'tasks' table.");
    }
  } catch (error) {
    console.error("Failed to initialize database:", error);
    throw error;
  }
};


export const insertUser = async (db, name, email, password) => {
  try {
    await db.runAsync(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, password]
    );
    const result = await db.getFirstAsync('SELECT id, name, email FROM users WHERE email = ?', [email]);
    return result;
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed: users.email')) {
      throw new Error('This email is already registered.');
    }
    console.error("Database insert user error:", error);
    throw error;
  }
};

export const getUser = async (db, email, password) => {
  try {
    const users = await db.getAllAsync(
      'SELECT id, name, email, profile_picture FROM users WHERE email = ? AND password = ?',
      [email, password]
    );
    return users; 
  } catch (error) {
    console.error("Database get user error:", error);
    throw error;
  }
};

export const addTask = async (db, task) => {
  try {
    const { title, description, date, time, type, location, userId } = task;
    await db.runAsync(
      'INSERT INTO tasks (title, description, date, time, type, location, userId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, date, time, type, location, userId]
    );
  } catch (error) {
    console.error("Database add task error:", error);
    throw error;
  }
};

export const getTasks = async (db, userId, type) => {
  try {
    const tasks = await db.getAllAsync(
      'SELECT * FROM tasks WHERE userId = ? AND type = ?',
      [userId, type]
    );
    return tasks;
  } catch (error) {
    console.error("Database get tasks error:", error);
    throw error;
  }
};

export const getAllTasks = async (db, userId) => {
  try {
    const tasks = await db.getAllAsync(
      'SELECT * FROM tasks WHERE userId = ?',
      [userId]
    );
    return tasks;
  } catch (error) {
    console.error("Database get all tasks error:", error);
    throw error;
  }
};

export const getTasksByDate = async (db, userId, date) => {
  try {
    const tasks = await db.getAllAsync(
      'SELECT * FROM tasks WHERE userId = ? AND date = ?',
      [userId, date]
    );
    return tasks;
  } catch (error) {
    console.error("Database get tasks by date error:", error);
    throw error;
  }
};

export const getUpcomingTasks = async (db, userId, date) => {
  try {
    const tasks = await db.getAllAsync(
      'SELECT * FROM tasks WHERE userId = ? AND date > ?',
      [userId, date]
    );
    return tasks;
  } catch (error) {
    console.error("Database get upcoming tasks error:", error);
    throw error;
  }
};

export const getCompletedTasks = async (db, userId) => {
  try {
    const tasks = await db.getAllAsync(
      "SELECT * FROM tasks WHERE userId = ? AND status = 'done'",
      [userId]
    );
    return tasks;
  } catch (error) {
    console.error("Database get completed tasks error:", error);
    throw error;
  }
};

export const getMissedTasks = async (db, userId) => {
  try {
    const tasks = await db.getAllAsync(
      `SELECT * FROM tasks 
       WHERE userId = ? 
       AND status = 'pending' 
       AND type = 'Task'`,
      [userId]
    );
    return tasks;
  } catch (error) {
    console.error("Database get missed tasks error:", error);
    throw error;
  }
}

export const updateTaskStatus = async (db, taskId, status) => {
  try {
    await db.runAsync(
      'UPDATE tasks SET status = ? WHERE id = ?',
      [status, taskId]
    );
  } catch (error) {
    console.error("Database update task status error:", error);
    throw error;
  }
};

export const updateProfilePicture = async (db, userId, profilePicture) => {
  try {
    await db.runAsync(
      'UPDATE users SET profile_picture = ? WHERE id = ?',
      [profilePicture, userId]
    );
  } catch (error) {
    console.error("Database update profile picture error:", error);
    throw error;
  }
};