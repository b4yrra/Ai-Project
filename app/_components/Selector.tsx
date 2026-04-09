"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Selector = () => {
  const pathname = usePathname();

  return (
    <div className="flex justify-center mt-10">
      <div className="font-mono flex bg-[#F4F4F5] p-[4px] gap-2 rounded-xl">
        <Link href="/ImageAnalysis">
          <Button
            className={`text-[14px] w-full text-start cursor-pointer px-[12px] py-[4px] rounded-xl ${pathname === "/ImageAnalysis" ? "bg-white text-black" : "bg-transparent text-[#71717A]"}`}
          >
            Image analysis
          </Button>
        </Link>
        <Link href="/IngredientRecognition">
          <Button
            className={`text-[14px] w-full text-start cursor-pointer px-[12px] py-[4px] rounded-xl ${pathname === "/IngredientRecognition" ? "bg-white text-black" : "bg-transparent text-[#71717A]"}`}
          >
            Ingredient recognition
          </Button>
        </Link>
        <Link href="/ImageGenerator">
          <Button
            className={`text-[14px] w-full text-start cursor-pointer px-[12px] py-[4px] rounded-xl ${pathname === "/ImageGenerator" ? "bg-white text-black" : "bg-transparent text-[#71717A]"}`}
          >
            Image creator
          </Button>
        </Link>
      </div>
    </div>
  );
};
