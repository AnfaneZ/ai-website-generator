import { useState } from "react";
import "./App.css";

type Analysis = {         
  originalPrompt : string,
  reformulatedPrompt: string} 

type Feasibility = { 
  status: string;
  reason: string;
  simplifications: string[]
}

function App() {
  const [prompt, setPrompt] = useState("");
  const [submittedPrompt, setSubmittedPrompt] = useState("");
  const [serverMessage, setServerMessage] = useState("");
  const [serverResponse, setServerResponse] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [editedPrompt, setEditedPrompt] = useState("");
  const [validatedPrompt, setValidatedPrompt] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [feasibility, setFeasibility] = useState<Feasibility | null>(null);
  const [feasibilityError, setFeasibilityError] = useState<string| null>(null);

  
  async function checkServer() {
    try {
      setServerMessage("Connexion au serveur...");

      const response = await fetch(
        "http://localhost:3000/api/health",
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
      }

      const data: { message: string } = await response.json();

      setServerMessage(data.message);
    } catch (error) {
      console.error(error);
      setServerMessage("Impossible de contacter le serveur");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidatedPrompt(null); 
    setValidationError(null);
    setFeasibilityError(null);
    setFeasibility(null);
    try
    {
    const result = await fetch("http://localhost:3000/api/analyze",{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body : JSON.stringify({ prompt })
    })

    const response: {
      message: string;
      analysis : Analysis;
    } = await result.json();    


    if(!result.ok)
      {
        setServerMessage(response.message);
        return;
      }
      
    setAnalysis(response.analysis);
    setEditedPrompt(response.analysis.reformulatedPrompt);
    setServerResponse(response.message);
    setSubmittedPrompt(prompt);
  
    }
    catch (erreur)
    {
      console.log(erreur)
      setServerResponse("Impossible d'avoir de réponse du serveur")
    }
}

  function handleValidatePrompt()
  {
    setFeasibilityError(null);

    if(editedPrompt.trim() === "")
      {
        setValidationError("Le champ ne doit pas être vide");
        return;
      }
    setValidatedPrompt(editedPrompt.trim())
  }

  async function handleCheckFeasibility() {
    setFeasibilityError(null);
    setFeasibility(null);

    if(validatedPrompt === null)
      {
        setFeasibilityError("Aucun prompt n'a été validé")
        return;
      }
    
    try
    {
      const result = await fetch("http://localhost:3000/api/check", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body : JSON.stringify({ prompt : validatedPrompt })
      })

      const response : {
        message : string;
        feasibility : Feasibility} = await result.json();

      if(!result.ok)
        {
          setFeasibilityError(response.message)
          return;
        }
      
      setFeasibility(response.feasibility);
    }
    catch (erreur)
    {
      console.log(erreur)
      setFeasibilityError("Impossible d'avoir de réponse du serveur")
    }
  }

  return (
    <div>
      <h1>Générateur de sites web</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value) }
          placeholder="Décris le site que tu souhaites créer"
        />

        <button type="submit">Générer</button>
      </form>
        <div>
          Le nombre de caractère est : {prompt.length} 
        </div>


      {submittedPrompt && (
        <p>Demande envoyée : {submittedPrompt}</p>
      )}

      <button type="button" onClick={checkServer}>recevoir le message</button>
      
      {serverMessage && ( <p> {serverMessage}</p>)}
      {serverResponse && ( <p> {serverResponse}</p> )}
      {analysis && ( <p> {analysis.originalPrompt}</p> )}


      {analysis && ( 
      <textarea 
        value={editedPrompt}
        onChange={(event) => {setEditedPrompt(event.target.value);   
          setValidatedPrompt(null);
          setValidationError(null);
          setFeasibility(null);
          setFeasibilityError(null)}}
         
      />
       )}
      {analysis && (<button type="button" onClick={handleValidatePrompt}> Valider la reformulation </button>)}
      {validatedPrompt && (<p> La reformulation est : {validatedPrompt} </p>)}
      {validationError && (<p> {validationError} </p>)}
      {validatedPrompt && (<button type="button" onClick={handleCheckFeasibility}> Vérifier la faisabilité</button>)}
      {feasibility && (<div><p> Statut : {feasibility.status} </p>
                      <p> raison : {feasibility.reason} </p></div>)}
      {feasibilityError && (<p>{feasibilityError}</p>)}
    </div>
  );
}
export default App;