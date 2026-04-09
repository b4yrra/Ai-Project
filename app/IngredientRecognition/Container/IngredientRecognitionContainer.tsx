"use client";

import { InferenceClient } from "@huggingface/inference";
import { FileText, RefreshCw, RotateCw, Sparkles } from "lucide-react";
import { useState } from "react";

const client = new InferenceClient(process.env.NEXT_PUBLIC_HF_API_TOKEN);

export const IngredientRecognitionContainer = () => {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const hasPrompt = prompt.trim().length > 0;

  const handleReset = () => {
    setPrompt("");
    setResult("");
  };

  const generate = async () => {
    if (!hasPrompt || loading) return;
    setLoading(true);
    setResult("");
    try {
      const res = await client.chatCompletion({
        model: "moonshotai/Kimi-K2.5:novita",
        messages: [
          {
            role: "user",
            content: `From the following food description, identify and list all ingredients as bullet points. Be concise.\n\n${prompt}`,
          },
        ],
      });
      setResult(res.choices[0].message.content ?? "");
    } catch (e) {
      setResult(e instanceof Error ? `Error: ${e.message}` : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;
    const lines = result.split("\n").filter(Boolean);
    return (
      <div className="border border-gray-200 rounded-xl p-4 text-sm space-y-1">
        {lines.map((line, i) => {
          const bullet = line.match(/^[-•*]\s+(.+)/);
          const bold = line.match(/^\*\*(.+)\*\*$/);
          if (bullet) {
            const text = bullet[1].replace(/\*\*(.*?)\*\*/g, "$1");
            return (
              <div key={i} className="flex gap-2 text-gray-700">
                <span className="shrink-0">•</span>
                <span
                  dangerouslySetInnerHTML={{
                    __html: bullet[1].replace(
                      /\*\*(.*?)\*\*/g,
                      "<strong>$1</strong>",
                    ),
                  }}
                />
              </div>
            );
          }
          if (bold)
            return (
              <p key={i} className="font-bold text-gray-900 mt-2">
                {bold[1]}
              </p>
            );
          return (
            <p key={i} className="text-gray-700">
              {line}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex justify-center font-mono">
      <div className="bg-white p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">
              Ingredient recognition
            </h1>
          </div>
          <button
            onClick={handleReset}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              hasPrompt
                ? "bg-gray-900 text-white hover:bg-gray-700"
                : "border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm mb-2 text-[#71717A]">
          Describe the food, and AI will detect the ingredients.
        </p>

        <div className="border border-gray-200 rounded-xl p-4 mb-3">
          <textarea
            rows={5}
            placeholder="Орц тодорхойлох"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full text-gray-800 text-base resize-none outline-none leading-relaxed placeholder-[#71717A]"
          />
        </div>

        <div className="flex justify-end mb-8">
          <button
            onClick={generate}
            disabled={!hasPrompt || loading}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              hasPrompt && !loading
                ? "bg-gray-900 text-white hover:bg-gray-700 cursor-pointer"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-900" />
          <h2 className="text-xl font-semibold text-gray-900">
            Identified Ingredients
          </h2>
        </div>

        {!result && !loading && (
          <p className="text-sm text-[#71717A]">
            First, enter your text to recognize an ingredients.
          </p>
        )}

        {loading && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-[#71717A]">
              Working on your image just wait for moment
            </p>
            <div className="flex justify-center">
              <RefreshCw className="animate-spin text-black w-5 h-5" />
            </div>
          </div>
        )}

        {!loading && renderResult()}
      </div>
    </div>
  );
};
