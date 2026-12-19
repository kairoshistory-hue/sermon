import { notFound } from "next/navigation";
import QtView from "@/components/QtView";
import { getAllQt, readQt } from "@/lib/qt";

export function generateStaticParams() { return getAllQt().map((q) => ({ date: q.date })); }

export default function QtPage({ params }: { params: { date: string } }) {
  const all = getAllQt();
  const i = all.findIndex((q) => q.date === params.date);
  if (i < 0) notFound();
  return <QtView qt={readQt(params.date)} prev={all[i + 1]?.date} next={all[i - 1]?.date} />;
}
