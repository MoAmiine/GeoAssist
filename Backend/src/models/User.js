import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ["client", "technicien"],
        required: true
    },
    disponible: {
        type: Boolean,
        default: false
    },
    location: {
        type: { type: String, enum: ["Point"] }, 
        coordinates: [Number]
    },
    positionUpdatedAt: {
        type: Date,
        default: null
    }
})

userSchema.pre("save", async function() {
    if(!this.isModified("password")) return
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.compare = async function(userPassword) {
    return bcrypt.compare(userPassword, this.password)
}

export default mongoose.model("User", userSchema)