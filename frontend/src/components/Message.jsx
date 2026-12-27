// Affiche un message d'erreur ou de succès (rien si le texte est vide)
function Message({ type, text }) {
  if (!text) return null;
  return <p className={`message ${type}`}>{text}</p>;
}

export default Message;
