import "dotenv/config";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";

const now = Date.now();
const minsAgo = (m) => new Date(now - m * 60 * 1000);

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      Intervention.deleteMany({}),
      Site.deleteMany({}),
      Secteur.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [client1, client2, tech1, tech2] = await User.create([
      {
        nom: "Youssef Client",
        email: "client1@geoassist.ma",
        password: "password123",
        role: "client",
      },
      {
        nom: "Salma Client",
        email: "client2@geoassist.ma",
        password: "password123",
        role: "client",
      },
      {
        nom: "Karim Tech",
        email: "tech1@geoassist.ma",
        password: "password123",
        role: "technicien",
        disponible: true,
        location: { type: "Point", coordinates: [-7.5898, 33.5731] },
        positionUpdatedAt: new Date(),
      },
      {
        nom: "Nadia Tech",
        email: "tech2@geoassist.ma",
        password: "password123",
        role: "technicien",
        disponible: false,
        location: { type: "Point", coordinates: [-7.6100, 33.5800] },
        positionUpdatedAt: new Date(),
      },
    ]);

    const [elec, clim, plomb] = await Secteur.create([
      { code: "ELEC", libelle: "Électricité industrielle", actif: true },
      { code: "CLIM", libelle: "Climatisation & Froid", actif: true },
      { code: "PLOMB", libelle: "Plomberie & Fluides", actif: false },
    ]);

    const [site1, site2, site3, site4, site5, site6] = await Site.create([
      {
        nom: "Entrepôt Casa Port",
        adresse: "Bd des Almohades, Casablanca",
        client: client1._id,
        secteur: elec._id,
        location: { type: "Point", coordinates: [-7.6167, 33.5992] },
      },
      {
        nom: "Agence Maarif",
        adresse: "Rue Jura, Maarif, Casablanca",
        client: client1._id,
        secteur: clim._id,
        location: { type: "Point", coordinates: [-7.6326, 33.5782] },
      },
      {
        nom: "Complexe Ain Diab",
        adresse: "Corniche Ain Diab, Casablanca",
        client: client1._id,
        secteur: plomb._id,
        location: { type: "Point", coordinates: [-7.6730, 33.5950] },
      },
      {
        nom: "Usine Bouskoura",
        adresse: "Zone Industrielle Bouskoura",
        client: client1._id,
        secteur: elec._id,
        location: { type: "Point", coordinates: [-7.6480, 33.4490] },
      },
      {
        nom: "Dépôt Mohammedia",
        adresse: "Route Côtière, Mohammedia",
        client: client2._id,
        secteur: clim._id,
        location: { type: "Point", coordinates: [-7.3830, 33.6860] },
      },
      {
        nom: "Siège Rabat Agdal",
        adresse: "Av. Fal Ould Oumeir, Rabat",
        client: client2._id,
        secteur: elec._id,
        location: { type: "Point", coordinates: [-6.8498, 33.9716] },
      },
    ]);

    await Intervention.create([
      {
        titre: "Coupure tableau principal",
        description: "Disjoncteur général déclenché au niveau du quai B.",
        client: client1._id,
        site: site1._id,
        secteur: site1.secteur,
        location: site1.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(45) }],
        createdAt: minsAgo(45),
      },
      {
        titre: "Panne groupe froid",
        description: "Température en hausse dans la salle serveur.",
        client: client1._id,
        site: site2._id,
        secteur: site2.secteur,
        location: site2.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(30) }],
        createdAt: minsAgo(30),
      },
      {
        titre: "Fuite canalisation sous-sol",
        description: "Pression d'eau anormalement basse.",
        client: client1._id,
        site: site3._id,
        secteur: site3.secteur,
        location: site3.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(25) }],
        createdAt: minsAgo(25),
      },
      {
        titre: "Surtension ligne montage",
        description: "Arrêt de la chaîne 2 suite à variation de tension.",
        client: client1._id,
        site: site4._id,
        secteur: site4.secteur,
        location: site4.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(20) }],
        createdAt: minsAgo(20),
      },
      {
        titre: "Climatiseur central bruyant",
        description: "Vibrations fortes sur le bloc extérieur.",
        client: client2._id,
        site: site5._id,
        secteur: site5.secteur,
        location: site5.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client2._id, date: minsAgo(15) }],
        createdAt: minsAgo(15),
      },
      {
        titre: "Onduleur HS Rabat",
        description: "Intervention lointaine (> 50 km) pour tester le rayon max.",
        client: client2._id,
        site: site6._id,
        secteur: site6.secteur,
        location: site6.location,
        statut: "a_prendre_en_charge",
        historique: [{ statut: "a_prendre_en_charge", auteur: client2._id, date: minsAgo(10) }],
        createdAt: minsAgo(10),
      },
      {
        titre: "Éclairage parking défaillant",
        description: "Plusieurs projecteurs éteints côté nord.",
        client: client2._id,
        site: site5._id,
        secteur: site5.secteur,
        technicien: tech2._id,
        location: site5.location,
        statut: "affectee",
        historique: [
          { statut: "a_prendre_en_charge", auteur: client2._id, date: minsAgo(120) },
          { statut: "affectee", auteur: tech2._id, date: minsAgo(100) },
        ],
        createdAt: minsAgo(120),
      },
      {
        titre: "Recharge fluide frigorigène",
        description: "Perte de rendement sur unité 3.",
        client: client1._id,
        site: site2._id,
        secteur: site2.secteur,
        technicien: tech2._id,
        location: site2.location,
        statut: "en_cours",
        historique: [
          { statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(180) },
          { statut: "affectee", auteur: tech2._id, date: minsAgo(160) },
          { statut: "en_cours", auteur: tech2._id, date: minsAgo(140) },
        ],
        notes: [{ texte: "Diagnostic en cours sur le compresseur.", auteur: tech2._id, date: minsAgo(130) }],
        createdAt: minsAgo(180),
      },
      {
        titre: "Remplacement fusible HT",
        description: "Fusible grillé sur cellule 1.",
        client: client1._id,
        site: site1._id,
        secteur: site1.secteur,
        technicien: tech1._id,
        location: site1.location,
        statut: "terminee",
        historique: [
          { statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(300) },
          { statut: "affectee", auteur: tech1._id, date: minsAgo(290) },
          { statut: "en_cours", auteur: tech1._id, date: minsAgo(280) },
          { statut: "terminee", auteur: tech1._id, date: minsAgo(270) },
        ],
        notes: [{ texte: "Fusible remplacé et test OK.", auteur: tech1._id, date: minsAgo(271) }],
        createdAt: minsAgo(300),
        closedAt: minsAgo(270),
      },
      {
        titre: "Réparation variateur vitesse",
        description: "Défaut surcharge moteur convoyeur.",
        client: client1._id,
        site: site4._id,
        secteur: site4.secteur,
        technicien: tech1._id,
        location: site4.location,
        statut: "terminee",
        historique: [
          { statut: "a_prendre_en_charge", auteur: client1._id, date: minsAgo(500) },
          { statut: "affectee", auteur: tech1._id, date: minsAgo(470) },
          { statut: "en_cours", auteur: tech1._id, date: minsAgo(450) },
          { statut: "terminee", auteur: tech1._id, date: minsAgo(410) },
        ],
        notes: [{ texte: "Paramétrage variateur effectué.", auteur: tech1._id, date: minsAgo(412) }],
        createdAt: minsAgo(500),
        closedAt: minsAgo(410),
      },
    ]);

    console.log("Seed GeoAssist terminé avec succès !");
    console.log("Comptes : client1@geoassist.ma / client2@geoassist.ma / tech1@geoassist.ma / tech2@geoassist.ma (mdp: password123)");
    process.exit(0);
  } catch (error) {
    console.error("Erreur lors du seed :", error);
    process.exit(1);
  }
};

seed();
