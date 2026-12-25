import { useEffect, useState } from "react";
import { allIds, getCatalog, sampleCatalog } from "./pokeApi.js";

export default function useCatalog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [source, setSource] = useState("live");
  const [retry, setRetry] = useState(0);
  
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotice("");
    setItems([]);
    if (source === "sample") {
      setItems(sampleCatalog());
      setLoading(false);
      return () => controller.abort();
    }

    getCatalog(allIds, controller.signal, setItems)
      .then(result => { if (!controller.signal.aborted) { setItems(result); setLoading(false); } })
      .catch(error => {
        if (controller.signal.aborted) return;
        setItems(sampleCatalog());
        setSource("sample");
        setNotice("Live Pokémon data is unavailable. Showing the classroom sample instead.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [source, retry]);
  return { items, loading, notice, source, setSource, retry: () => { setSource("live"); setRetry(v => v + 1); } };
}
