import mongoose from "mongoose";
import { validateCoordinates } from "../utils/geoValidator.js";

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom du site est obligatoire"],
      trim: true,
    },
    adresse: {
      type: String,
      required: [true, "L'adresse du site est obligatoire"],
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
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
  },
  { timestamps: true }
);

export default mongoose.model("Site", siteSchema);