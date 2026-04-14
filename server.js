const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

/* ---------- DATABASE ---------- */
mongoose.connect('mongodb://127.0.0.1:27017/patientDB')
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

/* ---------- SCHEMA ---------- */
const PatientSchema = new mongoose.Schema({
    patientId: String,
    firstName: String,
    lastName: String,
    dob: String,
    gender: String,
    mobile: String,
    aadhaar: String,
    state: String,
    pincode: String,
    address: String
});

const Patient = mongoose.model("Patient", PatientSchema);

/* ---------- ADD ---------- */
app.post('/add', async (req, res) => {
    try {
        const count = await Patient.countDocuments();

        const newPatient = new Patient({
            ...req.body,
            patientId: "PT-" + (1001 + count)
        });

        await newPatient.save();
        res.json({ message: "Patient added" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

/* ---------- GET ALL ---------- */
app.get('/patients', async (req, res) => {
    const data = await Patient.find();
    res.json(data);
});

/* ---------- SEARCH ---------- */
app.get('/search/:text', async (req, res) => {
    const text = req.params.text;

    const data = await Patient.find({
        $or: [
            { firstName: { $regex: text, $options: 'i' } },
            { lastName: { $regex: text, $options: 'i' } },
            { mobile: { $regex: text } },
            { state: { $regex: text, $options: 'i' } },
            { patientId: { $regex: text, $options: 'i' } }
        ]
    });

    res.json(data);
});

/* ---------- UPDATE ---------- */
app.put('/update/:id', async (req, res) => {
    await Patient.findByIdAndUpdate(req.params.id, req.body);
    res.send("Updated");
});

/* ---------- DELETE ---------- */
app.delete('/delete/:id', async (req, res) => {
    await Patient.findByIdAndDelete(req.params.id);
    res.send("Deleted");
});

/* ---------- SERVER ---------- */
app.listen(5000, () => console.log("Server running on port 5000"));