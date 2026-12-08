import mongoose from "mongoose";
import { validateCoordinates } from "../utils/geoValidator.js";

const historiqueSchema = new mongoose.Schema(
  {
    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      required: true,
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, "La note doit contenir au moins 1 caractère"],
      maxlength: [1000, "La note ne peut pas dépasser 1000 caractères"],
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre est obligatoire"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "La description est obligatoire"],
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: validateCoordinates,
          message: "Coordonnées GeoJSON invalides",
        },
      },
    },
    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      default: "a_prendre_en_charge",
    },
    historique: {
      type: [historiqueSchema],
      default: [],
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

interventionSchema.index({ location: "2dsphere" });

export default mongoose.model("Intervention", interventionSchema);