import express from "express";
import cors from "cors";
import { stringify } from "node:querystring";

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

  const normalizedPrompt = prompt.trim().toLowerCase();
  let status = "feasible";
  let reason = "La demande peut être réalisée sous forme de site statique." ;
  const simplifications : string[] = [];



  if(normalizedPrompt.includes("application mobile"))
    {
      status="out_of_scope"
      reason="Le MVP génère des sites web statiques, pas des applications mobiles"
    }

  else if(normalizedPrompt.length<20)
    {
      status="incomplete"
      reason="La demande manque de détail"
    }


  else if(normalizedPrompt.includes("paiement") || normalizedPrompt.includes("connexion") || normalizedPrompt.includes("base de données"))
    {
      status="feasible_with_simplifications"
      reason="La demande peut être simplifiée"
      simplifications.push("Remplacer les fonctionnalités serveur par une démonstration statique dans le MVP.")
    }

    response.json({
      message: "Vérification terminée.",
      feasibility:{ 
        status: status,
        reason: reason,
        simplifications : simplifications}
    })
})

app.post("/api/specification", (request,response) => {
  const {prompt} = request.body;
  if (typeof prompt !== "string" || prompt.trim() === "") {
    response.status(400).json({
      message: "Le prompt doit être un texte non vide.",
    });
    return;
  }
  
  const cleanPrompt=prompt.trim();

  response.json({
    "message": "Spécification créée.",
    "specification": {
      "title": "Site web généré",
      "summary": cleanPrompt,
      "pages": ["Accueil"],
      "style": "Moderne et responsive",
      "features": ["Navigation", "Section principale"]
    }
  })
})

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});