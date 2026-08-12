const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json());

// ======================================
// DATABASE
// ======================================

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

// ======================================
// GET CLIENT IP
// ======================================

function getClientIp(req) {
    let ip =
        req.headers["x-forwarded-for"] ||
        req.socket.remoteAddress ||
        "";

    // Si plusieurs IP sont présentes
    if (ip.includes(",")) {
        ip = ip.split(",")[0].trim();
    }

    // IPv6 localhost
    if (ip === "::1") {
        ip = "127.0.0.1";
    }

    // IPv4 avec préfixe IPv6
    if (ip.startsWith("::ffff:")) {
        ip = ip.substring(7);
    }

    return ip;
}

// ======================================
// TEST API
// ======================================

app.get("/", (req, res) => {
    res.json({
        message: "University Security API fonctionne !"
    });
});

// ======================================
// TEST DATABASE
// ======================================

app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Connexion PostgreSQL réussie !",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Erreur PostgreSQL",
            error: error.message
        });
    }
});

// ======================================
// VERIFIER ACCES PAR IP
// ======================================

app.get("/api/access-check", async (req, res) => {
    try {
        const ip = getClientIp(req);

        console.log("=================================");
        console.log("Vérification IP :", ip);
        console.log("=================================");

        const result = await pool.query(
            `
            SELECT *
            FROM blocked_ips
            WHERE ip_address = $1
            `,
            [ip]
        );

        // ==================================
        // IP BLOQUEE
        // ==================================

        if (result.rows.length > 0) {
            console.log("❌ IP BLOQUÉE :", ip);

            return res.status(403).json({
                allowed: false,
                blocked: true,
                message: "Access denied",
                ip: ip
            });
        }

        // ==================================
        // IP AUTORISEE
        // ==================================

        console.log("✅ IP AUTORISÉE :", ip);

        return res.status(200).json({
            allowed: true,
            blocked: false,
            ip: ip
        });

    } catch (error) {
        console.error("Erreur access-check :", error);

        res.status(500).json({
            allowed: false,
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// LOGIN ADMIN
// ======================================

app.post("/api/login", async (req, res) => {
    try {
        const {
            username,
            password
        } = req.body;

        const ip = getClientIp(req);

        console.log("IP détectée :", ip);

        // ==================================
        // VERIFIER IP BLOQUEE
        // ==================================

        const blocked = await pool.query(
            `
            SELECT *
            FROM blocked_ips
            WHERE ip_address = $1
            `,
            [ip]
        );

        if (blocked.rows.length > 0) {

            console.log("❌ Login refusé - IP bloquée :", ip);

            await pool.query(
                `
                INSERT INTO connections
                (ip_address, status)
                VALUES ($1, $2)
                `,
                [
                    ip,
                    "BLOCKED"
                ]
            );

            return res.status(403).json({
                allowed: false,
                blocked: true,
                message: "Cette adresse IP est bloquée.",
                ip: ip,
                status: "BLOCKED"
            });
        }

        // ==================================
        // LOGIN DEMO
        // ==================================

        if (
            username !== "admin" ||
            password !== "123"
        ) {
            return res.status(401).json({
                allowed: false,
                message: "Identifiants incorrects."
            });
        }

        // ==================================
        // ENREGISTRER CONNEXION
        // ==================================

        const result = await pool.query(
            `
            INSERT INTO connections
            (ip_address, status)
            VALUES ($1, $2)
            RETURNING *
            `,
            [
                ip,
                "ALLOWED"
            ]
        );

        return res.status(200).json({
            allowed: true,
            blocked: false,
            message: "Connexion réussie",
            ip: ip,
            status: "ALLOWED",
            connection: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// STUDENT LOGIN
// ======================================

app.post("/api/student/login", async (req, res) => {
    try {

        const {
            student_number,
            password
        } = req.body;

        // ==================================
        // VERIFICATION DES CHAMPS
        // ==================================

        if (!student_number || !password) {
            return res.status(400).json({
                message:
                    "Numéro étudiant et mot de passe obligatoires."
            });
        }

        // ==================================
        // CHERCHER ETUDIANT
        // ==================================

        const result = await pool.query(
            `
            SELECT *
            FROM users
            WHERE student_number = $1
            `,
            [student_number]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Étudiant introuvable"
            });
        }

        const user = result.rows[0];

        // ==================================
        // VERIFIER MOT DE PASSE
        // ==================================

        const passwordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordCorrect) {
            return res.status(401).json({
                message: "Mot de passe incorrect"
            });
        }

        // ==================================
        // DETECTER IP
        // ==================================

        const ip = getClientIp(req);

        console.log("IP étudiant :", ip);

        // ==================================
        // VERIFIER IP BLOQUEE
        // ==================================

        const blocked = await pool.query(
            `
            SELECT *
            FROM blocked_ips
            WHERE ip_address = $1
            `,
            [ip]
        );

        if (blocked.rows.length > 0) {

            console.log(
                "❌ Connexion étudiant bloquée :",
                ip
            );

            // Enregistrer tentative bloquée
            await pool.query(
                `
                INSERT INTO connections
                (user_id, ip_address, user_agent, status)
                VALUES ($1, $2, $3, 'BLOCKED')
                `,
                [
                    user.id,
                    ip,
                    req.headers["user-agent"] || ""
                ]
            );

            return res.status(403).json({
                allowed: false,
                blocked: true,
                message: "Cette adresse IP est bloquée.",
                ip: ip,
                status: "BLOCKED"
            });
        }

        // ==================================
        // ENREGISTRER CONNEXION AUTORISEE
        // ==================================

        const connection = await pool.query(
            `
            INSERT INTO connections
            (user_id, ip_address, user_agent, status)
            VALUES ($1, $2, $3, 'ALLOWED')
            RETURNING *
            `,
            [
                user.id,
                ip,
                req.headers["user-agent"] || ""
            ]
        );

        // ==================================
        // REPONSE
        // ==================================

        return res.status(200).json({
            allowed: true,
            blocked: false,

            message: "Connexion réussie",

            user: {
                id: user.id,
                student_number: user.student_number,
                name: user.name,
                email: user.email
            },

            ip: ip,

            status: "ALLOWED",

            connection: connection.rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// GET CONNECTIONS
// ======================================

app.get("/api/connections", async (req, res) => {
    try {

        const result = await pool.query(
            `
            SELECT
                c.*,
                u.student_number,
                u.name,
                u.email
            FROM connections c
            LEFT JOIN users u
                ON c.user_id = u.id
            ORDER BY c.created_at DESC
            `
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// GET BLOCKED IPS
// ======================================

app.get("/api/blocked-ips", async (req, res) => {
    try {

        const result = await pool.query(
            `
            SELECT *
            FROM blocked_ips
            ORDER BY created_at DESC
            `
        );

        res.json(result.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// BLOCK IP
// ======================================

app.post("/api/block", async (req, res) => {
    try {

        const {
            ip,
            reason
        } = req.body;

        if (!ip) {
            return res.status(400).json({
                message: "IP obligatoire"
            });
        }

        const result = await pool.query(
            `
            INSERT INTO blocked_ips
            (ip_address, reason)
            VALUES ($1, $2)

            ON CONFLICT (ip_address)
            DO NOTHING

            RETURNING *
            `,
            [
                ip,
                reason || "Bloquée depuis le dashboard"
            ]
        );

        console.log("🚫 IP bloquée :", ip);

        res.json({
            message: "IP bloquée",
            ip: ip,
            data: result.rows[0] || null
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// UNBLOCK IP
// ======================================

app.delete("/api/block/:ip", async (req, res) => {
    try {

        const ip = req.params.ip;

        await pool.query(
            `
            DELETE FROM blocked_ips
            WHERE ip_address = $1
            `,
            [ip]
        );

        console.log("🔓 IP débloquée :", ip);

        res.json({
            message: "IP débloquée",
            ip: ip
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur serveur",
            error: error.message
        });
    }
});

// ======================================
// CREATE TEST STUDENT
// ======================================

app.post("/api/setup/student", async (req, res) => {
    try {

        const passwordHash = await bcrypt.hash(
            "123",
            10
        );

        const result = await pool.query(
            `
            INSERT INTO users
            (
                student_number,
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3, $4)

            ON CONFLICT (student_number)
            DO NOTHING

            RETURNING
                id,
                student_number,
                name,
                email
            `,
            [
                "20260001",
                "Ahmed",
                "ahmed@university.com",
                passwordHash
            ]
        );

        res.json({
            message: "Étudiant créé",
            user: result.rows[0] || null
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Erreur création étudiant",
            error: error.message
        });
    }
});

// ======================================
// CREER UN NOUVEL ETUDIANT
// ======================================

app.post("/api/admin/students", async (req, res) => {
    try {

        const {
            student_number,
            name,
            email,
            password
        } = req.body;

        // ==================================
        // VERIFIER LES CHAMPS
        // ==================================

        if (
            !student_number ||
            !name ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                message:
                    "Tous les champs sont obligatoires."
            });
        }

        // ==================================
        // VERIFIER EXISTENCE
        // ==================================

        const existing = await pool.query(
            `
            SELECT id
            FROM users
            WHERE student_number = $1
               OR email = $2
            `,
            [
                student_number,
                email
            ]
        );

        if (existing.rows.length > 0) {
            return res.status(409).json({
                message:
                    "Un étudiant avec ce numéro ou cet email existe déjà."
            });
        }

        // ==================================
        // CHIFFRER MOT DE PASSE
        // ==================================

        const passwordHash = await bcrypt.hash(
            password,
            10
        );

        // ==================================
        // CREER ETUDIANT
        // ==================================

        const result = await pool.query(
            `
            INSERT INTO users
            (
                student_number,
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3, $4)

            RETURNING
                id,
                student_number,
                name,
                email
            `,
            [
                student_number,
                name,
                email,
                passwordHash
            ]
        );

        res.status(201).json({
            message:
                "Étudiant créé avec succès.",
            student:
                result.rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message:
                "Erreur création étudiant.",
            error:
                error.message
        });
    }
});

// ======================================
// 404 API
// ======================================

app.use("/api", (req, res) => {

    res.status(404).json({
        message: "Route API introuvable",
        method: req.method,
        path: req.originalUrl
    });

});

// ======================================
// 404 GENERAL
// ======================================

app.use((req, res) => {

    res.status(404).json({
        message: "Page introuvable",
        path: req.originalUrl
    });

});

// ======================================
// ERROR HANDLER
// ======================================

app.use((err, req, res, next) => {

    console.error("Erreur globale :", err);

    res.status(500).json({
        message: "Erreur interne du serveur"
    });

});

// ======================================
// SERVER
// ======================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log("");
    console.log("======================================");
    console.log(" University Security API");
    console.log("======================================");
    console.log(` Serveur : http://localhost:${PORT}`);
    console.log(` API     : http://localhost:${PORT}/api`);
    console.log("======================================");
    console.log("");

});