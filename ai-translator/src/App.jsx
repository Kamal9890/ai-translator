import { useEffect, useState } from "react";

function App() {
  const [languages, setLanguages] = useState([]);
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("en");
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // fetch languages
  useEffect(() => {
    async function fetchLanguages() {
      try {
        const res = await fetch("https://libretranslate.de/languages");
        const data = await res.json();
        setLanguages([{ code: "auto", name: "Auto Detect" }, ...data]);
      } catch (err) {
        setError("Failed to fetch languages.");
      }
    }
    fetchLanguages();
  }, []);

  async function handleTranslate(e) {
    e.preventDefault();
    setError(null);
    setTranslatedText("");
    if (!inputText.trim()) {
      setError("Please enter text.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("https://libretranslate.de/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: inputText,
          source: sourceLang,
          target: targetLang,
          format: "text"
        })
      });
      const data = await res.json();
      setTranslatedText(data.translatedText);
    } catch (err) {
      setError("Translation failed.");
    } finally {
      setLoading(false);
    }
  }

  function swapLanguages() {
    if (sourceLang === "auto") return;
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(translatedText);
    setTranslatedText(inputText);
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4">
      <div className="max-w-3xl w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">
          🌐 React + Tailwind Translator
        </h1>

        {/* Input Card */}
        <form
          onSubmit={handleTranslate}
          className="bg-gray-900 p-6 rounded-2xl shadow-lg space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex flex-col flex-1">
              <label className="text-sm text-gray-400">From</label>
              <select
                className="p-2 rounded-lg bg-gray-800 border border-gray-700"
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.code})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={swapLanguages}
              className="px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
            >
              ⇄
            </button>

            <div className="flex flex-col flex-1">
              <label className="text-sm text-gray-400">To</label>
              <select
                className="p-2 rounded-lg bg-gray-800 border border-gray-700"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
              >
                {languages
                  .filter((l) => l.code !== "auto")
                  .map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} ({l.code})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <textarea
            rows={5}
            className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="Type text here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold py-2 px-4 rounded-lg"
            >
              {loading ? "Translating..." : "Translate"}
            </button>
            <button
              type="button"
              onClick={() => {
                setInputText("");
                setTranslatedText("");
                setError(null);
              }}
              className="bg-gray-700 hover:bg-gray-600 px-4 rounded-lg"
            >
              Clear
            </button>
          </div>

          {error && <p className="text-red-500">{error}</p>}
        </form>

        {/* Output Card */}
        <div className="bg-gray-900 p-6 rounded-2xl shadow-lg mt-6 space-y-4">
          <h3 className="text-lg font-semibold">Translated Text</h3>
          <textarea
            rows={5}
            value={translatedText}
            readOnly
            className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
          />
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (!translatedText) return;
                navigator.clipboard.writeText(translatedText);
              }}
              className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold py-2 px-4 rounded-lg"
            >
              Copy
            </button>
            <button
              onClick={() => {
                if (!translatedText) return;
                const utter = new SpeechSynthesisUtterance(translatedText);
                utter.lang = targetLang;
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utter);
              }}
              className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold py-2 px-4 rounded-lg"
            >
              Listen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
