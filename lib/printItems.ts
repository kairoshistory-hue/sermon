import QRCode from "qrcode";
import { readSummary, readEnglish, type Sermon } from "./sermons";
import { churchOf } from "./churches";
import { cleanPreacher } from "./preachers";
import { seriesName } from "./series";
import { PREACHER_EN, SERIES_EN, CHURCH_EN, SERVICE_EN, passageEn } from "./contact";
import type { Item } from "@/components/PrintDoc";

export const qr = (url: string) => QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1f2f5c", light: "#ffffff00" } });

export function toItem(s: Sermon): Item {
  const p = cleanPreacher(s.preacher);
  const sn = seriesName(s.series);
  const part = s.series?.match(/\((\d+)\)\s*$/)?.[1];
  return {
    slug: s.slug, passage: s.passage, passageEn: passageEn(s.passage), date: s.date,
    series: s.series, seriesEn: SERIES_EN[sn] ? `${SERIES_EN[sn]}${part ? ` (${part})` : ""}` : s.series,
    preacher: p ? `${p} 목사` : undefined, preacherEn: PREACHER_EN[p] || (p ? `Pastor ${p}` : undefined),
    church: churchOf(s.preacher, s.church)?.name, churchEn: s.church ? CHURCH_EN[s.church] : undefined,
    service: s.service, serviceEn: s.service ? SERVICE_EN[s.service] || s.service : undefined,
    ko: { title: s.title, content: s.content, summary: readSummary(s.slug) },
    en: readEnglish(s.slug),
  };
}

