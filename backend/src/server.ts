import express from "express";
import cors from "cors";
import { Resend } from "resend";
import { pool } from "./db.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken"

dotenv.config();
console.log("CONTACT:", process.env.CONTACT_RECEIVER_EMAIL);
//console.log("ADMIN_USERNAME:", process.env.ADMIN_USERNAME);
//console.log("ADMIN_PASSWORD:", process.env.ADMIN_PASSWORD);

const resend = new Resend(process.env.RESEND_API_KEY);

const PORT = Number(process.env.PORT) || 3002;

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req,res) => {
    res.send("Hello from backend")
})

app.get("/db-test", async(req, res) => {
    const result = await pool.query("SELECT * FROM events");
    res.json(result.rows);
})

app.get("/api/events", async(req,res) => {
    const result = await pool.query(`
            SELECT
            id,
            name,
            date,
            time,
            location,
            image_url
            FROM events
            ORDER BY id
            
        `)
    res.json(result.rows);
    
})

//CREATE EVENT
app.post("/api/events", authenticateAdmin, async(req,res) => {
    const {name, date, time, location, image_url} = req.body;

    //validation later
    const errors:string[] = [];

    //Name validation
    if(typeof name !== "string" || !name.trim()){
        errors.push("Name is required")
    }

    //Date validation
    const validDateFormat =
        typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
        new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;

    if (!validDateFormat) {
        errors.push("Date must be a valid date in YYYY-MM-DD format");
    }
    else{
        const today = new Date();
            today.setHours(0, 0, 0, 0);

            const eventDate = new Date(`${date}T00:00:00`);

            if (eventDate < today) {
                errors.push("Event date cannot be in the past");
            }
    }

    //Time validation
    if (
        typeof time !== "string" ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
        errors.push("Start time must be valid (HH:mm)");
    }

    //Location validation
    if (typeof location !=="string" || !location.trim()){
        errors.push("Location is required")
    }

    //Return validation errors
    if (errors.length > 0){
        res.status(400).json({errors});
        return;
    }


    const result = await pool.query(
        `
        INSERT INTO events (name, date, time, location, image_url)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [name, date, time, location, image_url]
    )

    res.status(201).json(result.rows[0]);
})

app.get("/api/events/:id", async(req, res) => {
    const id = Number(req.params.id)
    const result = await pool.query(
        `
        SELECT * 
        FROM events
        WHERE id = $1
        `,
        [id]
    )

    if(result.rows.length === 0){
        res.status(404).json({
            error: "Event not found"
        })
        return;
    }

    res.json(result.rows[0]);
})

//POST for Contact page
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        console.log(
    "CONTACT_RECEIVER_EMAIL:",
    JSON.stringify(process.env.CONTACT_RECEIVER_EMAIL)
);

        const { data, error } = await resend.emails.send({
            from: "Gauri & Sankalpananda <onboarding@resend.dev>",
            to: [process.env.CONTACT_RECEIVER_EMAIL!],
            replyTo: email,
            subject: subject || "New contact form message",
            text: `
                Name: ${name}
                Email: ${email}

                Message:
                ${message}
            `,
        });

        if (error) {
            console.error("Resend error:", error);

            res.status(500).json({
                message: "Failed to send email."
            });

            return;
        }

        console.log("Email sent:", data);

        res.status(200).json({
            message: "Message sent successfully."
        });

    } catch (error) {
        console.error("Contact API error:", error);

        res.status(500).json({
            message: "Something went wrong."
        });
    }
});
//EMAIL for specific event 
app.post("/api/event-interests", async(req, res) => {
    const {event_id, name, email, phone, message} = req.body;

    const result = await pool.query(
        `
            INSERT INTO event_interests(
                event_id,
                name,
                email,
                phone,
                message
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `,
        [event_id, name, email, phone, message]
    );

    //This is just needed to get the event's_id details like name
    //so now we can use event's name in the email
    const eventResult = await pool.query(
        `
            SELECT name, date, time, location
            FROM events
            WHERE id = $1
        `,
        [event_id]
    );
    const event = eventResult.rows[0]
    
    console.log("Event result:", eventResult);
    console.log("Event:", event);

    console.log("Sending email for event:", event.name);
    //Email logic
    const { data, error } = await resend.emails.send({
        from: "onboarding@resend.dev",
        to: "nestorastheo@gmail.com",
        subject: `New interest from ${name}`,
        html: `
            <h2>New Event Interest</h2>

            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
            <p><strong>Message:</strong> ${message || "No message"}</p>

            <p><strong>Interested for :</strong> ${event.name}</p>
        `
    });

    if (error) {
        console.error("Resend error:", error);

        res.status(500).json({
            message: "Interest saved, but email notification failed"
        });

        return;
    }

    console.log("Email sent:", data);

    res.status(201).json(result.rows[0])
})

//Edit - PATCH
app.patch("/api/events/:id", authenticateAdmin, async (req, res) => {
    const id = Number(req.params.id);

    const { name, date, time, location, image_url } = req.body;

    const fields = {
        name,
        date,
        time,
        location,
        image_url
    };

    const updates = Object.entries(fields).filter(
        ([_, value]) => value !== undefined
    );

    if (updates.length === 0) {
        res.status(400).json({
            errors: ["No fields provided for update"]
        });
        return;
    }

    const setClause = updates
        .map(([field], index) => `${field} = $${index + 1}`)
        .join(", ");

    const values = updates.map(([, value]) => value);
    values.push(id);

    const result = await pool.query(
        `
        UPDATE events
        SET ${setClause}
        WHERE id = $${values.length}
        RETURNING *
        `,
        values
    );

    if (result.rows.length === 0) {
        res.status(404).json({
            errors: ["Event not found"]
        });
        return;
    }

    res.json(result.rows[0]);
});

import { authenticateAdmin } from "./middleware/authMiddleware.js";
//authenticateAdmin will protect the delete route if its not an admin
//DELETE
app.delete
    ("/api/events/:id",
     authenticateAdmin,
     async (req, res) => {
        const id = Number(req.params.id);

        const result = await pool.query(
            `
            DELETE FROM events
            WHERE id = $1
            RETURNING *
            `,
            [id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({
                errors: ["Event not found"]
            });
            return;
        }

        res.json({
            message: "Event deleted successfully",
            event: result.rows[0]
        });
});

//ADMIN
app.post("/api/admin/login", async (req, res) => {
    const {username, password} = req.body;
    
    if(
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        res.status(401).json({
            error: "Invalid credentials"
        })
        return;
    }

    //jwt.sign() creates a JWT token.
    const token = jwt.sign(
        {username},
        process.env.JWT_SECRET!,
        { expiresIn: "8h"}
    );

    res.json({
        message: "Login endpoint works",
        token
    })
})

//Protected endpoint to check if token is expired or not
app.get("/api/admin/verify", authenticateAdmin, (req,res) => {
    res.json({ authenticated: true})
})

/*
app.listen(3002, () => {
    console.log("Backend running on http://localhost:3002");
});
*/
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});