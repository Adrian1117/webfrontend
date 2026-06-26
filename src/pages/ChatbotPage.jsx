import { useState, useRef, useEffect } from 'react';
import { chatbotService } from '../services/dashboardService';
import { extraerMensajeError } from '../services/api';
import { IconSend } from '../components/Icons';

export default function ChatbotPage() {
  const [mensajes, setMensajes] = useState([
    { autor: 'bot', texto: 'Hola, bienvenido al centro odontológico. Puedo ayudarte a agendar una cita, consultar horarios, o responder preguntas frecuentes. ¿En qué te puedo ayudar?' },
  ]);
  const [input, setInput] = useState('');
  const [enviando, setEnviando] = useState(false);
  const ventanaRef = useRef(null);

  useEffect(() => {
    ventanaRef.current?.scrollTo({ top: ventanaRef.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes, enviando]);

  async function enviarMensaje(e) {
    e.preventDefault();
    const texto = input.trim();
    if (!texto || enviando) return;

    setMensajes((prev) => [...prev, { autor: 'user', texto }]);
    setInput('');
    setEnviando(true);

    try {
      const { data } = await chatbotService.enviarMensaje(texto);
      setMensajes((prev) => [...prev, { autor: 'bot', texto: data.respuesta }]);
    } catch (err) {
      setMensajes((prev) => [...prev, { autor: 'bot', texto: `No pude procesar tu mensaje: ${extraerMensajeError(err)}` }]);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">Atención al paciente</div>
        <h1 className="page-title">Asistente virtual</h1>
        <p className="page-subtitle">Pregunta por horarios, precios, o agenda una cita conversando.</p>
      </div>

      <div className="chat-shell">
        <div className="chat-window" ref={ventanaRef}>
          {mensajes.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.autor}`}>
              {m.texto}
            </div>
          ))}
          {enviando && (
            <div className="chat-bubble bot">
              <span className="loading-dots"><span /><span /><span /></span>
            </div>
          )}
        </div>

        <form className="chat-input-row" onSubmit={enviarMensaje}>
          <input
            type="text"
            placeholder="Escribe un mensaje… por ejemplo: quiero agendar una cita"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-primary" disabled={enviando || !input.trim()}>
            <IconSend />
          </button>
        </form>
      </div>
    </div>
  );
}
