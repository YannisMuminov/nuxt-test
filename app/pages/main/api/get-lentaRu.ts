import { XMLParser } from "fast-xml-parser";
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

export default async function getLentaNews() {
    const xml = await $fetch("https://lenta.ru/rss/news", { responseType: "text" });
    const json = parser.parse(xml);
    return json.rss?.channel?.item || [];
}
