"use client";

import { DownloadIcon } from "@/components/ui/icons";

type Variant = "toolbar" | "button" | "link";

export default function PrintButton({ variant = "toolbar" }: { variant?: Variant }) {
  function handlePrint() {
    const previousTitle = document.title;
    document.title = "Milchis_Catalin-Marian_CV";

    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  }

  if (variant === "link") {
    return (
      <button type="button" onClick={handlePrint} className="cv-pdf-link" aria-label="Save CV as PDF">
        pdf
        <DownloadIcon width={12} height={12} />
      </button>
    );
  }

  if (variant === "button") {
    return (
      <button type="button" onClick={handlePrint} className="btn" aria-label="Download CV as PDF">
        <DownloadIcon />
        Download PDF
      </button>
    );
  }

  return (
    <button type="button" onClick={handlePrint} className="btn btn-primary cv-print-btn" aria-label="Save CV as PDF">
      <DownloadIcon />
      <span className="cv-print-btn__label">Save as PDF</span>
    </button>
  );
}
