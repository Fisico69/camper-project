export async function fetchListing(url: string): Promise<string> {
  const response = await fetch("/api/fetch-listing", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error("Impossibile recuperare l'annuncio");
  }

  const data = await response.json();

  return data.text;
}