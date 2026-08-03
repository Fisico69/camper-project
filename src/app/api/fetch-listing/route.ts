import { NextRequest, NextResponse } from "next/server";
import { firecrawl } from "@/lib/firecrawl";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = String(body.url ?? "").trim();

    if (!url) {
      return NextResponse.json(
        { error: "URL mancante" },
        { status: 400 },
      );
    }

    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "URL non valido" },
        { status: 400 },
      );
    }

    const result = await firecrawl.scrape(url, {
      formats: ["markdown"],
      onlyMainContent: true,
    });

    const markdown = result.markdown?.trim() ?? "";
    const metadataTitle = result.metadata?.title?.trim() ?? "";

    if (!markdown) {
      return NextResponse.json(
        { error: "Contenuto dell'annuncio non recuperato" },
        { status: 422 },
      );
    }

    const cleanTitle = metadataTitle
      .replace(/\s*-\s*Caravan e Camper.*$/i, "")
      .replace(/\s*-\s*$/, "")
      .trim();

    return NextResponse.json({
      text: `${cleanTitle}\n\n${markdown}`,
      title: cleanTitle,
      sourceUrl: url,
    });
  } catch (error) {
    console.error("Errore recupero annuncio:", error);

    return NextResponse.json(
      { error: "Impossibile recuperare l'annuncio" },
      { status: 500 },
    );
  }
}