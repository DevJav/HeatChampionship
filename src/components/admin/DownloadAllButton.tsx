"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui";

/** Downloads every slide of a carousel, one after another (the browser may ask once to allow several files). */
export function DownloadAllButton({ urls, label }: { urls: string[]; label: string }) {
  async function downloadAll() {
    for (const url of urls) {
      const link = document.createElement("a");
      link.href = url;
      link.download = "";
      document.body.append(link);
      link.click();
      link.remove();
      // Give each image time to render before asking for the next one
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }

  return (
    <Button size="sm" onClick={downloadAll}>
      <Download /> {label}
    </Button>
  );
}
