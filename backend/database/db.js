const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'qrgen.db');

let db = null;

const init = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error al conectar con la base de datos:', err);
        reject(err);
        return;
      }
      console.log('Conectado a la base de datos SQLite');
      createTables().then(resolve).catch(reject);
    });
  });
};

const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tabla de usuarios
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) {
          reject(err);
          return;
        }
      });

      // Tabla de QR generados
      db.run(`CREATE TABLE IF NOT EXISTS qr_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        data TEXT NOT NULL,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`, (err) => {
        if (err) {
          reject(err);
          return;
        }
      });

      // Crear usuario admin por defecto
      createDefaultAdmin().then(resolve).catch(reject);
    });
  });
};

const createDefaultAdmin = async () => {
  return new Promise((resolve, reject) => {
    const defaultEmail = 'admin@qrgen.com';
    const defaultPassword = 'admin123';
    
    db.get('SELECT * FROM users WHERE email = ?', [defaultEmail], async (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (!row) {
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        db.run(
          'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
          [defaultEmail, hashedPassword, 'admin'],
          (err) => {
            if (err) {
              reject(err);
              return;
            }
            console.log('Usuario admin creado: admin@qrgen.com / admin123');
            resolve();
          }
        );
      } else {
        resolve();
      }
    });
  });
};

const getDb = () => {
  if (!db) {
    throw new Error('Base de datos no inicializada');
  }
  return db;
};

const close = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error al cerrar la base de datos:', err);
      } else {
        console.log('Conexión a la base de datos cerrada');
      }
    });
  }
};

module.exports = {
  init,
  getDb,
  close
};

