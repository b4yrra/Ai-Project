"use client";

import { InferenceClient } from "@huggingface/inference";
import { Image, RefreshCw, RotateCw, Sparkles } from "lucide-react";
import { useState } from "react";

const client = new InferenceClient(process.env.NEXT_PUBLIC_HF_API_TOKEN);

export const ImageGeneratorContainer = () => {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const hasPrompt = prompt.trim().length > 0;
  const hasImage = !!image;

  const generateImage = async () => {
    if (!hasPrompt || loading) return;
    setLoading(true);
    try {
      const response = await client.textToImage({
        provider: "nscale",
        model: "stabilityai/stable-diffusion-xl-base-1.0",
        inputs: prompt,
        parameters: { num_inference_steps: 5 },
      });
      const imageObjUrl = URL.createObjectURL(response as unknown as Blob);
      setImage(imageObjUrl);
      setTitle(prompt);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPrompt("");
    setImage(null);
    setTitle(null);
  };

  return (
    <div className="flex justify-center font-mono">
      <div className="bg-white p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">
              Food image creator
            </h1>
          </div>

          <button
            onClick={handleReset}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              hasImage
                ? "bg-gray-900 text-white hover:bg-gray-700"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm mb-2 text-[#71717A]">
          What food image do you want? Describe it briefly.
        </p>

        <div className="border border-gray-200 rounded-xl p-4 mb-3">
          <textarea
            rows={5}
            placeholder="Хоолны тайлбар"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full text-gray-800 text-base resize-none outline-none leading-relaxed placeholder-[#71717A]"
          />
        </div>

        <div className="flex justify-end mb-8">
          <button
            onClick={generateImage}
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
          <Image className="w-5 h-5 text-gray-900" />
          <h2 className="text-xl font-semibold text-gray-900">Result</h2>
        </div>

        {!image && !loading && (
          <p className="text-sm text-[#71717A]">
            First, enter your text to generate an image.
          </p>
        )}

        {loading && (
          <div className="flex flex-col gap-[10px]">
            <div className="text-sm text-[#71717A]">
              Working on your image just wait for moment
            </div>
            <div className="flex justify-center">
              <RefreshCw className="animate-spin text-black" />
            </div>
          </div>
        )}

        {image && !loading && (
          <div className="border border-gray-200 rounded-xl p-4">
            {title && (
              <p className="text-sm font-medium text-gray-800 mb-3">{title}</p>
            )}
            <img
              src={image}
              alt={title ?? "Generated food"}
              className="rounded-lg w-full max-w-sm object-cover"
            />
          </div>
        )}
      </div>
    </div>
  );
};
