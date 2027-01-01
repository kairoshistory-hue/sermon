import T from "@/components/T";
import Prayer from "@/components/Prayer";

export const metadata = { title: "기도 · Yongin Onnuri Church Sermon" };
export default function PrayerPage() {
  return (
    <>
      <h2 className="pagehead"><T ko="기도" en="Prayer" /></h2>
      <Prayer />
    </>
  );
}
