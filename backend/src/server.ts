import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({
    message: "Le serveur fonctionne"
  });
});

app.post("/api/analyze", (request, response) => {
  const { prompt } = request.body;

  if (typeof prompt !== "string" || prompt.trim() === "") {
    response.status(400).json({
      message: "Le prompt doit être un texte non vide.",
    });

    return;
  }

  const originalPrompt = prompt.trim()
  const reformulatedPrompt = `Créer un site web correspondant à la demande suivante : ${originalPrompt}`

  response.json({
    message: "Analyse terminé.",
    analysis :{
      originalPrompt : originalPrompt,
      reformulatedPrompt: reformulatedPrompt,}
  });
});

app.post("/api/check", (request, response) => {
  const {prompt}  = request.body;
    if (typeof prompt !== "string" || prompt.trim() === "") {
    response.status(400).json({
      message: "Le prompt doit être un texte non vide.",
    });
    return;
  }

    response.json({
      message: "Vérification terminée.",
      feasibility:{ 
        status: "feasible",
        reason: "La demande peut être réalisée sous forme de site statique.",
        simplifications: []}
    })
})

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});