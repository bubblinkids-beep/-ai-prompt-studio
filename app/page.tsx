app/page.tsx
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Send, Image as ImageIcon, Copy, Mic, MicOff, Volume2 } from "lucide-react";

export default function AI_Video_Image_Prompt_Studio() {
  const [mode, setMode] = useState("video");
  const [videoType, setVideoType] = useState("gerado do zero");
  const [engine, setEngine] = useState("Nano Banana");

  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Descreva o vídeo ou imagem desejada. Quanto mais detalhes sobre ambiente, personagens e emoção, melhor será o resultado.",
    },
  ]);

  const [input, setInput] = useState("");
  const [generatedPrompt, setGeneratedPrompt] = useState("");

  const [isRecording, setIsRecording] = useState(false);

  const recognitionRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };

    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
  }, []);

  function toggleVoiceInput() {
    if (!recognitionRef.current) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  }

  function speak(text) {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = 1;
    speechSynthesis.speak(utterance);
  }

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setImageName(file.name);
  }

  function buildPrompt(userText) {
    const intro =
      mode === "video"
        ? `Vídeo cinematográfico de aproximadamente 20 segundos gerado para o motor ${engine}, no modo ${videoType}` +
          (videoType === "image-to-video" && imageName
            ? ` utilizando como base visual a imagem enviada chamada ${imageName}.`
            : ".")
        : `Imagem cinematográfica gerada para o motor ${engine}.`;

    const description = `Descrição detalhada da cena solicitada: ${userText}.`;

    const cinematicRules =
      "Ambiente rico em detalhes, iluminação coerente, personagens com expressões naturais e integração convincente ao cenário. Movimentos e enquadramentos devem valorizar emoção e narrativa, garantindo continuidade visual e realismo em texturas, roupas e superfícies.";

    const brandingRule =
      "Caso exista marca ou canal, inserir identidade visual de forma discreta dentro da cena sem quebrar a imersão.";

    return [intro, description, cinematicRules, brandingRule].join(" ");
  }

  function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    const prompt = buildPrompt(input);

    const assistantMsg = {
      role: "assistant",
      content:
        mode === "video"
          ? "Prompt cinematográfico de vídeo criado com sucesso."
          : "Prompt de imagem criado com sucesso.",
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setGeneratedPrompt(prompt);

    speak("Prompt criado com sucesso");

    setInput("");
  }

  function copyPrompt() {
    navigator.clipboard.writeText(generatedPrompt);
  }

  return (
    <div className="min-h-screen p-6 bg-background grid gap-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold"
      >
        AI Prompt Studio
      </motion.h1>

      <Tabs defaultValue="video" onValueChange={setMode}>
        <TabsList>
          <TabsTrigger value="video">Vídeo IA.
          </TabsTrigger>
          <TabsTrigger value="image">Imagem IA.
          </TabsTrigger>
        </TabsList>

        <TabsContent value="video" />
        <TabsContent value="image" />
      </Tabs>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg flex flex-col">
          <CardContent className="p-4 flex flex-col gap-4 h-[70vh]">
            <h2 className="font-semibold text-lg">
              Chat de criação com IA
            </h2>

            <Select onValueChange={setEngine} defaultValue={engine}>
              <SelectTrigger>
                <SelectValue placeholder="Motor de geração" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Nano Banana">Nano Banana</SelectItem>
                <SelectItem value="Veo 3">Veo 3</SelectItem>
                <SelectItem value="Gen-4">Gen-4</SelectItem>
              </SelectContent>
            </Select>

            {mode === "video" && (
              <>
                <Select
                  onValueChange={setVideoType}
                  defaultValue={videoType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo de vídeo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gerado do zero">
                      Gerado do zero
                    </SelectItem>
                    <SelectItem value="image-to-video">
                      Image-to-video
                    </SelectItem>
                  </SelectContent>
                </Select>

                {videoType === "image-to-video" && (
                  <div className="grid gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <ImageIcon size={16} /> Usar imagem base
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="preview"
                        className="rounded-xl max-h-40 object-cover"
                      />
                    )}
                  </div>
                )}
              </>
            )}

            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl text-sm max-w-[85%] ${
                    msg.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {msg.content}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Descreva cena, estilo, emoção..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />

              <Button
                onClick={toggleVoiceInput}
                variant="secondary"
                className="rounded-2xl"
              >
                {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
              </Button>

              <Button onClick={sendMessage} className="rounded-2xl">
                <Send size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardContent className="p-4 grid gap-4 h-[70vh]">
            <h2 className="font-semibold text-lg">Prompt gerado</h2>

            <Textarea value={generatedPrompt} readOnly className="flex-1" />

            <div className="flex gap-2">
              <Button
                onClick={copyPrompt}
                className="rounded-2xl flex gap-2"
              >
                <Copy size={16} /> Copiar
              </Button>

              <Button
                variant="secondary"
                onClick={() => speak(generatedPrompt)}
                className="rounded-2xl flex gap-2"
              >
                <Volume2 size={16} /> Ler
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-lg">
        <CardContent className="p-4 grid gap-2 text-sm">
          <h2 className="font-semibold text-lg">Fluxo do sistema</h2>
          <p>
            O usuário conversa com a IA em linguagem natural. O sistema
            transforma a descrição em prompt cinematográfico pronto para
            motores de geração de imagem e vídeo.
          </p>
          <p>
            Entrada por texto ou voz, resposta rápida e prompt estruturado
            automaticamente para acelerar a criação de conteúdo.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
