"use client";

import { InferenceClient } from "@huggingface/inference";
import { FileText, RotateCw, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";

const client = new InferenceClient(process.env.NEXT_PUBLIC_HF_API_TOKEN);

const toBase64 = (file: File): Promise<string> =>
  new Promise((res) => {
    const r = new FileReader();
    r.onload = (e) => res(e.target!.result as string);
    r.readAsDataURL(file);
  });

const parseBlocks = (text: string) => {
  const blocks: { category: string; items: string[] }[] = [];
  let cur: (typeof blocks)[0] | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const h =
      line.match(/^\*\*([^*]+):\*\*$/) ?? line.match(/^###?\s*([^:]+):?$/);
    const b = line.match(/^[-•*]\s+(.+)/);
    if (h) {
      if (cur) blocks.push(cur);
      cur = { category: h[1].trim(), items: [] };
    } else if (b && cur) cur.items.push(b[1].replace(/\*\*/g, ""));
  }
  if (cur) blocks.push(cur);
  return blocks.filter((b) => b.items.length > 0);
};

export const ImageAnalysisContainer = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<ReturnType<typeof parseBlocks>>([]);
  const [raw, setRaw] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setBlocks([]);
    setRaw("");
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setBlocks([]);
    setRaw("");
  };

  const generate = async () => {
    if (!file || loading) return;
    setLoading(true);
    setBlocks([]);
    setRaw("");
    try {
      const res = await client.chatCompletion({
        model: "moonshotai/Kimi-K2.5:novita",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Identify all food ingredients visible in this image. Group by category (Vegetables, Proteins, Fruits, Grains/Seeds, Snacks/Treats) with bold headings and bullet points.",
              },
              { type: "image_url", image_url: { url: await toBase64(file) } },
            ],
          },
        ],
      });
      const text = res.choices[0].message.content ?? "";
      const parsed = parseBlocks(text);
      parsed.length > 0 ? setBlocks(parsed) : setRaw(text);
    } catch (e) {
      setRaw(e instanceof Error ? `Error: ${e.message}` : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center font-mono">
      <div className="bg-white p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">
              Image analysis
            </h1>
          </div>
          <button
            onClick={reset}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${file ? "bg-gray-900 text-white hover:bg-gray-700" : "border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm mb-2 text-[#71717A]">
          Upload a food photo, and AI will detect the ingredients.
        </p>

        <div className="border border-gray-200 rounded-xl p-3 mb-3">
          {!file ? (
            <label className="flex items-center gap-3 cursor-pointer">
              <span className="text-sm font-medium text-gray-600 bg-gray-100 border border-gray-200 px-3 py-1 rounded-md">
                Choose File
              </span>
              <span className="text-sm text-gray-400">JPG, PNG</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={onFile}
              />
            </label>
          ) : (
            <div className="relative w-fit">
              <img
                src={preview!}
                alt="Preview"
                className="max-h-52 max-w-full rounded-lg block"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  reset();
                }}
                className="absolute bottom-2 right-2 w-8 h-8 flex items-center justify-center rounded-md bg-white/90 border border-gray-200 hover:bg-gray-100 text-gray-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end mb-8">
          <button
            onClick={generate}
            disabled={!file || loading}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${file && !loading ? "bg-gray-900 text-white hover:bg-gray-700 cursor-pointer" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
          >
            {loading ? "Analyzing..." : "Generate"}
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-900" />
          <h2 className="text-xl font-semibold text-gray-900">
            Here is the summary
          </h2>
        </div>

        {!loading && !blocks.length && !raw && (
          <p className="text-sm text-[#71717A]">
            First, enter your image to recognize an ingredients.
          </p>
        )}
        {loading && (
          <p className="text-sm text-[#71717A] animate-pulse">Working ...</p>
        )}
        {raw && (
          <p
            className={`text-sm ${raw.startsWith("Error") ? "text-red-500" : "text-[#71717A]"}`}
          >
            {raw}
          </p>
        )}

        {blocks.length > 0 && (
          <div className="border border-gray-200 rounded-xl p-4 text-sm space-y-2">
            {blocks.map((block) => (
              <div key={block.category}>
                <p className="font-bold text-gray-900">{block.category}:</p>
                <ul className="mt-1 space-y-1 pl-4">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex gap-2 text-gray-700">
                      <span className="shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
